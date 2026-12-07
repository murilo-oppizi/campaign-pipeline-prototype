import { IconCheck, IconClipboardCheck, IconSearch } from "@tabler/icons-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { DeleteDialog } from "@/components/dialogs/delete-dialog"
import { ReasonDialog, RejectDialog } from "@/components/dialogs/reject-dialog"
import { ReviewDialog } from "@/components/dialogs/review-dialog"
import { SubmittedDialog } from "@/components/dialogs/submitted-dialog"
import { Board, type BoardHandle } from "@/components/pipeline/board"
import type { CardAction } from "@/components/pipeline/campaign-card"
import { PrototypePanel, type Scenario } from "@/components/prototype-panel"
import { Header } from "@/components/shell/header"
import { Sidebar } from "@/components/shell/sidebar"
import { StageChip } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { toast, Toaster } from "@/components/ui/toast"
import {
  ALL_STAGE_IDS,
  BLACK_FRIDAY_ID,
  CHANNELS,
  CURRENT_USER,
  DEFAULT_REJECTION_REASON,
  initialCampaigns,
  REQUESTERS,
  STAGES,
  TEAMS,
  waitingLabel,
  type Campaign,
  type StageId,
} from "@/lib/data"

/** The stages left on in the "campaign to review" frame: Admin approval plus all of Logistics. */
const REVIEW_STAGES: StageId[] = ALL_STAGE_IDS.filter(
  (id) => !["draft", "submit"].includes(id)
)

const sameStages = (a: StageId[], b: StageId[]) =>
  a.length === b.length && a.every((id) => b.includes(id))

/** Approved: the campaign becomes the last card of In review, now 22 days from launch. */
function approve(campaigns: Campaign[], id: string): Campaign[] {
  const campaign = campaigns.find((item) => item.id === id)
  if (!campaign) return campaigns
  return [
    ...campaigns.filter((item) => item.id !== id),
    {
      ...campaign,
      stage: "in-review",
      due: { label: "22d left", tone: "warning" },
      rejection: undefined,
    },
  ]
}

/** Rejected: the campaign goes back to the top of Draft, carrying the admin's reason. */
function reject(campaigns: Campaign[], id: string, reason: string): Campaign[] {
  const campaign = campaigns.find((item) => item.id === id)
  if (!campaign) return campaigns
  return [
    {
      ...campaign,
      stage: "draft",
      due: { label: "22d left", tone: "warning" },
      rejection: { reason, by: CURRENT_USER.name, at: Date.now() },
    },
    ...campaigns.filter((item) => item.id !== id),
  ]
}

function FieldLabel({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="text-sm font-medium">
      {children}
    </label>
  )
}

export default function App() {
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const [collapsed, setCollapsed] = useState(false)

  const [campaigns, setCampaigns] = useState(initialCampaigns)
  const [stages, setStages] = useState<StageId[]>(ALL_STAGE_IDS)
  const [savedStages, setSavedStages] = useState<StageId[]>(ALL_STAGE_IDS)

  const [search, setSearch] = useState("")
  const [team, setTeam] = useState("all")
  const [channel, setChannel] = useState("all")
  const [requester, setRequester] = useState("all")

  const [openId, setOpenId] = useState<string | null>(null)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [submittedOpen, setSubmittedOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  // The campaign the delete confirmation asks about. Kept as the campaign itself, not its id,
  // so the dialog can still name it while it fades out after the campaign is gone.
  const [deleting, setDeleting] = useState<Campaign | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [reasonOpen, setReasonOpen] = useState(false)

  const [arrivedId, setArrivedId] = useState<string | null>(null)
  const board = useRef<BoardHandle>(null)
  const timers = useRef<number[]>([])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), [])

  const later = (callback: () => void, delay: number) => {
    timers.current.push(window.setTimeout(callback, delay))
  }

  /** Scrolls to a card that just changed column and lets it pulse once. */
  const celebrate = useCallback((id: string, delay = 260) => {
    later(() => {
      setArrivedId(id)
      board.current?.reveal(id)
    }, delay)
    later(() => setArrivedId(null), delay + 1400)
  }, [])

  const openCampaign = campaigns.find((campaign) => campaign.id === openId) ?? null
  const blackFriday = campaigns.find((campaign) => campaign.id === BLACK_FRIDAY_ID)

  const query = search.trim().toLowerCase()
  const filtered = query !== "" || team !== "all" || channel !== "all" || requester !== "all"
  const shown = useMemo(
    () =>
      campaigns.filter(
        (campaign) =>
          (query === "" || campaign.name.toLowerCase().includes(query)) &&
          (team === "all" || campaign.team === team) &&
          (channel === "all" || campaign.channel === channel) &&
          (requester === "all" || campaign.requester === requester)
      ),
    [campaigns, query, team, channel, requester]
  )

  const visibleStages = ALL_STAGE_IDS.filter((id) => stages.includes(id))
  const viewSaved = sameStages(stages, savedStages)

  const toggleStage = (id: StageId) =>
    setStages((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    )

  // The eye-off button on a column. There is no toast: the column closes sideways on the
  // board, and its chip in "Pipeline stages" flashes once as it switches off, which shows
  // both that it was hidden and where to bring it back from.
  const [flashedStage, setFlashedStage] = useState<StageId | null>(null)
  const hideStage = (id: StageId) => {
    setStages((current) => current.filter((item) => item !== id))
    setFlashedStage(id)
  }

  const showStage = (id: StageId) =>
    setStages((current) => (current.includes(id) ? current : [...current, id]))

  // Campaigns in Admin approval, whatever the filters say: this is what is waiting on the admin.
  const waiting = campaigns.filter((campaign) => campaign.stage === "admin-approval").length

  /** Brings the campaigns waiting for the admin into view. */
  const showWaiting = () => {
    // The shortcut has to show them, so whatever would hide them is undone first: the stage
    // is switched back on, and filters are cleared if they leave none of them on the board.
    showStage("admin-approval")
    if (!shown.some((campaign) => campaign.stage === "admin-approval")) {
      setSearch("")
      setTeam("all")
      setChannel("all")
      setRequester("all")
    }
    // After the board has drawn the column.
    later(() => board.current?.revealStage("admin-approval"), 60)
  }

  const handleAction = (action: CardAction, campaign: Campaign) => {
    setOpenId(campaign.id)
    if (action === "reason") setReasonOpen(true)
    else setReviewOpen(true)
  }

  const handleApprove = (campaign: Campaign) => {
    setReviewOpen(false)
    setCampaigns((current) => approve(current, campaign.id))
    showStage("in-review")
    setSubmittedOpen(true)
  }

  const closeSubmitted = (note?: string) => {
    if (!submittedOpen) return
    setSubmittedOpen(false)
    if (openId) celebrate(openId)
    if (note !== undefined) {
      toast(
        "Note sent",
        `The Oppizi team will see it with ${openCampaign?.name ?? "the campaign"}.`
      )
    }
  }

  const handleReject = (campaign: Campaign, reason: string) => {
    setRejectOpen(false)
    setCampaigns((current) => reject(current, campaign.id, reason.trim()))
    showStage("draft")
    celebrate(campaign.id)
    toast("Campaign rejected", `${campaign.name} is back in drafts with your reason.`)
  }

  // "Edit campaign" in a card's menu. The builder it would open is not part of the prototype.
  const handleEdit = () =>
    toast("Edit campaign", "The campaign builder is outside this prototype.")

  // "Delete campaign" in a card's menu asks first; the campaign goes when the admin confirms.
  const askDelete = (campaign: Campaign) => {
    setDeleting(campaign)
    setDeleteOpen(true)
  }
  const handleDelete = (campaign: Campaign) => {
    setDeleteOpen(false)
    setCampaigns((current) => current.filter((item) => item.id !== campaign.id))
    toast("Campaign deleted", `${campaign.name} was removed.`)
  }

  const scenario: Scenario = submittedOpen
    ? "submitted"
    : blackFriday?.rejection
      ? "rejected"
      : blackFriday?.stage === "in-review"
        ? "approved"
        : reviewOpen && openId === BLACK_FRIDAY_ID
          ? "review"
          : sameStages(stages, ALL_STAGE_IDS)
            ? "overview"
            : "to-review"

  /** Jumps straight to one of the designed states. */
  const applyScenario = (next: Scenario) => {
    const fresh = initialCampaigns()
    setSearch("")
    setTeam("all")
    setChannel("all")
    setRequester("all")
    setSavedStages(ALL_STAGE_IDS)
    setArrivedId(null)
    setRejectOpen(false)
    setReasonOpen(false)
    setDeleteOpen(false)
    setOpenId(BLACK_FRIDAY_ID)
    setReviewOpen(next === "review")
    setSubmittedOpen(next === "submitted")
    setStages(
      next === "overview"
        ? ALL_STAGE_IDS
        : next === "rejected"
          ? [...REVIEW_STAGES, "draft"]
          : REVIEW_STAGES
    )
    setCampaigns(
      next === "submitted" || next === "approved"
        ? approve(fresh, BLACK_FRIDAY_ID)
        : next === "rejected"
          ? reject(fresh, BLACK_FRIDAY_ID, DEFAULT_REJECTION_REASON)
          : fresh
    )
  }

  return (
    <div className="bg-canvas text-foreground flex h-dvh overflow-hidden">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          theme={theme}
          onToggleTheme={() => setTheme((value) => (value === "light" ? "dark" : "light"))}
        />

        <main className="quiet-scrollbar min-h-0 flex-1 overflow-y-auto">
          <div className="flex flex-col gap-8 p-10">
            <div className="flex flex-col gap-2">
              <h1 className="text-[32px] leading-10 font-semibold">Campaigns</h1>
              <p className="text-muted-foreground text-sm">
                Review and track campaigns from all your teams.
              </p>
            </div>

            <section className="bg-card flex flex-col gap-4 rounded-xl border py-[15px] shadow-xs">
              <div className="flex items-start justify-between gap-6 px-[15px]">
                <div className="flex min-w-0 flex-col gap-1.5">
                  <h2 className="text-card-foreground text-lg leading-7 font-medium">
                    Campaign pipeline
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Every campaign your clients create, from draft to delivery. You can act only on
                    orders waiting for your check.
                  </p>
                </div>
                {/* Not in Figma: a shortcut to the one column the admin acts on. While something
                    is waiting it is the page's main action, so it is a primary button and says
                    how many in words. With nothing waiting it steps back to a disabled outline
                    button, so the brand colour only shows when there is something to do. */}
                <Button
                  variant={waiting === 0 ? "outline" : "default"}
                  size="sm"
                  className="shrink-0"
                  disabled={waiting === 0}
                  onClick={showWaiting}
                >
                  <IconClipboardCheck />
                  {waitingLabel(waiting)}
                </Button>
              </div>

              <div className="flex flex-col gap-3 px-[15px]">
                <div className="flex items-end gap-2">
                  <div className="flex w-64 shrink-0 flex-col gap-1.5">
                    <FieldLabel htmlFor="campaign-search">Search</FieldLabel>
                    <div className="bg-outline-bg border-input focus-within:border-ring flex h-8 items-center gap-2 rounded-md border px-[11px] transition-[border-color,box-shadow] duration-150 focus-within:shadow-[var(--ds-focus-default)]">
                      <IconSearch className="text-muted-foreground size-4 shrink-0" />
                      <input
                        id="campaign-search"
                        type="search"
                        autoComplete="off"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by campaign name..."
                        className="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm outline-none [&::-webkit-search-cancel-button]:hidden"
                      />
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-1 gap-2">
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <FieldLabel>Teams</FieldLabel>
                      <Select
                        size="sm"
                        aria-label="Teams"
                        value={team}
                        onValueChange={setTeam}
                        options={[
                          { value: "all", label: "All teams" },
                          ...TEAMS.map((name) => ({ value: name, label: name })),
                        ]}
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <FieldLabel>Channels</FieldLabel>
                      <Select
                        size="sm"
                        aria-label="Channels"
                        value={channel}
                        onValueChange={setChannel}
                        options={[
                          { value: "all", label: "All channels" },
                          ...CHANNELS.map((name) => ({ value: name, label: name })),
                        ]}
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <FieldLabel>Requester</FieldLabel>
                      <Select
                        size="sm"
                        aria-label="Requester"
                        value={requester}
                        onValueChange={setRequester}
                        options={[
                          { value: "all", label: "All requesters" },
                          ...REQUESTERS.map((name) => ({ value: name, label: name })),
                        ]}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-end gap-5">
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="text-sm font-medium" id="pipeline-stages-label">
                      Pipeline stages
                    </span>
                    <div
                      role="group"
                      aria-labelledby="pipeline-stages-label"
                      className="flex flex-wrap gap-2"
                    >
                      {STAGES.map((stage) => (
                        <StageChip
                          key={stage.id}
                          active={stages.includes(stage.id)}
                          onClick={() => toggleStage(stage.id)}
                          className={flashedStage === stage.id ? "chip-flash" : undefined}
                          onAnimationEnd={() => setFlashedStage(null)}
                        >
                          {stage.label}
                        </StageChip>
                      ))}
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="xs"
                    disabled={viewSaved}
                    onClick={() => setSavedStages(stages)}
                  >
                    {viewSaved ? (
                      <>
                        View saved
                        <IconCheck />
                      </>
                    ) : (
                      "Save view"
                    )}
                  </Button>
                </div>

                <Board
                  ref={board}
                  campaigns={shown}
                  visibleStages={visibleStages}
                  filtered={filtered}
                  arrivedId={arrivedId}
                  onAction={handleAction}
                  onEdit={handleEdit}
                  onDelete={askDelete}
                  onHideStage={hideStage}
                />
              </div>
            </section>
          </div>
        </main>
      </div>

      <ReviewDialog
        campaign={openCampaign}
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        onApprove={handleApprove}
        onReject={() => {
          setReviewOpen(false)
          setRejectOpen(true)
        }}
        onEdit={(what) =>
          what === "date"
            ? toast("Edit date", "Changing the launch date is outside this prototype.")
            : toast("Edit campaign", "The campaign builder is outside this prototype.")
        }
      />

      <SubmittedDialog
        campaignId={openId}
        open={submittedOpen}
        onOpenChange={(open) => {
          if (!open) closeSubmitted()
        }}
        onSendNote={(note) => closeSubmitted(note)}
      />

      <RejectDialog
        campaign={openCampaign}
        open={rejectOpen}
        onOpenChange={setRejectOpen}
        onCancel={() => {
          setRejectOpen(false)
          setReviewOpen(true)
        }}
        onReject={handleReject}
      />

      <ReasonDialog campaign={openCampaign} open={reasonOpen} onOpenChange={setReasonOpen} />

      <DeleteDialog
        campaign={deleting}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDelete={handleDelete}
      />

      <PrototypePanel scenario={scenario} onSelect={applyScenario} compact={collapsed} />
      <Toaster />
    </div>
  )
}

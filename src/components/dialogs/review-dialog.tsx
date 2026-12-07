import { IconCheck, IconClock, IconEdit, IconLink, IconX } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { RejectionNote } from "@/components/dialogs/reject-dialog"
import { cardOf } from "@/components/pipeline/card-rest"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import {
  channelFacts,
  formatMoney,
  formatNumber,
  placeName,
  STAGES,
  whereLabel,
  type Campaign,
  type StageId,
} from "@/lib/data"
import { cn } from "@/lib/utils"

type Tab = "details" | "artwork"

function Detail({
  label,
  children,
  className,
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
      <div className="text-sm font-medium">{children}</div>
    </div>
  )
}

function Section({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col gap-4 rounded-xl border p-4", className)}>
      {children}
    </section>
  )
}

/** Where a pipeline stage sits in the three approval steps. */
function approvalStep(stage: StageId): 1 | 2 | 3 | 4 {
  const lane = STAGES.find((item) => item.id === stage)!.lane
  if (stage === "active") return 4
  if (lane === "logistics") return 3
  if (stage === "admin-approval") return 2
  return 1
}

function Step({
  index,
  label,
  state,
}: {
  index: number
  label: string
  state: "done" | "current" | "upcoming"
}) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span
        className={cn(
          "flex size-6 items-center justify-center rounded-full text-xs font-medium",
          state === "upcoming"
            ? "text-muted-foreground border"
            : "bg-secondary-foreground text-secondary"
        )}
      >
        {state === "done" ? <IconCheck className="size-3.5" /> : index}
      </span>
      <span className="text-sm font-medium">{label}</span>
    </div>
  )
}

function ApprovalStatus({ campaign }: { campaign: Campaign }) {
  const step = approvalStep(campaign.stage)
  const stageLabel = STAGES.find((item) => item.id === campaign.stage)!.label
  const state = (index: number) => (step > index ? "done" : step === index ? "current" : "upcoming")
  const live = campaign.stage === "active"
  const rejected = Boolean(campaign.rejection)

  return (
    <Section>
      <div className="flex items-start gap-2">
        <h3 className="text-sm font-medium">Approval status</h3>
        {/* Rejected is red and only the word, the same tone as the Rejected badge on the
            card: destructive text on the solid destructive-subtle fill (see TONES in
            ui/badge.tsx for why not destructive at 10%). It has no icon; the clock of the
            other statuses means "waiting", which a rejected campaign is not. */}
        <span
          className={cn(
            "inline-flex h-5 items-center gap-1 rounded-full px-2 text-xs font-medium",
            live
              ? "bg-success-subtle text-success-solid"
              : rejected
                ? "bg-destructive-subtle text-destructive"
                : "bg-warning-subtle text-warning-solid"
          )}
        >
          {live ? (
            <IconCheck className="size-3" />
          ) : rejected ? null : (
            <IconClock className="size-3" />
          )}
          {live ? "Live" : rejected ? "Rejected" : stageLabel}
        </span>
      </div>
      <div className="flex items-center gap-3 py-4">
        <Step index={1} label="Draft" state={state(1)} />
        <span className={cn("h-px flex-1", step > 1 ? "bg-foreground" : "bg-border")} />
        <Step index={2} label="Admin approval" state={state(2)} />
        <span className={cn("h-px flex-1", step > 2 ? "bg-foreground" : "bg-border")} />
        <Step index={3} label="Production review" state={state(3)} />
      </div>
      {/* A rejected campaign's card has no "See reason for rejection" button any more:
          opening the campaign shows the note here, next to the status it explains. */}
      {campaign.rejection && <RejectionNote rejection={campaign.rejection} />}
    </Section>
  )
}

/** A simple stand-in mailer, so the Artwork tab has something to show. */
function ArtworkSide({ campaign, side }: { campaign: Campaign; side: "Front" | "Back" }) {
  return (
    <figure className="flex min-w-0 flex-1 flex-col gap-2">
      <div className="bg-muted flex aspect-[3/2] items-center justify-center overflow-hidden rounded-md border p-6">
        {side === "Front" ? (
          <div className="bg-brand-solid text-brand-solid-foreground flex h-full w-full flex-col justify-between rounded-sm p-5 shadow-md">
            <span className="text-xs font-medium tracking-wide uppercase opacity-80">
              {campaign.team}
            </span>
            <div className="flex flex-col gap-1">
              <span className="text-2xl leading-8 font-semibold">{campaign.name}</span>
              <span className="text-sm opacity-90">Use code {campaign.promoCode} at checkout</span>
            </div>
          </div>
        ) : (
          <div className="bg-card flex h-full w-full gap-5 rounded-sm p-5 shadow-md">
            <div className="flex flex-1 flex-col gap-2">
              <span className="bg-muted h-2 w-3/4 rounded-full" />
              <span className="bg-muted h-2 w-full rounded-full" />
              <span className="bg-muted h-2 w-5/6 rounded-full" />
              <span className="bg-muted h-2 w-2/3 rounded-full" />
              <span className="border-foreground mt-auto size-12 rounded-xs border-2 border-dashed opacity-40" />
            </div>
            <div className="bg-border w-px" />
            <div className="flex flex-1 flex-col items-end justify-between">
              <span className="border-muted-foreground size-9 rounded-xs border opacity-50" />
              <div className="flex w-full flex-col gap-2">
                <span className="bg-muted h-2 w-full rounded-full" />
                <span className="bg-muted h-2 w-4/5 rounded-full" />
                <span className="bg-muted h-2 w-3/5 rounded-full" />
              </div>
            </div>
          </div>
        )}
      </div>
      <figcaption className="text-muted-foreground text-xs font-medium">{side}</figcaption>
    </figure>
  )
}

/**
 * Campaign details dialog. For a campaign in Admin approval it carries the decision
 * (Reject, Approve and submit); for any other stage it is read-only.
 */
export function ReviewDialog({
  campaign,
  open,
  onOpenChange,
  onApprove,
  onReject,
  onEdit,
}: {
  campaign: Campaign | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onApprove: (campaign: Campaign) => void
  onReject: (campaign: Campaign) => void
  onEdit: (what: "campaign" | "date", campaign: Campaign) => void
}) {
  const [tab, setTab] = useState<Tab>("details")

  // Every time the dialog opens it starts on Campaign details.
  useEffect(() => {
    if (open) setTab("details")
  }, [open, campaign?.id])

  if (!campaign) return null

  const needsDecision = campaign.stage === "admin-approval"
  const recipients = campaign.audiences.reduce((sum, audience) => sum + audience.recipients, 0)
  // Targeting follows the channel, in the words the card uses. Addressed Direct Mail lists its
  // audiences, as in Figma. The other channels have no audiences: they list the places the card
  // counts (ZIP codes, cities, retailers) in the same rows. Those are placeholders, not in Figma.
  const facts = channelFacts(campaign.channel)
  const hasAudiences = campaign.audiences.length > 0
  const targets = hasAudiences
    ? campaign.audiences.map((audience) => ({
        name: `${audience.name} · ${audience.source}`,
        amount: `${formatNumber(audience.recipients)} recipients`,
      }))
    : campaign.places.map((place) => ({
        name: placeName(place),
        amount: `${formatNumber(place.quantity)} ${facts.unit}`,
      }))
  const targetsSummary = hasAudiences
    ? `${campaign.audiences.length} audiences · ${formatNumber(recipients)} recipients`
    : `${whereLabel(campaign)} · ${formatNumber(campaign.volume)} ${facts.unit}`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[1032px] p-[23px]" restFocus={() => cardOf(campaign.id)}>
        <DialogTitle className="pr-10 text-lg leading-7 font-medium">{campaign.name}</DialogTitle>

        <div className="quiet-scrollbar -mx-[23px] flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-[23px]">
          <div role="tablist" aria-label="Campaign sections" className="flex h-10 shrink-0">
            {(
              [
                ["details", "Campaign details"],
                ["artwork", "Artwork"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={cn(
                  "group flex h-10 items-center px-6 text-sm font-medium outline-none transition-colors",
                  tab === id
                    ? "border-primary text-foreground border-b-2"
                    : "text-muted-foreground hover:text-foreground border-b"
                )}
              >
                {/* The focus ring goes around the label, not the whole tab. The tab's box touches
                    the top of the scrolling area, which cut the ring off, and its bottom edge is
                    the underline. The library's Line Tabs have no focus state; the label's box
                    (4px by 8px, radius md) is the one its other Tabs use for theirs. */}
                <span className="-mx-2 rounded-md px-2 py-1 group-focus-visible:shadow-[var(--ds-focus-default)]">
                  {label}
                </span>
              </button>
            ))}
            <span className="flex-1 border-b" />
          </div>

          {tab === "details" ? (
            <div key="details" className="fade-rise flex flex-col gap-4">
              <Section>
                <h3 className="text-sm font-medium">Details</h3>
                <div className="grid grid-cols-4 gap-x-2 gap-y-5">
                  <Detail label="Campaign name">{campaign.name}</Detail>
                  <Detail label="Price">
                    {formatMoney(campaign.detailPrice ?? campaign.price)}
                  </Detail>
                  <Detail label="Channel">{campaign.channel}</Detail>
                  <Detail label="Volume">{formatNumber(campaign.volume)}</Detail>
                  <Detail label={facts.dateLabel}>
                    <span className="flex h-6 items-center gap-1.5">
                      {campaign.launchDate}
                      {needsDecision && (
                        <Button
                          variant="outline"
                          size="2xs"
                          onClick={() => onEdit("date", campaign)}
                        >
                          Edit date
                        </Button>
                      )}
                    </span>
                  </Detail>
                  <Detail label="Country">{campaign.country}</Detail>
                  <Detail label="Additional notes" className="col-span-2">
                    <p className="line-clamp-2">{campaign.notes}</p>
                  </Detail>
                </div>
              </Section>

              <Section>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-medium">Targeting</h3>
                  <span className="text-muted-foreground text-xs font-medium">
                    {targetsSummary}
                  </span>
                </div>
                <ul className="flex flex-col gap-2">
                  {/*
                   * Item (Outline, Small). The library fills it with surface/card, which in
                   * dark mode is darker than the dialog it sits on. The outline-background
                   * token is white in light mode and a 5% white veil in dark, so the row
                   * reads as a raised row on any surface, like an outline button.
                   */}
                  {targets.map((target) => (
                    <li
                      key={target.name}
                      className="bg-outline-bg flex h-11 items-center justify-between gap-2.5 rounded-md border px-[15px] text-sm font-medium"
                    >
                      <span className="truncate">{target.name}</span>
                      <span className="shrink-0">{target.amount}</span>
                    </li>
                  ))}
                </ul>
              </Section>

              <Section>
                <h3 className="text-sm font-medium">Tracking</h3>
                <div className="grid grid-cols-4 gap-x-2">
                  <Detail label="QR code link">
                    <a
                      href="#"
                      onClick={(event) => event.preventDefault()}
                      className="focus-ring flex w-fit items-center gap-1.5 rounded-xs"
                    >
                      <IconLink className="size-4 shrink-0" />
                      <span className="underline underline-offset-2">{campaign.qrLink}</span>
                    </a>
                  </Detail>
                  <Detail label="Promo code">{campaign.promoCode}</Detail>
                </div>
              </Section>

              <ApprovalStatus campaign={campaign} />
            </div>
          ) : (
            <div key="artwork" className="fade-rise flex min-h-[698px] flex-col gap-4">
              <Section>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-medium">Artwork</h3>
                  <span className="text-muted-foreground text-xs font-medium">
                    Postcard 6 x 9 in
                  </span>
                </div>
                <div className="flex gap-4">
                  <ArtworkSide campaign={campaign} side="Front" />
                  <ArtworkSide campaign={campaign} side="Back" />
                </div>
              </Section>
            </div>
          )}
        </div>

        {needsDecision && (
          <div className="flex shrink-0 items-center justify-between gap-3">
            <Button variant="outline" onClick={() => onEdit("campaign", campaign)}>
              <IconEdit />
              Edit campaign
            </Button>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={() => onReject(campaign)}>
                <IconX />
                Reject
              </Button>
              <Button onClick={() => onApprove(campaign)}>
                <IconCheck />
                Approve and submit
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

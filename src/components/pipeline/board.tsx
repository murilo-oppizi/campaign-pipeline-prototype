import { IconInbox } from "@tabler/icons-react"
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react"

import { CampaignCard, type CardAction } from "@/components/pipeline/campaign-card"
import { LaneHeader } from "@/components/pipeline/lane-header"
import { CountBadge } from "@/components/ui/badge"
import { InfoTip } from "@/components/ui/tooltip"
import { LANES, STAGES, type Campaign, type Stage, type StageId } from "@/lib/data"
import { cn } from "@/lib/utils"

/** Empty from the Oppizi Component Library, as used inside an empty column. */
function EmptyColumn({ heading, description }: { heading: string; description: string }) {
  return (
    <div className="fade-rise flex flex-col items-center px-6 py-10">
      <div className="flex flex-col items-center gap-4">
        <span className="bg-accent flex size-10 items-center justify-center rounded-xl">
          <IconInbox className="size-6" />
        </span>
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-base font-medium">{heading}</p>
          <p className="text-muted-foreground text-sm">{description}</p>
        </div>
      </div>
    </div>
  )
}

function Column({
  stage,
  campaigns,
  filtered,
  arrivedId,
  onAction,
  onCopyLink,
}: {
  stage: Stage
  campaigns: Campaign[]
  filtered: boolean
  arrivedId: string | null
  onAction: (action: CardAction, campaign: Campaign) => void
  onCopyLink: (campaign: Campaign) => void
}) {
  /*
   * Every column looks the same. Figma tints the Admin approval column with the brand colour
   * while it has something to act on, but the brand is red, so the tint read as an error.
   * The cue is now a border that breathes around every card in the column: they are all in
   * the same state, waiting for the admin, so they are all marked the same way.
   */
  const needsAdmin = stage.id === "admin-approval"

  return (
    <section
      data-stage={stage.id}
      aria-label={stage.label}
      className="column-in bg-card flex w-[312px] shrink-0 flex-col gap-4 rounded-xl border py-[15px] shadow-xs"
    >
      <header className="flex h-5 items-center justify-between gap-3 px-[15px]">
        {/* Not in Figma: the dotted line under the title, whose tooltip says what the stage
            is. It opens below the title with its left edge on the title's, which is also the
            left edge of the cards: the placement the first version of these tooltips had. It
            lies over the first card's name, which has nothing to click, and stops 1px short of
            that card's menu button, so it can stay open while the pointer is on it.

            The other placements were tried and measured on all eight columns: centred above or
            below the title it hangs out of the board for the leftmost column and covers the
            lane's title or the menu button of the column before; to the right it runs over
            the next column's title beside the two longest titles unless it is made narrower
            than the library's 240px. */}
        <h3 className="text-foreground flex min-w-0 text-sm font-medium">
          <InfoTip label={stage.label} content={stage.description} side="bottom" align="start" />
        </h3>
        <CountBadge value={campaigns.length} />
      </header>
      <div className="flex flex-col gap-3 px-[15px]">
        {campaigns.length === 0 ? (
          stage.id === "admin-approval" && !filtered ? (
            <EmptyColumn
              heading="Nothing to approve"
              description="Campaigns waiting for your approval will show up here."
            />
          ) : (
            <EmptyColumn
              heading="No campaigns"
              description={
                filtered
                  ? "No campaign in this stage matches your filters."
                  : "Campaigns in this stage will show up here."
              }
            />
          )
        ) : (
          campaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              arrived={campaign.id === arrivedId}
              pulse={needsAdmin}
              onAction={onAction}
              onCopyLink={onCopyLink}
            />
          ))
        )}
      </div>
    </section>
  )
}

export type BoardHandle = {
  /** Brings a campaign's card into view, scrolling the canvas and the page. */
  reveal: (campaignId: string) => void
  /**
   * Scrolls the page down to the board, and the board sideways until a stage's column is in
   * the middle of it.
   */
  revealStage: (stageId: StageId) => void
}

/**
 * The kanban canvas: two lanes (Campaign Setup, Logistics), each a header over its columns.
 * The canvas scrolls sideways. It is scroll only: there is no drag to pan. A soft fade at
 * either edge shows when there is more to scroll to on that side.
 */
export const Board = forwardRef<
  BoardHandle,
  {
    campaigns: Campaign[]
    visibleStages: StageId[]
    filtered: boolean
    arrivedId: string | null
    onAction: (action: CardAction, campaign: Campaign) => void
    onCopyLink: (campaign: Campaign) => void
  }
>(function Board({ campaigns, visibleStages, filtered, arrivedId, onAction, onCopyLink }, ref) {
  const canvas = useRef<HTMLDivElement>(null)

  useImperativeHandle(ref, () => ({
    reveal(campaignId) {
      const card = canvas.current?.querySelector<HTMLElement>(`[data-campaign="${campaignId}"]`)
      card?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" })
    },
    revealStage(stageId) {
      const element = canvas.current
      const column = element?.querySelector<HTMLElement>(`[data-stage="${stageId}"]`)
      if (!element || !column) return
      // Sideways, the column lands in the middle, with its neighbours visible on both sides.
      const box = element.getBoundingClientRect()
      const target = column.getBoundingClientRect()
      const left = element.scrollLeft + (target.left - box.left) - (box.width - target.width) / 2
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth"
      element.scrollTo({ left, behavior })
      // Down the page, the board comes to the top of the view (16px below it, see scroll-mt-4
      // on the outer box), so the lane bars and column titles are the first thing on screen.
      element.parentElement?.scrollIntoView({ block: "start", behavior })
    },
  }))

  const lanes = LANES.map((lane) => {
    const stages = STAGES.filter(
      (stage) => stage.lane === lane.id && visibleStages.includes(stage.id)
    )
    const columns = stages.map((stage) => ({
      stage,
      campaigns: campaigns.filter((campaign) => campaign.stage === stage.id),
    }))
    const count = columns.reduce((sum, column) => sum + column.campaigns.length, 0)
    return { ...lane, columns, count }
  }).filter((lane) => lane.columns.length > 0)

  // Whether there is more of the board to scroll to on each side, for the edge fades.
  const hasLanes = lanes.length > 0
  const [more, setMore] = useState({ left: false, right: false })
  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const update = () => {
      const left = element.scrollLeft > 1
      const right = element.scrollLeft + element.clientWidth < element.scrollWidth - 1
      setMore((previous) =>
        previous.left === left && previous.right === right ? previous : { left, right }
      )
    }
    update()
    element.addEventListener("scroll", update, { passive: true })
    // The board changes width when the window resizes or stages are switched on and off.
    const observer = new ResizeObserver(update)
    observer.observe(element)
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    return () => {
      element.removeEventListener("scroll", update)
      observer.disconnect()
    }
  }, [hasLanes])

  return (
    // The outer box holds the background and the corners, so the fades stay put while the
    // board scrolls inside it.
    <div className="bg-muted relative scroll-mt-4 overflow-hidden rounded-xl">
      <div ref={canvas} className="no-scrollbar overflow-x-auto p-4">
        {lanes.length === 0 ? (
          <div className="bg-card rounded-xl border shadow-xs">
            <EmptyColumn
              heading="No stages selected"
              description="Choose at least one pipeline stage to see its campaigns."
            />
          </div>
        ) : (
          <div className="flex w-max items-start gap-4">
            {lanes.map((lane) => (
              <div
                key={lane.id}
                role="group"
                aria-label={lane.title}
                className="flex shrink-0 flex-col gap-4"
              >
                <LaneHeader lane={lane} />
                <div
                  className={cn(
                    "flex items-start",
                    // The Figma frames space the first lane's columns by 12px and Logistics by 20px.
                    lane.id === "preparation" ? "gap-3" : "gap-5"
                  )}
                >
                  {lane.columns.map((column) => (
                    <Column
                      key={column.stage.id}
                      stage={column.stage}
                      campaigns={column.campaigns}
                      filtered={filtered}
                      arrivedId={arrivedId}
                      onAction={onAction}
                      onCopyLink={onCopyLink}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <EdgeFade side="left" show={more.left} />
      <EdgeFade side="right" show={more.right} />
    </div>
  )
})

/**
 * A soft fade of the board into its own background at one edge, shown while there is more to
 * scroll to on that side. It is 24px wide so it ends before the pinned lane label, which sits
 * 32px from the edge, and it lets clicks through.
 */
function EdgeFade({ side, show }: { side: "left" | "right"; show: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "from-muted pointer-events-none absolute inset-y-0 w-6 to-transparent transition-opacity duration-200",
        side === "left" ? "left-0 bg-linear-to-r" : "right-0 bg-linear-to-l",
        show ? "opacity-100" : "opacity-0"
      )}
    />
  )
}

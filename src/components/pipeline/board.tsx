import { IconEyeOff, IconInbox } from "@tabler/icons-react"
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react"

import { BoardDock } from "@/components/pipeline/board-dock"
import { CampaignCard, type CardAction } from "@/components/pipeline/campaign-card"
import { LaneHeader } from "@/components/pipeline/lane-header"
import { CountPill, NEUTRAL_COUNT } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { InfoTip, Tooltip } from "@/components/ui/tooltip"
import { LANES, STAGES, type Campaign, type Stage, type StageId } from "@/lib/data"
import { cn } from "@/lib/utils"

/**
 * Empty from the Oppizi Component Library, as used in an empty column.
 *
 * With `outlined` it gets a dashed outline the size of a card. A column no longer has a card
 * of its own, so without the outline an empty column would be a title and loose text on the
 * board. The outline is not in the library.
 */
function EmptyColumn({
  heading,
  description,
  outlined = false,
}: {
  heading: string
  description: string
  outlined?: boolean
}) {
  return (
    <div
      className={cn(
        "fade-rise flex flex-col items-center px-6 py-10",
        outlined && "border-ring rounded-xl border border-dashed"
      )}
    >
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
  onEdit,
  onDelete,
  onHide,
  closing,
  appear,
}: {
  stage: Stage
  campaigns: Campaign[]
  /** The column was just hidden and is closing: see `.column-out` in index.css. */
  closing: boolean
  /**
   * How the column arrives: with the page ("rise", `.column-in`) or switched back on later
   * ("open", `.column-open`, the closing animation backwards). Read once, when it appears.
   */
  appear: "rise" | "open"
  filtered: boolean
  arrivedId: string | null
  onAction: (action: CardAction, campaign: Campaign) => void
  onEdit: (campaign: Campaign) => void
  onDelete: (campaign: Campaign) => void
  onHide: (stage: StageId) => void
}) {
  /*
   * Every column looks the same. Figma tints the Admin approval column with the brand colour
   * while it has something to act on, but the brand is red, so the tint read as an error.
   * The cue is now a border that breathes around every card in the column: they are all in
   * the same state, waiting for the admin, so they are all marked the same way.
   */
  const needsAdmin = stage.id === "admin-approval"

  // The arrival animation still to play. It is dropped when it ends: `.column-open` clips
  // the column while it widens, and must not go on clipping the cards' rings afterwards.
  const [arriving, setArriving] = useState<"rise" | "open" | null>(appear)

  return (
    /*
     * A column is a title with its count, then its cards, straight on the board. It used to be
     * a white card of its own holding the campaign cards, cards inside cards: three boxes
     * deep with the board. Without it each column is 24px narrower and the cards start 16px
     * higher.
     *
     * The title row keeps 12px on each side, so the title lines up with the text inside the
     * cards and with the lane's title above. The count follows the title in the same white
     * pill as on the lane's bar, which leaves the right end for the column's actions. There is one for now:
     * hide the column. Its button is the size of the cards' three-dots button and sits
     * exactly above them.
     */
    <section
      data-stage={stage.id}
      aria-label={stage.label}
      aria-hidden={closing || undefined}
      // One animation at a time. Closing wins: an arrival animation that had ended would
      // otherwise hold the column at full opacity and keep it from fading.
      className={cn(
        closing
          ? "column-out"
          : arriving === "open"
            ? "column-open"
            : arriving === "rise"
              ? "column-in"
              : undefined,
        "flex w-[268px] shrink-0 flex-col gap-2"
      )}
      // Its own animation only: the cards and the count inside have animations too.
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setArriving(null)
      }}
    >
      {/* The title row and the cards keep their own width, so they are clipped, not
          squeezed, while the column closes or opens. */}
      <header className="flex h-5 w-[268px] items-center gap-2 px-3">
        {/* Not in Figma: the dotted line under the title, whose tooltip says what the stage
            is. It opens below the title, starting 12px before it so that its text lines up
            with the title's: the placement the first version of these tooltips had, moved
            those 12px to the left when the cards became narrower. It lies over the top of the
            first card, its menu button included.

            The pointer passes through it. Cards open on a click, so a tooltip that stayed open
            under the pointer would sit on the first card and take its clicks and its menu's.

            The other placements were tried and measured on all eight columns: centred above or
            below the title it hangs out of the board for the leftmost column and covers the
            lane's title or the menu button of the column before; to the right it runs over
            the next column's title beside the two longest titles unless it is made narrower
            than the library's 240px. */}
        {/* The count is the white pill of the Campaign Setup bar, 8px after the title. */}
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="text-foreground flex min-w-0 text-sm font-medium">
            <InfoTip
              label={stage.label}
              content={stage.description}
              side="bottom"
              align="start"
              hoverable={false}
            />
          </h3>
          <CountPill value={campaigns.length} className={NEUTRAL_COUNT} />
        </div>
        {/* Hiding a column switches its stage off in "Pipeline stages" above the board, which
            is also where it is switched back on. The button is 24px in a 20px row, so it
            reaches 2px above and below the row without making it taller. */}
        <Tooltip content="Hide column">
          <Button
            variant="ghost"
            size="icon-2xs"
            aria-label={`Hide the ${stage.label} column`}
            onClick={() => onHide(stage.id)}
            className="text-muted-foreground hover:text-foreground -my-0.5 ml-auto"
          >
            <IconEyeOff />
          </Button>
        </Tooltip>
      </header>
      <div className="flex w-[268px] flex-col gap-2">
        {campaigns.length === 0 ? (
          stage.id === "admin-approval" && !filtered ? (
            <EmptyColumn
              outlined
              heading="Nothing to approve"
              description="Campaigns waiting for your approval will show up here."
            />
          ) : (
            <EmptyColumn
              outlined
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
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </section>
  )
}

/** How long a hidden column takes to close: the animation of `.column-out`. */
const CLOSE_MS = 350

/** A column's width, the `w-[268px]` of its classes. */
const COLUMN_WIDTH = 268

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
 * The canvas scrolls sideways. There is no drag to pan on the canvas itself. A soft fade at
 * either edge shows when there is more to scroll to on that side, and a scrollbar and a small
 * map stay at the bottom of the visible part of the board for mouse users (see BoardDock).
 */
export const Board = forwardRef<
  BoardHandle,
  {
    campaigns: Campaign[]
    visibleStages: StageId[]
    filtered: boolean
    arrivedId: string | null
    onAction: (action: CardAction, campaign: Campaign) => void
    /** "Edit campaign" and "Delete campaign" in a card's menu, Campaign Setup only. */
    onEdit: (campaign: Campaign) => void
    onDelete: (campaign: Campaign) => void
    /** The eye-off button of a column: switch that stage off. */
    onHideStage: (stage: StageId) => void
  }
>(function Board(
  {
    campaigns,
    visibleStages,
    filtered,
    arrivedId,
    onAction,
    onEdit,
    onDelete,
    onHideStage,
  },
  ref
) {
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
      // A column that was just switched back on is still opening, so its width on screen is
      // not yet its real one.
      const left = element.scrollLeft + (target.left - box.left) - (box.width - COLUMN_WIDTH) / 2
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth"
      element.scrollTo({ left, behavior })
      // Down the page, the board comes to the top of the view (16px below it, see scroll-mt-4
      // on the outer box), so the lane bars and column titles are the first thing on screen.
      element.parentElement?.scrollIntoView({ block: "start", behavior })
    },
  }))

  /*
   * A hidden column does not vanish: it closes (see `.column-out`), so it stays in the page for
   * as long as that takes. `closing` lists the stages that were just switched off, from the
   * column's own eye button or from "Pipeline stages" above the board.
   *
   * The list is updated while rendering, not in an effect, so there is never a frame in which
   * the column is already gone.
   */
  // False for the first paint only: the columns that come with the page rise in, the ones
  // switched on later open sideways.
  const [onScreen, setOnScreen] = useState(false)
  useEffect(() => setOnScreen(true), [])

  const [closing, setClosing] = useState<StageId[]>([])
  const [seenStages, setSeenStages] = useState(visibleStages)
  if (seenStages.join() !== visibleStages.join()) {
    const gone = seenStages.filter((id) => !visibleStages.includes(id))
    setSeenStages(visibleStages)
    const still = closing.filter((id) => !visibleStages.includes(id))
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    setClosing(reducedMotion ? [] : [...new Set([...still, ...gone])])
  }
  useEffect(() => {
    if (closing.length === 0) return
    const timer = window.setTimeout(() => setClosing([]), CLOSE_MS)
    return () => window.clearTimeout(timer)
  }, [closing])

  const lanes = LANES.map((lane) => {
    const stages = STAGES.filter(
      (stage) =>
        stage.lane === lane.id &&
        (visibleStages.includes(stage.id) || closing.includes(stage.id))
    )
    const columns = stages.map((stage) => ({
      stage,
      campaigns: campaigns.filter((campaign) => campaign.stage === stage.id),
      closing: closing.includes(stage.id),
    }))
    // A closing column no longer counts: the lane's number drops as soon as it is hidden.
    const count = columns.reduce(
      (sum, column) => (column.closing ? sum : sum + column.campaigns.length),
      0
    )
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
    // board scrolls inside it. It clips without becoming a scrolling box of its own
    // (overflow-clip, not overflow-hidden), so the dock inside it can stick to the bottom of
    // the page's scrolling area.
    <div className="bg-muted relative scroll-mt-4 overflow-clip rounded-xl">
      <div
        ref={canvas}
        // With a dock, 20px more at the bottom: resting at the board's bottom edge, its rail
        // and the fade above it then lie under the last cards, not over them.
        className={cn("no-scrollbar overflow-x-auto p-3", (more.left || more.right) && "pb-8")}
      >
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
                className="flex shrink-0 flex-col gap-3"
              >
                <LaneHeader lane={lane} />
                {/* Cards are 8px apart, columns 12px and lanes 16px, so each level reads as
                    wider than the one inside it now that columns have no card around them.
                    (The Figma frames space the first lane's columns by 12px and Logistics by
                    20px.) */}
                <div className="flex items-start gap-3">
                  {lane.columns.map((column) => (
                    <Column
                      key={column.stage.id}
                      stage={column.stage}
                      campaigns={column.campaigns}
                      filtered={filtered}
                      arrivedId={arrivedId}
                      onAction={onAction}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onHide={onHideStage}
                      closing={column.closing}
                      appear={onScreen ? "open" : "rise"}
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
      <BoardDock canvas={canvas} />
    </div>
  )
})

/**
 * A soft fade of the board into its own background at one edge, shown while there is more to
 * scroll to on that side. It is 16px wide so it ends before the pinned lane label, which sits
 * 24px from the edge, and it lets clicks through.
 */
function EdgeFade({ side, show }: { side: "left" | "right"; show: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "from-muted pointer-events-none absolute inset-y-0 w-4 to-transparent transition-opacity duration-200",
        side === "left" ? "left-0 bg-linear-to-r" : "right-0 bg-linear-to-l",
        show ? "opacity-100" : "opacity-0"
      )}
    />
  )
}

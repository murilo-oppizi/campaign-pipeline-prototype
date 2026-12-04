import { IconInbox } from "@tabler/icons-react"
import { forwardRef, useImperativeHandle, useRef } from "react"

import { CampaignCard, type CardAction } from "@/components/pipeline/campaign-card"
import { CountBadge, LaneCountBadge } from "@/components/ui/badge"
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
  // The column that needs the admin is tinted while it has something to act on.
  const highlight = stage.id === "admin-approval" && campaigns.length > 0

  return (
    <section
      data-stage={stage.id}
      aria-label={stage.label}
      className={cn(
        "column-in flex w-[312px] shrink-0 flex-col gap-4 rounded-xl border py-[15px] shadow-xs transition-colors duration-300",
        highlight ? "bg-brand-subtle border-brand-border" : "bg-card"
      )}
    >
      <header className="flex h-5 items-center justify-between gap-3 px-[15px]">
        <h3
          className={cn(
            "truncate text-sm font-medium transition-colors duration-300",
            highlight ? "text-brand-subtle-foreground" : "text-foreground"
          )}
        >
          {stage.label}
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
}

/**
 * The kanban canvas: two lanes (Preparation, Logistics), each a header card over its columns.
 * The canvas scrolls sideways; dragging its background pans it.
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
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)

  useImperativeHandle(ref, () => ({
    reveal(campaignId) {
      const card = canvas.current?.querySelector<HTMLElement>(`[data-campaign="${campaignId}"]`)
      card?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" })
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

  return (
    <div
      ref={canvas}
      className={cn(
        "no-scrollbar bg-muted overflow-x-auto rounded-xl p-4",
        lanes.length > 0 && "cursor-grab active:cursor-grabbing"
      )}
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse" || event.button !== 0) return
        const target = event.target as HTMLElement
        if (target.closest("button, a, input, textarea, [role='menuitem']")) return
        drag.current = { x: event.clientX, left: canvas.current!.scrollLeft, moved: false }
      }}
      onPointerMove={(event) => {
        const state = drag.current
        if (!state) return
        const delta = event.clientX - state.x
        if (!state.moved && Math.abs(delta) < 4) return
        if (!state.moved) {
          state.moved = true
          canvas.current!.setPointerCapture(event.pointerId)
        }
        canvas.current!.scrollLeft = state.left - delta
      }}
      onPointerUp={() => {
        drag.current = null
      }}
      onPointerCancel={() => {
        drag.current = null
      }}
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
            <div key={lane.id} className="flex shrink-0 flex-col gap-4">
              <div className="bg-card relative flex h-[52px] items-center rounded-xl border px-[15px]">
                {/*
                 * The label stays put while the canvas scrolls sideways: 16px inside the canvas
                 * padding, which is where it sits before any scrolling. The block is as wide as
                 * one column's header, so it stops when only the lane's last column is left under
                 * it: label on the left, count on the right, as in a one-column lane.
                 */}
                <div className="sticky left-4 flex w-[280px] max-w-full shrink-0 items-center gap-2 pr-10 text-sm whitespace-nowrap">
                  <span className="text-card-foreground font-medium">{lane.title}</span>
                  <span className="text-muted-foreground truncate">{lane.description}</span>
                </div>
                <span className="absolute top-1/2 right-[15px] flex -translate-y-1/2">
                  <LaneCountBadge value={lane.count} />
                </span>
              </div>
              <div
                className={cn(
                  "flex items-start",
                  // The Figma frames space Preparation columns by 12px and Logistics by 20px.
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
  )
})

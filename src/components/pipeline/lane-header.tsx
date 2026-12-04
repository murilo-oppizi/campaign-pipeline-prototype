import { LaneCountBadge } from "@/components/ui/badge"
import type { LaneId } from "@/lib/data"
import { cn } from "@/lib/utils"

export type LaneHeaderLane = { id: LaneId; title: string; description: string; count: number }

/**
 * Fill, hairline and text of each lane's bar, and of the count pill inside it.
 *
 * - Campaign Setup ("with your teams", called Preparation in Figma) is neutral: the subtle
 *   fill with a darker hairline, the Preparation treatment of option N5 in the "Group header colours, neutral alternatives" frame
 *   (https://www.figma.com/design/GhaqbZn3ZwyVpk81ku6IBp/White-label?node-id=2692-158254).
 * - Logistics ("with Oppizi") is the same bar in the brand's subtle tokens. This is not in
 *   Figma. It was tried once and dropped, because the Admin approval column next to it was
 *   tinted with the same tokens; that column is plain now, so the two no longer blend.
 *
 * The pill is the library's Badge (Info, Subtle): a white pill with the bar's hairline.
 */
const LANES: Record<LaneId, { bar: string; pill: string }> = {
  preparation: {
    bar: "bg-subtle border-adaptive-20 text-foreground",
    pill: "bg-card text-foreground inset-ring-adaptive-20",
  },
  logistics: {
    bar: "bg-brand-subtle border-brand-border text-brand-subtle-foreground",
    pill: "bg-card text-brand-subtle-foreground inset-ring-brand-border",
  },
}

/**
 * The bar above a lane's columns: "Campaign Setup with your teams 10".
 *
 * It differs from the pipeline frames on purpose. There it is a white card 52px tall with the
 * count at the far right, which reads as one more card to click. Here it is:
 *
 * - tinted, not white (see LANES above);
 * - 36px tall, with the corner radius scaled down with it so it stays a bar, not a pill;
 * - label and count together, so they read as one thing and stay together while scrolling.
 *
 * The label stays put while the canvas scrolls sideways: 16px inside the canvas padding, which
 * is where it sits before any scrolling. Its block is as wide as one column's header, so it
 * stops when only the lane's last column is left under it.
 */
export function LaneHeader({ lane }: { lane: LaneHeaderLane }) {
  const style = LANES[lane.id]

  return (
    <div className={cn("flex h-9 items-center rounded-lg border px-[15px]", style.bar)}>
      <div className="sticky left-4 flex w-[280px] max-w-full shrink-0 items-center gap-2 text-sm whitespace-nowrap">
        <span className="font-medium">{lane.title}</span>
        <span className="truncate">{lane.description}</span>
        <LaneCountBadge value={lane.count} className={cn("inset-ring", style.pill)} />
      </div>
    </div>
  )
}

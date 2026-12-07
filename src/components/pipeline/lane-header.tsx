import { IconInfoCircle } from "@tabler/icons-react"
import { useLayoutEffect, useRef, useState } from "react"

import { CountPill } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip } from "@/components/ui/tooltip"
import type { LaneId } from "@/lib/data"
import { cn } from "@/lib/utils"

export type LaneHeaderLane = { id: LaneId; title: string; description: string; count: number }

/**
 * Fill, hairline and text of each lane's bar, and of the count pill inside it.
 *
 * - Campaign Setup (called Preparation in Figma) is neutral: the subtle
 *   fill with a darker hairline, the Preparation treatment of option N5 in the "Group header colours, neutral alternatives" frame
 *   (https://www.figma.com/design/GhaqbZn3ZwyVpk81ku6IBp/White-label?node-id=2692-158254).
 * - Logistics is the same bar in the brand's subtle tokens. This is not in
 *   Figma. It was tried once and dropped, because the Admin approval column next to it was
 *   tinted with the same tokens; that column is plain now, so the two no longer blend.
 *
 * The pill is the library's Badge (Info, Subtle): a white pill with the bar's hairline. Its
 * fill is interaction/outline-background (see NEUTRAL_COUNT in badge.tsx), so in dark mode it
 * is the bar's own colour, 5% lighter.
 */
const LANES: Record<LaneId, { bar: string; pill: string; icon: string }> = {
  preparation: {
    bar: "bg-subtle border-adaptive-20 text-foreground",
    pill: "bg-outline-bg text-foreground inset-ring-adaptive-20",
    icon: "text-muted-foreground hover:text-foreground",
  },
  logistics: {
    bar: "bg-brand-subtle border-brand-border text-brand-subtle-foreground",
    pill: "bg-outline-bg text-brand-subtle-foreground inset-ring-brand-border",
    icon: "text-current/70 hover:text-current",
  },
}

/**
 * The bar above a lane's columns: "Campaign Setup 10".
 *
 * It differs from the pipeline frames on purpose. There it is a white card 52px tall with the
 * count at the far right, which reads as one more card to click. Here it is:
 *
 * - tinted, not white (see LANES above);
 * - 32px tall, with the corner radius scaled down with it so it stays a bar, not a pill;
 * - label and count together, so they read as one thing and stay together while scrolling.
 *
 * The label stays put while the canvas scrolls sideways: 12px inside the canvas padding, which
 * is where it sits before any scrolling. Its block is one column wide less the bar's 12px on
 * each side (240px), so it stops over the lane's last column, 12px inside the bar as before
 * any scrolling.
 *
 * It also stays in view while the page scrolls down the board (board-stay, see index.css).
 * The wrapper is what moves, and it carries the board's grey behind the bar: on the bar itself
 * that grey would lie over the bar's own fill.
 */
export function LaneHeader({ lane }: { lane: LaneHeaderLane }) {
  return (
    <div className="board-stay board-stay-lane">
      <LaneBar lane={lane} />
    </div>
  )
}

function LaneBar({ lane }: { lane: LaneHeaderLane }) {
  const style = LANES[lane.id]

  // How far the info icon is from the start of the label, so that its tooltip can start 12px
  // before the title however long the title and the count are.
  const info = useRef<HTMLButtonElement>(null)
  const [before, setBefore] = useState(0)
  useLayoutEffect(() => {
    let live = true
    const measure = () => {
      if (live) setBefore(info.current?.offsetLeft ?? 0)
    }
    measure()
    document.fonts.ready.then(measure)
    return () => {
      live = false
    }
  }, [lane.title, lane.count])

  return (
    <div className={cn("group/lane flex h-8 items-center rounded-lg border px-[11px]", style.bar)}>
      <div className="sticky left-3 flex w-[240px] max-w-full shrink-0 text-sm whitespace-nowrap">
        <div className="flex min-w-0 items-center gap-2">
          <span className="min-w-0 truncate font-medium">{lane.title}</span>
          <CountPill value={lane.count} className={cn("inset-ring", style.pill)} />
          {/* The info icon says whose side of the pipeline the lane is, which the bar itself
              said in Figma ("with your teams", "with Oppizi"). The title had a dotted line
              under it for this at first; the columns' explanations moved behind an info icon,
              and the lanes followed so that the board marks an explanation in one way only.

              It follows the count and shows only while the pointer is anywhere on the lane's
              bar or the keyboard is on the icon, as a column's two buttons show only on their
              column; it was always shown at first. Its place is kept while it is hidden, so
              nothing moves when it appears, and where there is no pointer to hover with (a
              touch screen) it is always shown. The price is the columns' price: at rest
              nothing on the board says that the lanes are explained, and the bar is a strip
              32px tall that does nothing else, 2% of the board's area.

              Unlike the columns' buttons it waits 100ms before it starts to appear. The bar
              lies between the controls above the board and the cards, so the pointer crosses
              it all the time; without the wait the icon was at 17% 60ms after the pointer
              came onto the bar and at 84% after 100ms, a blink on every crossing. With it,
              nothing shows for the first 130ms and the icon is fully there at 250ms, still
              before its tooltip could open. It goes at once when the pointer leaves.

              The icon follows its lane's colour and leaves the lane's colours alone. At rest
              it is the lane's quiet tone (on Campaign Setup the grey of the columns' icons, on
              Logistics the lane's own colour at 70%), and under the pointer it steps up to the
              lane's full text colour, as a column's icon steps up to the board's. No square is
              drawn behind it, in light or dark mode, and none behind the columns' icons: the
              library's square is its accent grey, which on a lane bar is a pale patch on
              Campaign Setup and a grey one on the pink of Logistics.

              Its tooltip opens below it and starts 12px before the title, on the bar's left
              edge, so the tooltip's text lines up with the title, where it was when the title
              opened it. It lies over the title of the lane's first column, so the pointer
              passes through it. Pressing the icon does nothing, so the pointer stays an arrow
              over it, and the explanation is also the button's name, for screen readers. */}
          <div
            className={cn(
              "-ml-1 flex shrink-0 items-center opacity-0 transition-opacity duration-150",
              "group-hover/lane:opacity-100 group-hover/lane:delay-100",
              "has-[:focus-visible]:opacity-100 [@media(hover:none)]:opacity-100"
            )}
          >
            <Tooltip
              content={lane.description}
              term={lane.title}
              side="bottom"
              align="start"
              alignOffset={-(before + 12)}
              closeOnClick={false}
            >
              <Button
                ref={info}
                variant="ghost"
                size="icon-2xs"
                aria-label={`${lane.title}. ${lane.description}`}
                className={cn("cursor-default hover:bg-transparent", style.icon)}
              >
                <IconInfoCircle />
              </Button>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  )
}

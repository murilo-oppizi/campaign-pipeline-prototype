import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react"

import { cn } from "@/lib/utils"

/** How far the board is scrolled, and where its columns are and how tall, in board pixels. */
type Shape = {
  scrollLeft: number
  clientWidth: number
  scrollWidth: number
  columns: { id: string; left: number; width: number; height: number }[]
}

function read(canvas: HTMLDivElement): Shape {
  const box = canvas.getBoundingClientRect()
  return {
    scrollLeft: canvas.scrollLeft,
    clientWidth: canvas.clientWidth,
    scrollWidth: canvas.scrollWidth,
    columns: [...canvas.querySelectorAll<HTMLElement>("section[data-stage]")].map((node) => {
      const rect = node.getBoundingClientRect()
      return {
        id: node.dataset.stage ?? "",
        left: rect.left - box.left + canvas.scrollLeft,
        width: rect.width,
        height: rect.height,
      }
    }),
  }
}

/**
 * The map's bars are percentages: the longest column is 100% of the map's height and the
 * others are drawn against it, so the map never grows. A column longer than 1600px, about nine
 * campaigns, counts as 1600px: it still fills the map, but it stops making the others smaller,
 * so one very long column does not flatten the rest.
 */
const BAR_LIMIT = 1600

/**
 * What a mouse needs to move the board sideways. A wheel only scrolls the page up and down, and
 * the board is taller than the window, so a scrollbar at the board's own bottom edge would be
 * off screen most of the time. Both parts therefore stay at the bottom of the visible part of
 * the board while the page scrolls, and come to rest at the board's bottom edge:
 *
 * - a scrollbar with the look of Radix Themes' Scroll Area, in the library's tokens: an 8px
 *   track in neutral/subtle, fully rounded, lying straight on the board's grey, and a thumb
 *   that fills it, in interaction/ring at rest and neutral/muted-foreground while the pointer
 *   is on it or dragging it. Two earlier versions carried the white, bordered card of the
 *   library's own Scroll Area along as a rail: with the library's 6px neutral/subtle thumb it
 *   was all but invisible (1.23 to 1), and with a darker thumb it read as a scrollbar placed
 *   inside a white container. The press area is 24px tall, taller than the bar itself;
 * - a small map of the board at the right, after the map on a Jira board (measured on Jira
 *   itself): a card holding one bar per column, 100px for the whole board and 36px tall, and
 *   a 2px frame around the part that is on screen. Jira's frame lies right against its bars;
 *   here it stands 2px clear of them, with 3px between it and the card's edge, which makes
 *   the card 114 by 52 where Jira's is 110 by 46. Unlike Jira's, whose bars are all one height, the longest
 *   column fills the map's height here and the others are drawn against it (see BAR_LIMIT):
 *   the map shows which columns are full, and keeps its size however many campaigns one of
 *   them has. The bars are grey
 *   (neutral/subtle) and the frame alone is action/primary, where Jira's is its blue. The
 *   library has no such component; it is built from its tokens.
 *
 * Drag the thumb or the frame to pan; press anywhere else on the rail or the map to bring that
 * spot to the middle and keep dragging from there (on Jira's map only the frame responds).
 *
 * Neither shows when the whole board fits. Both are for the pointer only, like a native
 * scrollbar: the keyboard reaches the columns through the cards, which scroll into view.
 */
export function BoardDock({ canvas }: { canvas: RefObject<HTMLDivElement | null> }) {
  const [shape, setShape] = useState<Shape | null>(null)
  const [dragging, setDragging] = useState<"rail" | "map" | null>(null)
  const rail = useRef<HTMLDivElement>(null)
  const map = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setShape(read(element)))
    }
    // The board's width, and each column's height, change with the window, the filters, the
    // stages switched on, and every approval, rejection and deletion.
    const sizes = new ResizeObserver(update)
    const watch = () => {
      sizes.observe(element)
      if (element.firstElementChild) sizes.observe(element.firstElementChild)
      for (const column of element.querySelectorAll("section[data-stage]")) sizes.observe(column)
    }
    const changes = new MutationObserver(() => {
      watch()
      update()
    })
    watch()
    update()
    changes.observe(element, { childList: true, subtree: true })
    element.addEventListener("scroll", update, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      changes.disconnect()
      element.removeEventListener("scroll", update)
    }
  }, [canvas])

  /** Pans the board for as long as the pointer is down on the rail or on the map. */
  const pan =
    (part: "rail" | "map", track: RefObject<HTMLDivElement | null>) =>
    (event: ReactPointerEvent<HTMLElement>) => {
      const element = canvas.current
      if (!element || !track.current || event.button !== 0) return
      // No text gets selected while dragging, and the press takes no focus.
      event.preventDefault()
      const box = track.current.getBoundingClientRect()
      // One pixel along the rail, or the map, is this many pixels of board.
      const scale = element.scrollWidth / box.width
      // Pressed beside the thumb, or the frame: that spot of the board comes to the middle.
      if (!(event.target as HTMLElement).closest("[data-thumb]")) {
        element.scrollLeft = (event.clientX - box.left) * scale - element.clientWidth / 2
      }
      const from = { x: event.clientX, left: element.scrollLeft }
      const target = event.currentTarget
      const move = (moved: PointerEvent) => {
        element.scrollLeft = from.left + (moved.clientX - from.x) * scale
      }
      const stop = () => {
        target.removeEventListener("pointermove", move)
        target.removeEventListener("pointerup", stop)
        target.removeEventListener("pointercancel", stop)
        setDragging(null)
      }
      target.setPointerCapture(event.pointerId)
      target.addEventListener("pointermove", move)
      target.addEventListener("pointerup", stop)
      target.addEventListener("pointercancel", stop)
      setDragging(part)
    }

  if (!shape || shape.scrollWidth <= shape.clientWidth + 1) return null

  const share = (pixels: number) => `${(pixels / shape.scrollWidth) * 100}%`
  const view = { left: share(shape.scrollLeft), width: share(shape.clientWidth) }
  const longest = Math.min(BAR_LIMIT, Math.max(1, ...shape.columns.map((column) => column.height)))

  return (
    // No height of its own: it sticks to the bottom of the page's scrolling area, and its
    // parts hang upwards from there, over the board.
    <div aria-hidden="true" className="pointer-events-none sticky bottom-0 z-20 h-0 select-none">
      <div className="absolute inset-x-0 bottom-0">
        {/* Cards fade into the board's grey before they reach the rail, as they do at the
            board's left and right edges: over 6px, and they are gone 6px before the rail.
            Fade and strip are 26px together, the board's bottom padding while there is a
            dock, so at rest the last card ends where the fade starts, 12px above the rail:
            the distance the cards keep from the board's left edge. The fade was 12px, which
            left 18px there. Keeping 12px of fade and running it right down to the rail was
            tried: a line of text then stays readable until it touches the rail. */}
        <div className="from-muted h-1.5 bg-linear-to-t to-transparent" />
        {/* The press area is 24px tall: the 20px strip, and the last 4px of the fade above it. */}
        <div onPointerDown={pan("rail", rail)} className="pointer-events-auto -mt-1 touch-none pt-1">
          <div className="bg-muted px-3 py-1.5">
            <div ref={rail} className="bg-subtle relative h-2 rounded-full">
              {/* As on Radix, the thumb answers the pointer over a taller band than it shows:
                  the strip's full 20px. */}
              <span
                data-thumb
                style={view}
                className={cn(
                  "absolute inset-y-0 rounded-full transition-colors duration-100 before:absolute before:inset-x-0 before:-inset-y-1.5",
                  dragging === "rail" ? "bg-muted-foreground" : "bg-ring hover:bg-muted-foreground"
                )}
              />
            </div>
          </div>
        </div>

        {/* 114 by 52 with its hairline. From the card's edge inwards, on every side: 3px, the
            frame's 2px line, then 2px to the bars. It stands 12px above the rail and 12px from
            the board's right edge, and at rest its bottom edge is level with the bottom of
            the last card of the tallest column. */}
        {/* The whole card takes the press, its padding included: with this much room round
            the frame, a press just beside it would otherwise do nothing. */}
        <div
          onPointerDown={pan("map", map)}
          className={cn(
            "bg-popover pointer-events-auto absolute right-3 bottom-6.5 touch-none rounded-md border px-1.5 py-[7px] shadow-md",
            dragging === "map" ? "cursor-grabbing" : "cursor-grab"
          )}
        >
          <div ref={map} className="relative h-9 w-25">
            {/* Bars are drawn 1px in on each side, for the 2px between two of them on Jira's
                map: at this size the 12px between two columns would be half a pixel. */}
            {shape.columns.map((column) => (
              <span
                key={column.id}
                style={{
                  left: `calc(${share(column.left)} + 1px)`,
                  width: `calc(${share(column.width)} - 2px)`,
                  height: `${Math.min(100, (column.height / longest) * 100)}%`,
                }}
                // An empty column keeps 4px, enough to be seen.
                className="bg-subtle absolute top-0 min-h-1 rounded-xs"
              />
            ))}
            {/* The frame's 2px line stands 2px clear of the bars: 2px above and below them,
                and 1px at the sides, where the bars are already drawn 1px in. */}
            <span
              data-thumb
              style={{ left: `calc(${view.left} - 3px)`, width: `calc(${view.width} + 6px)` }}
              className="border-primary absolute -inset-y-1 rounded-sm border-2"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

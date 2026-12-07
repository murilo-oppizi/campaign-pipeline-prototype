import { useEffect } from "react"

/**
 * How far above the board's bottom edge the headers stop, in px: their own 88px (down to the
 * end of the fade under the column titles) and the 26px of the dock at the bottom.
 */
const STOP = 114

/** Over how many px of scrolling the fade under the column titles comes in (see index.css). */
const FADE_IN = 8

/** The nearest box around an element that scrolls up and down: here, the page's <main>. */
function scrollerOf(element: HTMLElement): HTMLElement | null {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node
  }
  return null
}

/**
 * Keeps the lane bars and the column titles in view while the page scrolls down the board:
 * they stay at the top of the page's scrolling area from the moment the board's top edge
 * reaches it, and stop above the dock at the board's bottom edge.
 *
 * This is what `position: sticky` does, and it cannot be used here. The board scrolls sideways
 * in a box of its own, and a sticky element sticks to the nearest scrolling box around it:
 * that box, which never scrolls up or down. So the headers are moved instead, by exactly as
 * much as the page has scrolled past the board's top edge (`.board-stay` in index.css).
 *
 * They stay where they are in the page: a lane's bar over its columns, a title inside its
 * column. Lifting them into a strip of their own above the board, which can be sticky, was the
 * other way. It would have cut each title from its column (the buttons that show while the
 * pointer is on the column, the closing and opening of a hidden column, dragging the board
 * from a title), and the strip would have had to follow the board sideways from a script, a
 * frame behind it on every swipe.
 *
 * Two ways of moving them, set on the board as `data-stay`:
 *
 * - "timeline": a scroll-driven animation, where the browser has them (Chrome, Edge, Safari
 *   26). The browser moves the headers in the same frame as it scrolls the page.
 * - "script": anywhere else, a scroll listener sets how far they have to move. That arrives a
 *   frame after the scroll, so the headers can tremble a little while the page moves.
 *
 * Both need to know how far the headers may travel: the board's height less STOP, kept in
 * `--board-run`. The script also says whether they are held yet (`--board-held`, 0 to 1), for
 * the fade under the titles.
 */
export function useHeadersStay(box: HTMLElement | null) {
  useEffect(() => {
    if (!box) return
    const timeline = CSS.supports("animation-timeline: view()")
    box.dataset.stay = timeline ? "timeline" : "script"
    const scroller = timeline ? null : scrollerOf(box)

    const follow = () => {
      const run = Math.max(0, box.offsetHeight - STOP)
      box.style.setProperty("--board-run", `${run}px`)
      if (timeline) return
      // How far the board's top edge is above the top of the scrolling area.
      const edge = scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0
      const past = edge - box.getBoundingClientRect().top
      box.style.setProperty("--board-stick", `${Math.min(run, Math.max(0, past))}px`)
      box.style.setProperty("--board-held", `${Math.min(1, Math.max(0, past / FADE_IN))}`)
    }

    // The board grows and shrinks with the filters, the stages and every approval.
    const sizes = new ResizeObserver(follow)
    sizes.observe(box)
    follow()
    const target: HTMLElement | Window = scroller ?? window
    if (!timeline) {
      target.addEventListener("scroll", follow, { passive: true })
      window.addEventListener("resize", follow)
    }
    return () => {
      sizes.disconnect()
      target.removeEventListener("scroll", follow)
      window.removeEventListener("resize", follow)
      delete box.dataset.stay
      box.style.removeProperty("--board-run")
      box.style.removeProperty("--board-stick")
      box.style.removeProperty("--board-held")
    }
  }, [box])
}

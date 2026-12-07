import { useEffect, type RefObject } from "react"

/** How far sideways, in px, a press has to travel before it moves the board. */
const DRAG_START = 5

/**
 * The controls a drag never starts on: they are small, and some act on the press itself (the
 * three-dots menu opens on it). A card's name is not one of them: it is a button too, but its
 * invisible layer covers the whole card, and the cards are most of the board.
 */
const CONTROLS = "button, a, input, select, textarea"
const CARD_SURFACE = "[data-campaign] h4 > button"

/** A mouse button that is down on the board: where it went down, and whether it has moved. */
type Press = { pointer: number; x: number; left: number; clicks: number; moving: boolean }

/**
 * Lets a mouse move the board sideways by dragging it, from anywhere on it: the background, a
 * lane's bar, a column's title or a card.
 *
 * The first version of the board had this, with a hand for a pointer over the whole board,
 * and it was taken out. This one is built to leave everything else as it was:
 *
 * - A press becomes a drag only once it has travelled 5px sideways. Until then nothing
 *   happens, so a click still opens the card, a slightly shaky one included.
 * - The pointer keeps its shapes: an arrow on the board, a hand on a card. It becomes the
 *   closed hand only while the board is moving (`data-dragging`, see index.css).
 * - After a drag, the click the browser sends on release is swallowed, so the card under the
 *   pointer does not open.
 * - The three dots, the info icons and the eye of a column are left alone (CONTROLS above).
 * - The press itself is not cancelled, so a card still takes the focus when it is pressed,
 *   and a dialog still gives it back to that card on closing.
 * - Mouse only. A finger and a trackpad already scroll the board; the mouse wheel does not.
 * - Sideways only, like the scrollbar and the map under the board. The page scrolls up and
 *   down as before.
 * - Nothing is listened to when every column fits: there is nothing to move.
 *
 * What it does change:
 *
 * - A press that slides 5px or more sideways before it is let go no longer opens the card.
 * - Text on the board cannot be selected by dragging across it any more; that gesture moves
 *   the board. A double click still selects a word.
 * - At rest nothing says the board can be dragged. That is the price of leaving the pointer
 *   alone; the scrollbar and the map are still there to say that the board goes on.
 */
export function useDragPan(canvas: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = canvas.current
    if (!element) return

    let press: Press | null = null

    const move = (event: PointerEvent) => {
      if (!press || event.pointerId !== press.pointer) return
      const travelled = event.clientX - press.x
      if (!press.moving) {
        if (Math.abs(travelled) < DRAG_START) return
        press.moving = true
        // From here on the board gets every move, wherever the pointer goes, the window's
        // edge included, and nothing it passes over answers it: no hover, no tooltip.
        element.setPointerCapture(event.pointerId)
        element.dataset.dragging = ""
      }
      // The spot that was pressed stays under the pointer.
      element.scrollLeft = press.left - travelled
    }

    const end = (event: PointerEvent) => {
      if (!press || event.pointerId !== press.pointer) return
      const moved = press.moving
      press = null
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", end)
      window.removeEventListener("pointercancel", end)
      if (!moved) return
      delete element.dataset.dragging
      // The browser sends a click after the release. It is caught before anything hears it,
      // this once; the listener goes right after, in case no click comes.
      const swallow = (click: MouseEvent) => {
        click.stopPropagation()
        click.preventDefault()
      }
      window.addEventListener("click", swallow, { capture: true, once: true })
      window.setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 0)
    }

    const down = (event: PointerEvent) => {
      if (press || event.pointerType !== "mouse" || event.button !== 0) return
      if (element.scrollWidth <= element.clientWidth) return
      const control = (event.target as Element).closest(CONTROLS)
      if (control && !control.matches(CARD_SURFACE)) return
      press = {
        pointer: event.pointerId,
        x: event.clientX,
        left: element.scrollLeft,
        clicks: 1,
        moving: false,
      }
      // On the window, so that the press is followed, and its end seen, outside the board too.
      window.addEventListener("pointermove", move)
      window.addEventListener("pointerup", end)
      window.addEventListener("pointercancel", end)
    }

    // A press that may move the board selects no text on the way and drags no picture out (the
    // requester's photo). The second press of a double click is let through: it selects a word.
    const count = (event: MouseEvent) => {
      if (press) press.clicks = event.detail
    }
    const keep = (event: Event) => {
      if (press && press.clicks < 2) event.preventDefault()
    }
    const still = (event: Event) => {
      if (press) event.preventDefault()
    }

    element.addEventListener("pointerdown", down)
    element.addEventListener("mousedown", count)
    element.addEventListener("selectstart", keep)
    element.addEventListener("dragstart", still)
    return () => {
      element.removeEventListener("pointerdown", down)
      element.removeEventListener("mousedown", count)
      element.removeEventListener("selectstart", keep)
      element.removeEventListener("dragstart", still)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", end)
      window.removeEventListener("pointercancel", end)
      delete element.dataset.dragging
    }
  }, [canvas])
}

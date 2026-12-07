import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import type * as React from "react"

import { cn } from "@/lib/utils"

type Side = "top" | "bottom" | "left" | "right"

/**
 * Wraps the page once, so every tooltip shares its timing: 300ms of hover before the first
 * one opens, then no wait while the pointer moves on to a neighbour within 400ms.
 */
export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return (
    <TooltipPrimitive.Provider delay={300} closeDelay={0} timeout={400}>
      {children}
    </TooltipPrimitive.Provider>
  )
}

/**
 * Tooltip from the Oppizi Component Library
 * (https://www.figma.com/design/8uo5A29L8oaQLiGHELFvr4/Oppizi-Component-Library?node-id=157-22):
 * surface/foreground fill, surface/background text at 12/16 regular, 6px by 12px padding, 8px
 * radius, at most 240px wide, no border and no shadow, with a 10px arrow whose tip is rounded.
 * The two tokens swap in dark mode, so the tooltip turns light there on its own.
 *
 * It opens on hover and on keyboard focus and closes on Escape. It is drawn in a portal above
 * dialogs and menus, so the board's clipped, scrolling box cannot cut it off, and it changes
 * side when it would leave the window.
 *
 * By default it is a name ("Team", "More actions") and the pointer passes through it: it
 * closes the moment the pointer leaves its element. This page stacks its controls closely, so
 * a tooltip that stayed open under the pointer would sit on top of the control above and
 * swallow its hover and its clicks. With `hoverable` it stays open while the pointer is on it,
 * as the library asks; that is for sentences someone may need time to read, and those must be
 * placed (`side`, `anchor`) where they cover no other control.
 *
 * Library rules: keep `content` under 140 characters, never put anything clickable in it, and
 * never attach it to a disabled control (pass `disabled` to switch it off instead).
 */
export function Tooltip({
  content,
  side = "top",
  align = "center",
  alignOffset = 0,
  anchor,
  hoverable = false,
  disabled = false,
  closeOnClick = true,
  children,
}: {
  content: React.ReactNode
  side?: Side
  align?: "start" | "center" | "end"
  /** Moves the tooltip along the edge it is aligned to, in pixels. */
  alignOffset?: number
  /** Places the tooltip against this element, when that is not the one that opens it. */
  anchor?: React.RefObject<Element | null>
  /** Keeps the tooltip open while the pointer is on it. */
  hoverable?: boolean
  /** Switches the tooltip off without touching the element it is on. */
  disabled?: boolean
  /** Whether pressing the element closes the tooltip. Off for explained words, which do nothing else. */
  closeOnClick?: boolean
  /** The element the tooltip belongs to. It must pass its props and ref on to a DOM element. */
  children: React.ReactElement
}) {
  return (
    <TooltipPrimitive.Root disabled={disabled} disableHoverablePopup={!hoverable}>
      <TooltipPrimitive.Trigger render={children} closeOnClick={closeOnClick} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner
          side={side}
          align={align}
          alignOffset={alignOffset}
          anchor={anchor}
          sideOffset={8}
          collisionPadding={8}
          className={cn("z-[70]", !hoverable && "pointer-events-none")}
        >
          <TooltipPrimitive.Popup
            className={cn(
              "bg-foreground text-background w-max max-w-60 rounded-md px-3 py-1.5 text-xs font-normal text-pretty",
              "origin-[var(--transform-origin)] transition-[opacity,scale] duration-150 motion-reduce:transition-none",
              "data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0",
              // Moving from one tooltip to the next swaps them without the fade.
              "data-[instant]:transition-none"
            )}
          >
            {/* The library's arrow is half of a 10px square turned 45 degrees: a triangle whose
                base sits 1px inside the surface's edge and whose tip, and only its tip, has a
                2px radius. Here it is the whole square, with its inner half hidden behind the
                surface, so only the corner that points away from the surface is rounded. */}
            <TooltipPrimitive.Arrow
              className={cn(
                "bg-foreground size-2.5 rotate-45",
                "data-[side=top]:-bottom-1 data-[side=top]:rounded-br-[2px]",
                "data-[side=bottom]:-top-1 data-[side=bottom]:rounded-tl-[2px]",
                "data-[side=left]:-right-1 data-[side=left]:rounded-tr-[2px]",
                "data-[side=right]:-left-1 data-[side=right]:rounded-bl-[2px]"
              )}
            />
            {content}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

/**
 * A word with a dotted line under it, which opens a tooltip that explains the word: a column
 * or a lane title.
 *
 * The line is the dotted underline the White-label file already uses on the names in the
 * activity log
 * (https://www.figma.com/design/GhaqbZn3ZwyVpk81ku6IBp/White-label?node-id=2119-116040),
 * where it marks a link. Using it here for an explanation is a trial; Carbon, PatternFly and
 * Polaris mark a term that has an explanation the same way. One line should not end up
 * meaning both.
 *
 * The word is a button, so the keyboard reaches it and focus opens the tooltip. Pressing it
 * does nothing, and the pointer stays an arrow over it. Screen readers do not read tooltips,
 * so the explanation is also the button's name.
 *
 * The arrow always points at the middle of the word. With `align="start"` above or below the
 * word, the tooltip starts 12px before the word, which is the tooltip's own padding, so its
 * text starts exactly under the word's first letter. Under a short word the arrow is then
 * near the tooltip's left corner, not in the middle of its side as in the library's four
 * variants.
 *
 * The explanation is a sentence, so by default it stays open while the pointer is on it, as
 * the library asks. That only works where the tooltip covers no other control: pick a `side`
 * and an `align` where it does not, or pass `hoverable={false}` where it cannot avoid one,
 * and the pointer then passes through it.
 */
export function InfoTip({
  label,
  content,
  side = "top",
  align,
  anchor,
  hoverable = true,
  className,
}: {
  /** The visible text, such as a column title. */
  label: string
  /** The explanation: one or two plain sentences, under 140 characters. */
  content: string
  side?: Side
  align?: "start" | "center" | "end"
  /** Places the tooltip against this element instead of the word. */
  anchor?: React.RefObject<Element | null>
  /** Keeps the tooltip open while the pointer is on it. */
  hoverable?: boolean
  className?: string
}) {
  // The tooltip has 12px of padding before its text. Starting it 12px before the word puts
  // the two texts on one vertical line.
  const flush = align === "start" && (side === "top" || side === "bottom")

  return (
    <Tooltip
      content={content}
      side={side}
      align={align}
      alignOffset={flush ? -12 : 0}
      anchor={anchor}
      hoverable={hoverable}
      closeOnClick={false}
    >
      <button
        type="button"
        aria-label={`${label}. ${content}`}
        className={cn(
          "focus-ring block max-w-full min-w-0 cursor-default rounded-sm text-left",
          className
        )}
      >
        {/* The dotted underline of the White-label file, as on the names in its activity log:
            dotted, 3px under the text, the font's own thickness, the text's own colour.

            It is on its own square-cornered element. The button's corners are rounded for the
            focus ring, and an element that both has rounded corners and cuts off overflowing
            text (`truncate`) also cuts off whatever is in its corners, which is exactly where
            the first and the last dots of the line are. */}
        <span className="block truncate underline decoration-dotted decoration-from-font underline-offset-[3px]">
          {label}
        </span>
      </button>
    </Tooltip>
  )
}

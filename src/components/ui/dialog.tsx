import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { IconX } from "@tabler/icons-react"
import { useRef } from "react"

import { Button } from "@/components/ui/button"
import { Tooltip } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export const Dialog = DialogPrimitive.Root
export const DialogClose = DialogPrimitive.Close
export const DialogTitle = DialogPrimitive.Title
export const DialogDescription = DialogPrimitive.Description

/**
 * How the person last acted on the page: with a key or with the pointer. A dialog reads it when
 * it opens. These dialogs are opened from state, without Base UI's Trigger, so Base UI cannot
 * tell them how they were opened.
 */
let lastInput: "keyboard" | "pointer" = "pointer"
if (typeof window !== "undefined") {
  window.addEventListener("keydown", () => (lastInput = "keyboard"), true)
  window.addEventListener("pointerdown", () => (lastInput = "pointer"), true)
}

/**
 * Dialog from the Oppizi Component Library: popover surface, 10px radius, 24px padding,
 * shadow/lg, over a 25% surface/foreground backdrop.
 */
export function DialogContent({
  className,
  children,
  showClose = true,
  initialFocus,
  ...props
}: DialogPrimitive.Popup.Props & {
  /** The X in the corner. Off for a confirmation, which is answered with its two buttons. */
  showClose?: boolean
}) {
  const popup = useRef<HTMLDivElement>(null)

  // Where focus goes when the dialog opens, unless the dialog names a place itself. Opened with
  // the keyboard: its first control, which shows its focus ring. Opened with the pointer: the
  // dialog itself, which shows nothing. A control that held focus without having been tabbed
  // to would grow a ring at the next key press, even Shift or Cmd alone.
  const focusOnOpen =
    initialFocus === undefined
      ? () => (lastInput === "keyboard" ? true : popup.current)
      : initialFocus

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        className={cn(
          "fixed inset-0 z-50 bg-[#020618]/25 transition-opacity duration-200",
          "data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
        )}
      />
      <DialogPrimitive.Popup
        ref={popup}
        initialFocus={focusOnOpen}
        className={cn(
          "bg-popover text-popover-foreground fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg border p-6 shadow-lg outline-none",
          "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          "data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0",
          className
        )}
        {...props}
      >
        {children}
        {showClose && (
          <Tooltip content="Close">
            <DialogPrimitive.Close
              render={
                <Button variant="ghost" size="icon-xs" className="absolute top-[19px] right-[19px]" />
              }
            >
              <IconX />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          </Tooltip>
        )}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

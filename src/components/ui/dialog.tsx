import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { IconX } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Tooltip } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export const Dialog = DialogPrimitive.Root
export const DialogClose = DialogPrimitive.Close
export const DialogTitle = DialogPrimitive.Title
export const DialogDescription = DialogPrimitive.Description

/**
 * Dialog from the Oppizi Component Library: popover surface, 10px radius, 24px padding,
 * shadow/lg, over a 25% surface/foreground backdrop.
 */
export function DialogContent({
  className,
  children,
  ...props
}: DialogPrimitive.Popup.Props) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        className={cn(
          "fixed inset-0 z-50 bg-[#020618]/25 transition-opacity duration-200",
          "data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
        )}
      />
      <DialogPrimitive.Popup
        className={cn(
          "bg-popover text-popover-foreground fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg border p-6 shadow-lg outline-none",
          "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          "data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0",
          className
        )}
        {...props}
      >
        {children}
        <Tooltip content="Close">
          <DialogPrimitive.Close
            render={<Button variant="ghost" size="icon-xs" className="absolute top-[19px] right-[19px]" />}
          >
            <IconX />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        </Tooltip>
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

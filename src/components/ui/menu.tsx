import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import type * as React from "react"

import { cn } from "@/lib/utils"

export const Menu = MenuPrimitive.Root
export const MenuTrigger = MenuPrimitive.Trigger

/** Dropdown Menu from the Oppizi Component Library: 8px radius, 4px padding, shadow/md. */
export function MenuContent({
  className,
  children,
  align = "end",
}: {
  className?: string
  children: React.ReactNode
  align?: "start" | "end"
}) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner side="bottom" align={align} sideOffset={4} className="z-[60] outline-none">
        <MenuPrimitive.Popup
          className={cn(
            "bg-popover text-popover-foreground min-w-48 origin-[var(--transform-origin)] rounded-md border p-1 shadow-md outline-none",
            "transition-[opacity,scale] duration-150",
            "data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0",
            className
          )}
        >
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

export function MenuItem({ className, ...props }: MenuPrimitive.Item.Props) {
  return (
    <MenuPrimitive.Item
      className={cn(
        "data-[highlighted]:bg-accent flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
}

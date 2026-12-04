import { IconAlertCircle } from "@tabler/icons-react"
import type * as React from "react"
import { useEffect, useRef, useState } from "react"

import type { Tone } from "@/lib/data"
import { cn } from "@/lib/utils"

/** Pipeline stage filter: a Badge that toggles between Brand/Solid (on) and Outline (off). */
export function StageChip({
  active,
  className,
  ...props
}: React.ComponentProps<"button"> & { active: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "focus-ring inline-flex h-5 shrink-0 items-center rounded-full px-2 text-xs font-medium whitespace-nowrap select-none",
        "transition-[background-color,color,box-shadow,transform] duration-150 active:scale-95",
        active
          ? "bg-brand-solid text-brand-solid-foreground hover:bg-[color-mix(in_srgb,var(--ds-brand-solid),white_10%)]"
          : "bg-outline-bg text-foreground inset-ring inset-ring-border hover:bg-accent",
        className
      )}
      {...props}
    />
  )
}

/** Number that briefly pops when its value changes. */
function usePop(value: number) {
  const previous = useRef(value)
  const [pop, setPop] = useState(false)

  useEffect(() => {
    if (previous.current === value) return
    previous.current = value
    setPop(true)
    const timer = window.setTimeout(() => setPop(false), 460)
    return () => window.clearTimeout(timer)
  }, [value])

  return pop
}

/** Badge Number: the count at the right of a column header. */
export function CountBadge({ value, className }: { value: number; className?: string }) {
  const pop = usePop(value)
  return (
    <span
      className={cn(
        "bg-primary text-primary-foreground inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-center text-xs font-medium",
        pop && "count-pop",
        className
      )}
    >
      {value}
    </span>
  )
}

/** Badge (Default, Solid): the count at the right of a lane header. */
export function LaneCountBadge({ value }: { value: number }) {
  const pop = usePop(value)
  return (
    <span
      className={cn(
        "bg-primary text-primary-foreground inline-flex h-5 shrink-0 items-center justify-center rounded-full px-2 text-xs font-medium",
        pop && "count-pop"
      )}
    >
      {value}
    </span>
  )
}

const TONES: Record<Tone, string> = {
  destructive: "bg-destructive-10 text-destructive",
  warning: "bg-warning-subtle text-warning-solid",
  success: "bg-success-subtle text-success-solid",
}

/**
 * Subtle status badge on a campaign card ("12d left", "Live", "Rejected").
 * The Figma instances all keep the destructive border, whatever the tone.
 */
export function StatusBadge({
  tone,
  icon = false,
  children,
  className,
}: {
  tone: Tone
  icon?: boolean
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        "border-destructive-border inline-flex h-5 shrink-0 items-center gap-1 rounded-md border text-xs font-medium whitespace-nowrap",
        icon ? "pr-[5px] pl-[3px]" : "px-[5px]",
        TONES[tone],
        className
      )}
    >
      {icon && <IconAlertCircle className="size-3" />}
      {children}
    </span>
  )
}

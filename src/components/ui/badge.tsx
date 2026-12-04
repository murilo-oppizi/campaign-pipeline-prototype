import { IconAlertCircle, IconCircleCheck } from "@tabler/icons-react"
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

/** Badge (Default, Solid) unless `className` restyles it: the count on a lane header. */
export function LaneCountBadge({ value, className }: { value: number; className?: string }) {
  const pop = usePop(value)
  return (
    <span
      className={cn(
        "bg-primary text-primary-foreground inline-flex h-5 shrink-0 items-center justify-center rounded-full px-2 text-xs font-medium",
        pop && "count-pop",
        className
      )}
    >
      {value}
    </span>
  )
}

const TONES: Record<Tone, string> = {
  destructive: "border-destructive-border bg-destructive-10 text-destructive",
  warning: "border-warning-border bg-warning-subtle text-warning-solid",
  success: "border-success-border bg-success-subtle text-success-solid",
}

/**
 * Subtle status badge on a campaign card ("12d left", "Live", "Rejected").
 * Each tone has its own border. The Figma instances keep the destructive border on every tone,
 * which puts a red edge on green and amber badges; that is not mirrored here.
 *
 * With `icon`, the badge leads with an alert circle, or a check circle when the tone is success.
 * The icon side has 2px less padding, so a badge without an icon must not use those paddings.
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
        "inline-flex h-5 shrink-0 items-center gap-1 rounded-md border text-xs font-medium whitespace-nowrap",
        icon ? "pr-[5px] pl-[3px]" : "px-[5px]",
        TONES[tone],
        className
      )}
    >
      {icon &&
        (tone === "success" ? (
          <IconCircleCheck className="size-3" />
        ) : (
          <IconAlertCircle className="size-3" />
        ))}
      {children}
    </span>
  )
}

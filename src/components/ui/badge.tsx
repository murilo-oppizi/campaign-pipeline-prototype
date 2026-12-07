import { IconAlertCircle, IconCircleCheck } from "@tabler/icons-react"
import type * as React from "react"
import { useEffect, useRef, useState } from "react"

import type { Tone } from "@/lib/data"
import { cn } from "@/lib/utils"

/**
 * Pipeline stage filter: a Badge that toggles between on and Outline (off).
 *
 * On, it is action/primary with its own foreground, the colours of the primary button, in light
 * and in dark mode. It was the library Badge's Brand/Solid at first, which is the same red in
 * light mode (brand 600) but a lighter pink in dark mode (brand 400), so a stage that is on
 * looked washed out there and no longer matched the primary button beside it.
 */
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
          ? "bg-primary text-primary-foreground hover:bg-[color-mix(in_srgb,var(--ds-action-primary),white_10%)]"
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

/**
 * The white count pill of the Campaign Setup bar: the text colour and a hairline at 20% on
 * interaction/outline-background, the fill of the library's outlined controls and of the
 * campaign cards. That is white in light mode and 5% white over the bar or the board behind it
 * in dark mode, where the pill was surface/card before: a capsule darker than everything around
 * it, while the cards beside it are lighter than the board. The column titles use the pill as
 * it is; a lane bar passes its own text and hairline.
 */
export const NEUTRAL_COUNT = "bg-outline-bg text-foreground inset-ring inset-ring-adaptive-20"

/**
 * The count after a lane's or a column's title. Badge (Default, Solid) unless `className`
 * restyles it, which both do.
 *
 * Columns had the library's Badge Number in the primary colour before: a red dot on every
 * column, pulling the eye to eight numbers that ask nothing of anyone. Plain text, "Draft (7)",
 * was tried in its place; the lane's pill was preferred, so lanes and columns count the same
 * way.
 */
export function CountPill({ value, className }: { value: number; className?: string }) {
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

/*
 * Fill, text and hairline of each tone: the tone's subtle fill, its solid colour as text and its
 * border. Warning and success are the library Badge's Subtle style as it is.
 *
 * Destructive differs from the library in its fill. The library's Destructive Subtle badge is
 * filled with alpha/destructive-10, 10% red over whatever is behind it, the only Subtle badge
 * whose fill is see-through. On a dark card that is a grey mauve, lighter than the card, beside
 * amber and green badges that are darker than the card, and its text has 3.95:1. Here it is
 * action/destructive-subtle, the solid counterpart of the other two (red 50 in light mode, red
 * 950 in dark mode): 5.6:1 in dark mode, and 4.36:1 instead of 3.98:1 in light mode.
 */
const TONES: Record<Tone, string> = {
  destructive: "border-destructive-border bg-destructive-subtle text-destructive",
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

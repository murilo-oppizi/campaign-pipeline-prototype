import { IconAdjustmentsHorizontal, IconX } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"

export type Scenario = "overview" | "to-review" | "review" | "submitted" | "approved" | "rejected"

const SCENARIOS: { id: Scenario; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "to-review", label: "To review" },
  { id: "review", label: "Review dialog" },
  { id: "submitted", label: "Submitted" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
]

/**
 * Not part of the product: a small switch for whoever is presenting, to jump between the
 * designed states without clicking through the flow.
 */
export function PrototypePanel({
  scenario,
  onSelect,
  compact,
}: {
  scenario: Scenario
  onSelect: (scenario: Scenario) => void
  compact: boolean
}) {
  const [open, setOpen] = useState(true)

  // A collapsed sidebar leaves no room for the panel, so it folds into its button.
  useEffect(() => {
    setOpen(!compact)
  }, [compact])

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Prototype state"
        aria-label="Show prototype states"
        className="focus-ring bg-card text-muted-foreground hover:text-foreground fixed bottom-4 left-4 z-40 flex size-10 items-center justify-center rounded-md border border-dashed shadow-xs transition-colors"
      >
        <IconAdjustmentsHorizontal className="size-5" />
      </button>
    )
  }

  return (
    <div className="bg-card fade-rise fixed bottom-4 left-4 z-40 flex w-[248px] flex-col gap-2 rounded-xl border border-dashed p-3 shadow-md">
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground text-xs font-medium">Prototype state</span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Hide prototype states"
          className="focus-ring text-muted-foreground hover:bg-accent hover:text-foreground -m-1 flex size-6 items-center justify-center rounded-md transition-colors"
        >
          <IconX className="size-3.5" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-1">
        {SCENARIOS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={scenario === item.id}
            onClick={() => onSelect(item.id)}
            className={cn(
              "focus-ring h-7 rounded-md px-2 text-xs font-medium transition-colors",
              scenario === item.id
                ? "bg-accent text-accent-foreground"
                : "text-foreground hover:bg-accent/60"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}

import { IconMoon, IconSparkles2, IconSun } from "@tabler/icons-react"

import userAvatar from "@/assets/user-avatar.png"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { Tooltip } from "@/components/ui/tooltip"

/** The Canopy monogram shown in the organization switcher. */
function Monogram() {
  return (
    <span className="bg-muted flex size-5 shrink-0 items-center justify-center rounded-sm">
      <svg width="13" height="6" viewBox="3.85 7 12.3 6" fill="none" aria-hidden="true">
        <g fill="var(--ds-action-primary)" fillRule="evenodd" clipRule="evenodd">
          <path d="M9.19162 9.82031C9.19162 9.82031 9.22826 12.1824 7.1815 12.2868C5.13512 12.3906 3.85547 10.4804 3.85547 10.4804C3.85547 10.4804 8.93592 9.99439 9.19162 9.82031Z" />
          <path d="M16.1154 7C16.1154 7 11.4202 7.23443 9.35677 7C9.35677 7 10.9934 11.5685 7.89844 12.8956C7.89844 12.8956 9.74827 13.1305 11.3492 12.8956C12.9499 12.6612 16.5072 11.7638 16.1154 7Z" />
        </g>
      </svg>
    </span>
  )
}

/**
 * The Oppizi AI ring, as on the Route suggestions button of the EDDM waves prototype: a
 * pink-to-indigo arc that circles `children`, with a soft halo behind it. Both layers are 1px
 * larger than the button, so the arc shows as a hairline just outside the button's own border.
 * Pressing the button dims the whole group, so the arc never shows through the button's face.
 */
function AiRing({ children }: { children: React.ReactNode }) {
  const layer =
    "ai-glow absolute -inset-px rounded-[calc(var(--ds-radius-md)+1px)] [--glow-speed:3.5s]"
  return (
    <div className="relative shrink-0 transition-opacity duration-150 has-[button:active]:opacity-60">
      <span aria-hidden="true" className={`${layer} opacity-50 blur-[3px]`} />
      <span aria-hidden="true" className={layer} />
      {children}
    </div>
  )
}

export function Header({
  theme,
  onToggleTheme,
}: {
  theme: "light" | "dark"
  onToggleTheme: () => void
}) {
  return (
    <header className="bg-card flex h-[72px] shrink-0 items-center justify-end gap-4 px-4 shadow-[inset_0_-1px_0_0_var(--ds-interaction-border)]">
      <div className="w-[200px]">
        <Select
          size="sm"
          aria-label="Organization"
          value="canopy"
          onValueChange={() => {}}
          options={[{ value: "canopy", label: "Canopy" }]}
          leading={<Monogram />}
        />
      </div>
      <div className="w-[200px]">
        <Select
          size="sm"
          aria-label="Team"
          value="marketing"
          onValueChange={() => {}}
          options={[{ value: "marketing", label: "Marketing Team" }]}
          disabled
        />
      </div>
      <div className="flex items-center gap-2">
        <AiRing>
          {/* The fill is the opaque card colour: the outline token is see-through in dark mode
              and would let the ring show through the button. */}
          <button
            type="button"
            onClick={() => toast("Ask AI Assistant", "The assistant is outside this prototype.")}
            className="focus-ring bg-card text-foreground inset-ring-border hover:bg-accent relative inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-md px-3 text-sm font-medium whitespace-nowrap shadow-xs inset-ring transition-colors select-none"
          >
            <IconSparkles2 className="size-4" />
            Ask AI Assistant
          </button>
        </AiRing>
        <Tooltip
          content={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          side="bottom"
        >
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <IconSun /> : <IconMoon />}
          </Button>
        </Tooltip>
        <img
          src={userAvatar}
          alt="Your account"
          width={32}
          height={32}
          className="size-8 shrink-0 rounded-full object-cover"
        />
      </div>
    </header>
  )
}

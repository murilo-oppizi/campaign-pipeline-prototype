import { IconMoon, IconSparkles2, IconSun } from "@tabler/icons-react"

import userAvatar from "@/assets/user-avatar.png"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { toast } from "@/components/ui/toast"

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
        <button
          type="button"
          onClick={() => toast("Ask AI Assistant", "The assistant is outside this prototype.")}
          className="ai-border focus-ring text-foreground inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-md px-[11px] text-sm font-medium whitespace-nowrap shadow-xs transition-colors select-none active:opacity-60"
        >
          <IconSparkles2 className="size-4" />
          Ask AI Assistant
        </button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <IconSun /> : <IconMoon />}
        </Button>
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

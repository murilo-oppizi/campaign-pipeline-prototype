import {
  IconCreditCard,
  IconLayoutSidebar,
  IconLifebuoy,
  IconPalette,
  IconSettings,
  IconStack2,
  IconTag,
  IconTargetArrow,
  IconTemplate,
  IconToggleRight,
  IconUser,
  IconUsers,
  type Icon,
} from "@tabler/icons-react"

import { Tooltip } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

type Item ={ label: string; icon: Icon; selected?: boolean }

const SECTIONS: { title: string; items: Item[] }[] = [
  {
    title: "ORGANIZATION",
    items: [
      { label: "Campaigns", icon: IconTargetArrow, selected: true },
      { label: "Teams", icon: IconUsers },
      { label: "Members", icon: IconUser },
      { label: "Org. Billing", icon: IconCreditCard },
      { label: "Design Assets", icon: IconTemplate },
      { label: "Settings", icon: IconSettings },
    ],
  },
  {
    title: "WHITE-LABEL",
    items: [
      { label: "Theme", icon: IconPalette },
      { label: "Channels and formats", icon: IconStack2 },
      { label: "Features", icon: IconToggleRight },
      { label: "Permissions & payment", icon: IconCreditCard },
      { label: "Pricing", icon: IconTag },
      { label: "Support contact", icon: IconLifebuoy },
    ],
  },
]

/** The Oppizi wordmark with its bird, from the Sidebar component. */
function Logo({ iconOnly }: { iconOnly: boolean }) {
  return (
    <svg
      width={iconOnly ? 15 : 92}
      height="24"
      viewBox={iconOnly ? "0 0 15 24" : "0 0 92 24"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Oppizi"
      className="text-primary shrink-0"
    >
      {!iconOnly && (
        <g fill="currentColor">
          <path d="M26.9196 19.3461C31.3439 19.3461 33.9558 16.1533 33.9558 12.4735C33.9558 8.79369 31.3439 5.62796 26.9196 5.62796C22.5487 5.62796 19.9102 8.79369 19.9102 12.4735C19.9102 16.1533 22.5487 19.3461 26.9196 19.3461ZM26.9196 15.6663C25.134 15.6663 24.1478 14.2322 24.1478 12.4735C24.1478 10.7418 25.134 9.30778 26.9196 9.30778C28.732 9.30778 29.7447 10.7418 29.7447 12.4735C29.7447 14.2322 28.732 15.6663 26.9196 15.6663Z" />
          <path d="M44.0348 19.3461C47.2597 19.3461 49.685 16.9109 49.685 12.4735C49.685 8.06313 47.2597 5.62796 44.0348 5.62796C42.5689 5.62796 41.2363 6.22322 40.2236 7.46787V5.95265H36.1192V24H40.2236V17.4791C41.2896 18.7779 42.5956 19.3461 44.0348 19.3461ZM42.6756 15.6663C41.796 15.6663 40.73 15.1522 40.2236 14.4758V10.4983C40.73 9.79481 41.796 9.30778 42.6756 9.30778C44.2747 9.30778 45.5007 10.5254 45.5007 12.4735C45.5007 14.4487 44.2747 15.6663 42.6756 15.6663Z" />
          <path d="M59.7293 19.3461C62.9542 19.3461 65.3795 16.9109 65.3795 12.4735C65.3795 8.06313 62.9542 5.62796 59.7293 5.62796C58.2634 5.62796 56.9308 6.22322 55.9181 7.46787V5.95265H51.8137V24H55.9181V17.4791C56.9841 18.7779 58.2901 19.3461 59.7293 19.3461ZM58.37 15.6663C57.4905 15.6663 56.4244 15.1522 55.9181 14.4758V10.4983C56.4244 9.79481 57.4905 9.30778 58.37 9.30778C59.9692 9.30778 61.1952 10.5254 61.1952 12.4735C61.1952 14.4487 59.9692 15.6663 58.37 15.6663Z" />
          <path d="M69.5604 4.78918C70.8663 4.78918 71.9057 3.70688 71.9057 2.38106C71.9057 1.05524 70.8663 0 69.5604 0C68.2544 0 67.215 1.05524 67.215 2.38106C67.215 3.70688 68.2544 4.78918 69.5604 4.78918ZM71.6125 19.0214V5.95265H67.5081V19.0214H71.6125Z" />
          <path d="M84.9552 19.0214V15.4228H79.5715L84.8486 8.90192V5.95265H74.1078V9.57835H79.2783L74.1078 15.9639V19.0214H84.9552Z" />
          <path d="M89.5233 4.78918C90.8293 4.78918 91.8687 3.70688 91.8687 2.38106C91.8687 1.05524 90.8293 0 89.5233 0C88.2174 0 87.178 1.05524 87.178 2.38106C87.178 3.70688 88.2174 4.78918 89.5233 4.78918ZM91.5755 19.0214V5.95265H87.4711V19.0214H91.5755Z" />
        </g>
      )}
      <g fill="currentColor" fillRule="evenodd" clipRule="evenodd">
        <path d="M6.70361 11.7773C6.70361 11.7773 6.74964 14.5331 4.17837 14.6549C1.60758 14.776 0 12.5474 0 12.5474C0 12.5474 6.38238 11.9804 6.70361 11.7773" />
        <path d="M14.9632 8.48438C14.9632 8.48438 9.06487 8.75788 6.47267 8.48438C6.47267 8.48438 8.52869 13.8143 4.64062 15.3626C4.64062 15.3626 6.96451 15.6366 8.97573 15.3626C10.9865 15.0891 15.4555 14.0421 14.9632 8.48438" />
      </g>
    </svg>
  )
}

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  return (
    <aside
      className={cn(
        "bg-card flex h-full shrink-0 flex-col shadow-[inset_-1px_0_0_0_var(--ds-interaction-border)] transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        collapsed ? "w-[72px]" : "w-[280px]"
      )}
    >
      <div className="flex h-[72px] shrink-0 items-center p-4">
        <div
          className={cn(
            "flex h-10 w-full items-center",
            collapsed ? "justify-center" : "justify-between px-2"
          )}
        >
          {!collapsed && <Logo iconOnly={false} />}
          <Tooltip
            content={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            side={collapsed ? "right" : "bottom"}
          >
            <button
              type="button"
              onClick={onToggle}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              className="focus-ring text-foreground hover:bg-accent -m-1.5 flex size-8 items-center justify-center rounded-md transition-colors"
            >
              <IconLayoutSidebar className="size-5" />
            </button>
          </Tooltip>
        </div>
      </div>

      <nav className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4" aria-label="Main">
        {SECTIONS.map((section) => (
          <div key={section.title} className="flex flex-col gap-2">
            <div
              className={cn(
                "text-muted-foreground flex h-6 items-center text-xs leading-6 font-medium whitespace-nowrap",
                collapsed ? "justify-center" : "px-2"
              )}
            >
              {collapsed ? <span className="bg-border h-px w-6" /> : section.title}
            </div>
            {section.items.map((item) => (
              // Collapsed, an item is only its icon, so its name moves to a tooltip (and stays
              // in aria-label for screen readers). Expanded, the name is on screen: no tooltip.
              <Tooltip key={item.label} content={item.label} side="right" disabled={!collapsed}>
                <a
                  href="#"
                  onClick={(event) => event.preventDefault()}
                  aria-current={item.selected ? "page" : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  className={cn(
                    "focus-ring flex h-10 items-center gap-2 rounded-md py-2 text-base font-medium transition-colors",
                    collapsed ? "w-10 justify-center px-2" : "pr-3 pl-2",
                    item.selected
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent"
                  )}
                >
                  <item.icon className="size-5 shrink-0" />
                  {!collapsed && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
                </a>
              </Tooltip>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  )
}

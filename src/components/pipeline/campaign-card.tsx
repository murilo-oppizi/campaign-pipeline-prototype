import {
  IconCalendar,
  IconCashBanknote,
  IconClipboardCheck,
  IconDots,
  IconExclamationCircle,
  IconEye,
  IconLink,
  IconMail,
  IconStack2,
  IconUsers,
} from "@tabler/icons-react"

import { useState } from "react"

import requesterAvatar from "@/assets/requester-avatar.png"
import { StatusBadge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu"
import { formatMoney, formatNumber, type Campaign } from "@/lib/data"
import { cn } from "@/lib/utils"

export type CardAction = "view" | "review" | "reason"

export function actionFor(campaign: Campaign): CardAction {
  if (campaign.rejection) return "reason"
  if (campaign.stage === "admin-approval") return "review"
  return "view"
}

function Meta({ icon: Icon, children }: { icon: typeof IconMail; children: React.ReactNode }) {
  return (
    <span className="flex h-5 min-w-0 items-center gap-1.5">
      <Icon className="text-muted-foreground size-3.5 shrink-0" />
      <span className="truncate text-sm font-medium">{children}</span>
    </span>
  )
}

/** One full breath of the border, out and back: twice the 2s of the animation in index.css. */
const BREATH_MS = 4000

/**
 * The breathing border behind a card that is waiting for the admin.
 *
 * Every ring on the page breathes in step, however many there are and whenever each one
 * appeared, so several waiting cards rise and fall together instead of flickering against each
 * other. Each ring starts its animation part-way through, at the point a ring that had been
 * running since the page opened would have reached by now.
 */
function AttentionRing() {
  const [delay] = useState(() => -(performance.now() % BREATH_MS))
  return (
    <span
      aria-hidden="true"
      className="attention-ring"
      style={{ animationDelay: `${delay}ms` }}
    />
  )
}

/** Card (Tray, Sm) for one campaign in a pipeline column. */
export function CampaignCard({
  campaign,
  arrived,
  pulse = false,
  onAction,
  onCopyLink,
}: {
  campaign: Campaign
  arrived: boolean
  /** Breathes a gradient border around the card: it is waiting for the admin. */
  pulse?: boolean
  onAction: (action: CardAction, campaign: Campaign) => void
  onCopyLink: (campaign: Campaign) => void
}) {
  const action = actionFor(campaign)

  return (
    // The wrapper gives the breathing border a layer to sit on, behind the card.
    <div className="relative isolate">
      {/* One animation at a time: a card that is still arriving does not breathe yet. */}
      {pulse && !arrived && <AttentionRing />}
      <article
        data-campaign={campaign.id}
        className={cn(
          "bg-card flex flex-col gap-3 overflow-hidden rounded-xl border pt-[15px]",
          arrived && "card-arrive"
        )}
      >
        <header className="flex flex-col gap-1 px-[15px]">
          <div className="flex items-start gap-2">
            <h4 className="min-w-0 flex-1 truncate text-base font-semibold">{campaign.name}</h4>
            <Menu>
              <MenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-2xs"
                    aria-label={`More actions for ${campaign.name}`}
                    className="data-[popup-open]:bg-accent"
                  />
                }
              >
                <IconDots />
              </MenuTrigger>
              <MenuContent>
                <MenuItem onClick={() => onAction(action, campaign)}>
                  {action === "review" ? <IconClipboardCheck /> : <IconEye />}
                  {action === "review"
                    ? "Review campaign"
                    : action === "reason"
                      ? "See reason for rejection"
                      : "View campaign"}
                </MenuItem>
                <MenuItem onClick={() => onCopyLink(campaign)}>
                  <IconLink />
                  Copy campaign link
                </MenuItem>
              </MenuContent>
            </Menu>
          </div>
          <div className="flex h-6 items-center justify-between gap-1.5">
            <span className="text-muted-foreground flex min-w-0 items-center gap-1.5">
              <IconUsers className="size-3.5 shrink-0" />
              <span className="truncate text-sm">{campaign.team}</span>
            </span>
            <img
              src={requesterAvatar}
              alt={campaign.requester}
              width={24}
              height={24}
              className="size-6 shrink-0 rounded-full object-cover"
            />
          </div>
        </header>

        <div className="flex flex-col gap-2 px-[15px]">
          <div className="bg-border h-px w-full" />
          <div className="flex h-5 items-center gap-1.5">
            <Meta icon={IconMail}>{campaign.channel}</Meta>
            {campaign.rejection && <StatusBadge tone="destructive">Rejected</StatusBadge>}
          </div>
          <div className="flex h-5 items-center gap-3">
            <Meta icon={IconStack2}>{formatNumber(campaign.volume)}</Meta>
            <Meta icon={IconCashBanknote}>{formatMoney(campaign.price)}</Meta>
          </div>
          <div className="flex h-5 items-center gap-1.5">
            <Meta icon={IconCalendar}>{campaign.launchDate}</Meta>
            {campaign.due && (
              <StatusBadge tone={campaign.due.tone} icon>
                {campaign.due.label}
              </StatusBadge>
            )}
          </div>
        </div>

        <footer className="bg-card border-t px-[15px] py-[15px]">
          {action === "review" && (
            <Button size="sm" className="w-full" onClick={() => onAction("review", campaign)}>
              <IconClipboardCheck />
              Review campaign
            </Button>
          )}
          {action === "view" && (
            <Button
              size="sm"
              variant="outline"
              className="w-full"
              onClick={() => onAction("view", campaign)}
            >
              View campaign
            </Button>
          )}
          {action === "reason" && (
            <Button
              size="sm"
              variant="destructive"
              className="w-full"
              onClick={() => onAction("reason", campaign)}
            >
              <IconExclamationCircle />
              See reason for rejection
            </Button>
          )}
        </footer>
      </article>
    </div>
  )
}

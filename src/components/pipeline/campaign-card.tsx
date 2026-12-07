import {
  IconCalendar,
  IconCashBanknote,
  IconClipboardCheck,
  IconDots,
  IconEdit,
  IconExclamationCircle,
  IconEye,
  IconMail,
  IconStack2,
  IconTrash,
  IconUsers,
} from "@tabler/icons-react"

import { useState } from "react"

import requesterAvatar from "@/assets/requester-avatar.png"
import { StatusBadge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Tooltip } from "@/components/ui/tooltip"
import { formatMoney, formatNumber, STAGES, type Campaign } from "@/lib/data"
import { cn } from "@/lib/utils"

export type CardAction = "view" | "review" | "reason"

/**
 * A test: no "Review campaign" button on the cards waiting for approval. The card itself opens
 * the review, and its breathing border says it is waiting. Set to true to bring the button back.
 */
const REVIEW_BUTTON = false

export function actionFor(campaign: Campaign): CardAction {
  if (campaign.rejection) return "reason"
  if (campaign.stage === "admin-approval") return "review"
  return "view"
}

/**
 * An icon and a value. The icon is the only label on screen, so the label is also spelled out
 * in hidden text for screen readers.
 *
 * On a card, only the two things with no text at all have a tooltip: the requester's avatar
 * and the three-dots button. The rows and the badges had one at first, and it was too many.
 */
function Meta({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof IconMail
  label: string
  children: React.ReactNode
}) {
  return (
    <span className="flex h-5 min-w-0 items-center gap-1.5">
      <Icon className="text-muted-foreground size-3.5 shrink-0" />
      <span className="sr-only">{label}:</span>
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
  onEdit,
  onDelete,
}: {
  campaign: Campaign
  arrived: boolean
  /** Breathes a border in the primary colour around the card: it is waiting for the admin. */
  pulse?: boolean
  onAction: (action: CardAction, campaign: Campaign) => void
  onEdit: (campaign: Campaign) => void
  onDelete: (campaign: Campaign) => void
}) {
  const action = actionFor(campaign)
  // A campaign can be edited or deleted while it is still being set up (Draft, Ready to
  // submit, Admin approval). Once Oppizi has it, in Logistics, it can only be looked at.
  const inSetup = STAGES.find((stage) => stage.id === campaign.stage)?.lane === "preparation"
  const hasButton = REVIEW_BUTTON && action === "review"

  return (
    // The wrapper gives the breathing border a layer to sit on, behind the card.
    <div className="relative isolate">
      {/* One animation at a time: a card that is still arriving does not breathe yet. */}
      {pulse && !arrived && <AttentionRing />}
      <article
        data-campaign={campaign.id}
        className={cn(
          "bg-card relative flex flex-col gap-2 overflow-hidden rounded-xl border pt-[11px]",
          // The whole card opens the campaign, so it answers the pointer: its hairline turns
          // neutral/muted-foreground. Of the design system's colours tried in light and dark,
          // it is the one that shows clearly on the card in both without reading as selected:
          // interaction/ring is faint on a white card, surface/foreground is as heavy as a
          // selection. (Black at 20% was used first; it is a plain grey, off the slate palette.)
          //
          // A card waiting for approval turns action/primary instead: it sits inside the
          // breathing border, which is that colour, and a slate hairline looked foreign there.
          pulse ? "hover:border-primary" : "hover:border-muted-foreground",
          "transition-[border-color,box-shadow] duration-150",
          // Keyboard focus on the name draws the library's focus ring around the card, as on
          // a focused input: the border turns interaction/ring and a 3px ring at half strength
          // sits outside it. It is on the card itself, because a ring on anything inside the
          // card would be cut off by the card's rounded corners.
          "has-[h4_button:focus-visible]:border-ring has-[h4_button:focus-visible]:shadow-[var(--ds-focus-default)]",
          // Without a footer, the card closes with the same 12px it opens with.
          !hasButton && "pb-[11px]",
          arrived && "card-arrive"
        )}
      >
        {/* 4px between the name row and the team row. Without it the three-dots button and
            the avatar, both 24px and one above the other, touch: it was tried at 0 and the
            button's hover square sat right on the photo. */}
        <header className="flex flex-col gap-1 px-[11px]">
          <div className="flex items-start gap-2">
            <h4 className="min-w-0 flex-1 text-base font-semibold">
              {/* Clicking anywhere on the card opens the campaign. The card cannot itself be a
                  button, because it has buttons inside it, so the name is the button and an
                  invisible layer of it (::after) is stretched over the whole card. The other
                  controls sit above that layer (`relative z-10`). The keyboard reaches the
                  name, and the focus ring is drawn around the card (see the card's classes).

                  A card waiting for approval opens its review; any other card, a rejected one
                  included, opens its details (which show the rejection note). */}
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => onAction(action === "review" ? "review" : "view", campaign)}
                // A button draws its text with slightly different letter spacing than a heading
                // does; inheriting the heading's keeps the name exactly as wide as it was.
                className="block w-full cursor-pointer text-left outline-none [text-rendering:inherit] after:absolute after:inset-0 after:rounded-xl"
              >
                <span className="block truncate">{campaign.name}</span>
              </button>
            </h4>
            <Menu>
              {/* One button, two jobs: it opens the menu, and names itself on hover. */}
              <Tooltip content="More actions">
                <MenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-2xs"
                      aria-label={`More actions for ${campaign.name}`}
                      className="data-[popup-open]:bg-accent relative z-10"
                    />
                  }
                >
                  <IconDots />
                </MenuTrigger>
              </Tooltip>
              <MenuContent>
                <MenuItem
                  onClick={() => onAction(action === "review" ? "review" : "view", campaign)}
                >
                  {action === "review" ? <IconClipboardCheck /> : <IconEye />}
                  {action === "review" ? "Review campaign" : "View campaign"}
                </MenuItem>
                {action === "reason" && (
                  <MenuItem onClick={() => onAction("reason", campaign)}>
                    <IconExclamationCircle />
                    See reason for rejection
                  </MenuItem>
                )}
                {inSetup && (
                  <MenuItem onClick={() => onEdit(campaign)}>
                    <IconEdit />
                    Edit campaign
                  </MenuItem>
                )}
                {/* Last and behind a separator, as the library asks of a destructive item, so
                    it is not hit on the way to something else. */}
                {inSetup && (
                  <>
                    <MenuSeparator />
                    <MenuItem variant="destructive" onClick={() => onDelete(campaign)}>
                      <IconTrash />
                      Delete campaign
                    </MenuItem>
                  </>
                )}
              </MenuContent>
            </Menu>
          </div>
          <div className="flex h-6 items-center justify-between gap-1.5">
            <span className="text-muted-foreground flex min-w-0 items-center gap-1.5">
              <IconUsers className="size-3.5 shrink-0" />
              <span className="sr-only">Team:</span>
              <span className="truncate text-sm">{campaign.team}</span>
            </span>
            {/* The requester's name is nowhere else on the card. */}
            <Tooltip content={`Requested by ${campaign.requester}`}>
              <img
                src={requesterAvatar}
                alt={`Requested by ${campaign.requester}`}
                width={24}
                height={24}
                className="relative z-10 size-6 shrink-0 rounded-full object-cover"
              />
            </Tooltip>
          </div>
        </header>

        <div className="flex flex-col gap-1.5 px-[11px]">
          <div className="bg-border h-px w-full" />
          <div className="flex h-5 items-center gap-1.5">
            <Meta icon={IconMail} label="Channel">
              {campaign.channel}
            </Meta>
            {campaign.rejection && <StatusBadge tone="destructive">Rejected</StatusBadge>}
          </div>
          <div className="flex h-5 items-center gap-3">
            <Meta icon={IconStack2} label="Volume">
              {formatNumber(campaign.volume)}
            </Meta>
            <Meta icon={IconCashBanknote} label="Price">
              {formatMoney(campaign.price)}
            </Meta>
          </div>
          <div className="flex h-5 items-center gap-1.5">
            <Meta icon={IconCalendar} label="Launch date">
              {campaign.launchDate}
            </Meta>
            {campaign.due && (
              <StatusBadge tone={campaign.due.tone} icon>
                {campaign.due.label}
              </StatusBadge>
            )}
          </div>
        </div>

        {/* No card has a button for now (see REVIEW_BUTTON above). With it, a button on a card
            means the admin has something to do there: only a campaign waiting for approval
            has one, and clicking the card does the same thing.

            Two other buttons were dropped earlier, each 48px of card:
            - "View campaign": clicking the card does that, and the three-dots menu lists it.
            - "See reason for rejection": a rejected campaign asks nothing of the admin, who
              wrote the reason. The note is now in the campaign's details, under Approval
              status, and the three-dots menu still opens it on its own.

            The button is the library's small button made 4px shorter (28px), keeping its 14px
            text. The library's own 28px button has 12px text. */}
        {hasButton && (
          <footer className="bg-card border-t p-[11px]">
            <Button
              size="sm"
              className="relative z-10 h-7 w-full"
              onClick={() => onAction("review", campaign)}
            >
              <IconClipboardCheck />
              Review campaign
            </Button>
          </footer>
        )}
      </article>
    </div>
  )
}

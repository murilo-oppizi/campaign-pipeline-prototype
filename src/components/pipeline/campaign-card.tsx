import {
  IconCalendar,
  IconCashBanknote,
  IconClipboardCheck,
  IconDoor,
  IconDotsVertical,
  IconEdit,
  IconExclamationCircle,
  IconEye,
  IconMail,
  IconMailbox,
  IconPackage,
  IconStack2,
  IconTrash,
  IconUsers,
  IconWalk,
} from "@tabler/icons-react"

import { useLayoutEffect, useRef, useState } from "react"

import requesterAvatar from "@/assets/requester-avatar.png"
import { StatusBadge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Tooltip, tooltipsMutedOnFocus } from "@/components/ui/tooltip"
import {
  channelFacts,
  formatMoney,
  formatNumber,
  moneyParts,
  STAGES,
  whereLabel,
  type Campaign,
} from "@/lib/data"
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

/** The channel's own icon. It and three words are all that a channel changes on a card. */
const CHANNEL_ICONS: Record<string, typeof IconMail> = {
  "Addressed Direct Mail": IconMail,
  "Every Door Direct Mail": IconMailbox,
  "Hand-to-hand": IconWalk,
  "Door-to-door": IconDoor,
  Inserts: IconPackage,
}

/**
 * How many and where, in one line: "18,500 inserts · 2 retailers". The line is on every card
 * in the same place; the channel only changes its two nouns (CHANNEL_FACTS in lib/data.ts).
 * That is how the card fits every channel without a section of its own for each one.
 *
 * A campaign that goes to one place names it ("9,735 flyers · Austin"). One that goes to
 * several counts them. The card does not list them: clicking the card opens the campaign, and
 * its Targeting section lists each place with its share of the volume.
 *
 * At first the line was a button with a chevron that opened that list under it, on the card.
 * It was removed: one more control on a card whose whole surface already opens the campaign,
 * and a list that made the card 24px taller for each place.
 */
function Where({ campaign }: { campaign: Campaign }) {
  const facts = channelFacts(campaign.channel)
  return (
    <div className="flex h-5 items-center">
      <Meta icon={IconStack2} label="Volume">
        {`${formatNumber(campaign.volume)} ${facts.unit} · ${whereLabel(campaign)}`}
      </Meta>
    </div>
  )
}

/**
 * Whether a text on one line is too long for it and ends in "…". It is measured to a fraction
 * of a pixel: a name 0.2px too long is cut too, and the whole pixels a browser reports for an
 * element's width miss it.
 */
function useIsCut(value: string) {
  const text = useRef<HTMLSpanElement>(null)
  const [cut, setCut] = useState(false)
  useLayoutEffect(() => {
    let live = true
    const measure = () => {
      const element = text.current
      if (!live || !element) return
      const range = document.createRange()
      range.selectNodeContents(element)
      const room = element.getBoundingClientRect().width
      setCut(range.getBoundingClientRect().width > room + 0.01)
    }
    measure()
    // Again once Inter is in: the first measure may be of the font that stands in for it.
    document.fonts.ready.then(measure)
    return () => {
      live = false
    }
  }, [value])
  return [text, cut] as const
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
  const [dollars, cents] = moneyParts(campaign.price)
  const [name, nameCut] = useIsCut(campaign.name)
  const [nameOpen, setNameOpen] = useState(false)

  return (
    // The wrapper gives the breathing border a layer to sit on, behind the card.
    <div className="relative isolate">
      {/* One animation at a time: a card that is still arriving does not breathe yet. */}
      {pulse && !arrived && <AttentionRing />}
      <article
        data-campaign={campaign.id}
        // The card can hold focus, though Tab never stops on it: focus rests here, showing
        // nothing, when one of the campaign's dialogs is closed with the pointer (see cardOf,
        // and DialogContent). Closed with Escape, focus goes to the name instead.
        tabIndex={-1}
        className={cn(
          // board-card: the library's outline background, see index.css.
          "board-card relative flex flex-col gap-2 overflow-hidden rounded-xl border pt-[11px]",
          "outline-none",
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
          {/* 4px between the name and the three-dots button, not the 8px it had: the cards
              went from 268 to 264 wide, and the smaller gap leaves the name the 212px it had
              before. The longest names of the sample data fit it with 2.5px and 4px to spare;
              with the 8px gap both got an ellipsis at 264. The dots start 7px inside their
              button, so the name still ends 11px or more before them. */}
          <div className="flex items-start gap-1">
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
                // scroll-mt: when the keyboard comes to a card that is behind the lane bars
                // and column titles (they stay at the top of the page while it scrolls, 88px
                // with the fade under them), the page brings the card out 4px below them, clear
                // of its focus ring. The name starts 12px inside the card.
                className="block w-full scroll-mt-26 cursor-pointer text-left outline-none [text-rendering:inherit] after:absolute after:inset-0 after:rounded-xl"
                // The tooltip of a cut name opens for the keyboard too. The focus is on this
                // button, the tooltip on the name inside it, so the button passes it on. Not
                // when a dialog that closed hands the focus back: the ring is enough there.
                onFocus={(event) => {
                  if (!nameCut || tooltipsMutedOnFocus()) return
                  if (event.currentTarget.matches(":focus-visible")) setNameOpen(true)
                }}
                onBlur={() => setNameOpen(false)}
              >
                {/* The name stays on one line, so every card is the same height. One that
                    does not fit ends in "…", and only then does it have a tooltip: the whole
                    name, when the pointer rests on the name or the keyboard is on the card.
                    The tooltip is on the name, not on the card: over the price or the date
                    nothing opens. For that the cut name is lifted above the layer that makes
                    the whole card clickable; a click on it still opens the campaign.

                    The name does not unfold in place under the pointer. Tried: a name of 32
                    characters takes a second line and one of 63 a third, the card grows 24px
                    or 48px, and every card under it in the column jumps down by as much, then
                    back up when the pointer moves on.

                    The tooltip opens above, like "More actions" in the same row, and starts
                    where the name starts. */}
                <Tooltip
                  content={campaign.name}
                  disabled={!nameCut}
                  open={nameOpen}
                  onOpenChange={setNameOpen}
                  align="start"
                >
                  <span ref={name} className={cn("block truncate", nameCut && "relative z-10")}>
                    {campaign.name}
                  </span>
                </Tooltip>
              </button>
            </h4>
            <Menu>
              {/* One button, two jobs: it opens the menu, and names itself on hover.

                  Its three dots stand one above the other. Lying side by side, as Figma
                  draws them, they came 13px after the "…" of a name that is cut, on the same
                  line and at nearly the same spacing (4.1px here, 4.3px in the name), and the
                  two read as one run of dots. Turned, they are a different shape, 17px from
                  the "…", and it is what Oppizi's own campaign list uses for its row menu. An
                  outline or a grey square on the button tells them apart too, but adds a box
                  to every card, 4px from the name and 4px above the requester's photo. */}
              <Tooltip content="More actions">
                <MenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-2xs"
                      aria-label={`More actions for ${campaign.name}`}
                      className="data-[popup-open]:bg-accent relative z-10 scroll-mt-26"
                    />
                  }
                >
                  <IconDotsVertical />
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
          {/* The price is the largest text on the card, above the name's 16px: it is what the
              admin approves. It is the library's text-xl semibold as it is: Inter, 20px on a
              28px line, no letter spacing. Its own row makes the card 34px taller than when
              the price shared a row with the volume (163px to 197px). Beside the team it cost
              no height, but cut team names of more than about 17 characters.

              Tabular figures were tried, so that prices would line up from card to card.
              They give a 1 the width of a 0: "$10,219.01" grew from 96px to 108px, with gaps
              around each 1 that read as loose letter spacing. The prices are left-aligned, so
              there was little to line up anyway.

              It is a row like the ones under it: the same icon in the same place, so the
              figure starts where their text starts. Without the icon it was the one bare line
              on the card, 20px to the left of everything below it. The cents are in the rows'
              own text size and muted, so the dollars are read first; the kanban cards of
              other shadcn libraries go further and drop them ("$184K"), which an amount to
              approve cannot. Whole dollars were tried here ("$11,826" for $11,825.52) and the
              cents came back. Screen readers get the price as one figure. */}
          <p className="flex h-7 min-w-0 items-center gap-1.5">
            <IconCashBanknote className="text-muted-foreground size-3.5 shrink-0" />
            <span className="sr-only">Price: {formatMoney(campaign.price)}</span>
            <span
              aria-hidden="true"
              className="truncate text-xl leading-7 font-semibold"
            >
              {dollars}
              <span className="text-muted-foreground text-sm font-medium">{cents}</span>
            </span>
          </p>
          <div className="flex h-5 items-center gap-1.5">
            <Meta icon={CHANNEL_ICONS[campaign.channel] ?? IconMail} label="Channel">
              {campaign.channel}
            </Meta>
            {campaign.rejection && <StatusBadge tone="destructive">Rejected</StatusBadge>}
          </div>
          <Where campaign={campaign} />
          <div className="flex h-5 items-center gap-1.5">
            <Meta icon={IconCalendar} label={channelFacts(campaign.channel).dateLabel}>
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
          <footer className="border-t p-[11px]">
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

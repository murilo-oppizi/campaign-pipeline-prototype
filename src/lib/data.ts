/**
 * Everything the prototype shows. The campaigns, teams, volumes, prices, dates and badges are the
 * ones in the Figma frames; nothing here talks to a backend.
 *
 * Figma draws the same card for every channel. What a card words differently for each channel
 * (CHANNEL_FACTS), where each campaign goes (`places`), the date ranges of Hand-to-hand and the
 * one Inserts campaign are placeholders added here, to try a card that fits every channel.
 *
 * The stages are simpler than in Figma. There, the first lane is "Preparation" with five stages:
 * Targeting, Design, Tracking, Submit and Admin approval. Here it is "Campaign Setup" with three:
 * Draft (the first three merged), Ready to submit (Submit renamed) and Admin approval.
 */

export type LaneId = "preparation" | "logistics"

export type StageId =
  | "draft"
  | "submit"
  | "admin-approval"
  | "in-review"
  | "code-review"
  | "digital-proof"
  | "printing"
  | "active"

/**
 * `description` is the tooltip on the stage's column title: what the stage is, said to the
 * organization admin who uses this page. Not in Figma. The Logistics ones are Oppizi's own
 * definitions of its pipeline stages (the "Countries - Pipeline" guide and the "Country
 * Campaign Pipeline" PRD in Confluence, both written for Oppizi ops), reworded for the admin.
 * Each stays under the 140 characters the library allows a tooltip, with the stage's name and
 * a colon in front of it, which is how the tooltip shows it ("Draft: The team is still…"; see
 * `term` in ui/tooltip.tsx). So a description is one or two whole sentences that read after
 * "Name:", and has no colon of its own.
 */
export type Stage = { id: StageId; label: string; lane: LaneId; description: string }

export const STAGES: Stage[] = [
  {
    id: "draft",
    label: "Draft",
    lane: "preparation",
    description:
      "The team is still building the campaign. Rejected campaigns come back here with your reason.",
  },
  {
    id: "submit",
    label: "Ready to submit",
    lane: "preparation",
    description: "The campaign is complete, but the team has not sent it for your approval yet.",
  },
  {
    id: "admin-approval",
    label: "Admin approval",
    lane: "preparation",
    description:
      "Waiting for you. Approve a campaign to send it to Oppizi, or reject it with a reason.",
  },
  {
    id: "in-review",
    label: "In review",
    lane: "logistics",
    description:
      "Oppizi checks that the campaign can be delivered as planned, then approves or declines it.",
  },
  {
    id: "code-review",
    label: "Code review",
    lane: "logistics",
    description:
      "Oppizi checks the QR code link and promo codes that will be printed, so results can be tracked.",
  },
  {
    id: "digital-proof",
    label: "Digital proof",
    lane: "logistics",
    description:
      "The printer prepares a proof of the final artwork. It has to be confirmed before printing starts.",
  },
  {
    id: "printing",
    label: "Printing",
    lane: "logistics",
    description: "The proof is confirmed and the campaign is being printed.",
  },
  {
    id: "active",
    label: "Active",
    lane: "logistics",
    description: "The campaign is live. Its mail pieces or flyers are being delivered.",
  },
]

export const ALL_STAGE_IDS = STAGES.map((stage) => stage.id)

// Figma follows each title with who the lane is with ("with your teams", "with Oppizi").
// Those were removed from the bars: the titles stand on their own, and `description`, the
// tooltip on the title, says whose side of the pipeline the lane is.
export const LANES: { id: LaneId; title: string; description: string }[] = [
  {
    id: "preparation",
    title: "Campaign Setup",
    description: "Your side of the pipeline. Your teams build the campaign, then you approve it.",
  },
  {
    id: "logistics",
    title: "Logistics",
    description:
      "Oppizi's side. Once you approve, Oppizi reviews, proofs, prints and delivers the campaign.",
  },
]

export type Tone = "warning" | "destructive" | "success"

export type Audience = { name: string; source: string; recipients: number }

/**
 * One of the places a campaign goes to, and how much of its volume goes there. What a place is
 * depends on the channel: an audience, a ZIP code with its postal routes, a city or a retailer.
 */
export type Place = { name: string; quantity: number; routes?: number }

export type Campaign = {
  id: string
  name: string
  team: string
  requester: string
  channel: string
  volume: number
  /** Where the volume goes. The card names a single place and counts several. */
  places: Place[]
  /** Price on the pipeline card. */
  price: number
  /** Price in the details dialog, when the Figma frame shows a different figure. */
  detailPrice?: number
  /** One date, or a range for Hand-to-hand ("Jan 8 – 16, 2027"): see `dateLabel` below. */
  launchDate: string
  stage: StageId
  due?: { label: string; tone: Tone }
  country: string
  notes: string
  /** The mailing lists of an Addressed Direct Mail campaign. Empty for the other channels. */
  audiences: Audience[]
  qrLink: string
  promoCode: string
  /** Set when an admin sends the campaign back: the note, who wrote it and when (epoch ms). */
  rejection?: { reason: string; by: string; at: number }
}

/**
 * The admin using the prototype, shown as the author of a rejection note. Figma only draws
 * this person's avatar (top right of the header); the name was given by the designer.
 */
export const CURRENT_USER = { name: "Murilo Goncalves", role: "Admin" }

export const CHANNELS = [
  "Addressed Direct Mail",
  "Every Door Direct Mail",
  "Door-to-door",
  "Hand-to-hand",
  "Inserts",
]

/**
 * What a card words differently from one channel to another. Every card shows the same facts in
 * the same places (name, team, price, channel, how many and where, when), so the board reads as
 * one pattern; only these words and the channel's icon change.
 *
 * - `unit`: what the volume counts ("28,156 mailers").
 * - `place`: where it goes, one and several. A single place is shown by its name ("Austin"),
 *   several by their number ("2 cities"). A city is what Oppizi also calls a market.
 * - `dateLabel`: Hand-to-hand is handed out over several days, so it has a range of dates and
 *   no single launch date.
 *
 * The facts are from Oppizi's product code and specs. The words are a first pass. Two things are
 * placeholders for what the product cannot do yet: an organization building an Inserts
 * campaign, and a Hand-to-hand campaign in more than one city.
 */
export type ChannelFacts = {
  unit: string
  place: [one: string, several: string]
  dateLabel: string
}

export const CHANNEL_FACTS: Record<string, ChannelFacts> = {
  "Addressed Direct Mail": {
    unit: "mailers",
    place: ["audience", "audiences"],
    dateLabel: "Launch date",
  },
  "Every Door Direct Mail": {
    unit: "mailers",
    place: ["route", "routes"],
    dateLabel: "Launch date",
  },
  "Door-to-door": { unit: "flyers", place: ["city", "cities"], dateLabel: "Launch date" },
  "Hand-to-hand": { unit: "flyers", place: ["city", "cities"], dateLabel: "Distribution dates" },
  Inserts: { unit: "inserts", place: ["retailer", "retailers"], dateLabel: "Start date" },
}

export const channelFacts = (channel: string) =>
  CHANNEL_FACTS[channel] ?? CHANNEL_FACTS["Addressed Direct Mail"]

export const REQUESTERS = ["Ryan Lewis", "Maya Chen", "Daniel Ortiz", "Priya Patel"]

export const BLACK_FRIDAY_ID = "black-friday-blitz"

/** Splits an Addressed Direct Mail volume into three audiences, for the details dialog. */
function audiencesFor(volume: number): Audience[] {
  const first = Math.round((volume * 0.42) / 10) * 10
  const second = Math.round((volume * 0.33) / 10) * 10
  return [
    { name: "Audience 1", source: "CSV file", recipients: first },
    { name: "Audience 2", source: "Shopify audience", recipients: second },
    { name: "Audience 3", source: "KML file", recipients: volume - first - second },
  ]
}

const asPlaces = (audiences: Audience[]): Place[] =>
  audiences.map(({ name, recipients }) => ({ name, quantity: recipients }))

/**
 * Splits an Every Door Direct Mail volume over three ZIP codes, at about 650 mailers for each
 * postal route.
 */
function routesFor(volume: number): Place[] {
  const routes = Math.round(volume / 650)
  const first = Math.round((volume * 0.42) / 10) * 10
  const second = Math.round((volume * 0.33) / 10) * 10
  const firstRoutes = Math.round(routes * 0.42)
  const secondRoutes = Math.round(routes * 0.33)
  return [
    { name: "ZIP 78704", quantity: first, routes: firstRoutes },
    { name: "ZIP 78745", quantity: second, routes: secondRoutes },
    {
      name: "ZIP 78748",
      quantity: volume - first - second,
      routes: routes - firstRoutes - secondRoutes,
    },
  ]
}

/**
 * Where the flyering and Inserts campaigns go, by campaign name. All invented, the retailers
 * included. Game Day Pizza Deals is the one campaign in two cities.
 */
const PLACES: Record<string, Place[]> = {
  "Winter Tune-Up Special": [{ name: "Austin", quantity: 9735 }],
  "Game Day Pizza Deals": [
    { name: "New York", quantity: 14625 },
    { name: "Chicago", quantity: 8250 },
  ],
  "Holiday Gift Cards": [
    { name: "Homecrate", quantity: 12500 },
    { name: "Petal & Post", quantity: 6000 },
  ],
  "Flu Shot Reminder": [{ name: "Chicago", quantity: 26700 }],
  "Holiday Pie Preorders": [{ name: "Portland", quantity: 8900 }],
  "Thanksgiving Specials": [{ name: "New York", quantity: 21400 }],
}

type Seed = [
  name: string,
  team: string,
  channel: string,
  volume: number,
  price: number,
  launchDate: string,
  stage: StageId,
  due?: [label: string, tone: Tone],
]

const SEEDS: Seed[] = [
  // Two names are long on purpose, to show what a card does with a name that does not fit its
  // one line. The first is 32 characters, the longest the campaign builder accepts today. The
  // second is 63: a name can reach the pipeline another way, and the database keeps up to 255.
  ["New Year Smile Checkup Reminders", "Bayside Dental", "Addressed Direct Mail", 12480, 5241.6, "Jan 11, 2027", "draft"],
  ["Winter Tune-Up Special", "Riverside Auto Care", "Door-to-door", 9735, 4088.7, "Jan 18, 2027", "draft"],
  ["Valentine’s Sweet Box", "Maple Street Bakery", "Addressed Direct Mail", 6420, 2696.4, "Feb 1, 2027", "draft"],
  ["January Membership Drive", "Northside Fitness", "Every Door Direct Mail", 28156, 11825.52, "Jan 4, 2027", "draft"],
  ["Puppy Wellness Month", "Lakeview Vet", "Addressed Direct Mail", 8300, 3486, "Jan 25, 2027", "draft"],
  ["Game Day Pizza Deals", "Harbor Pizza Co.", "Hand-to-hand", 22875, 9607.5, "Jan 8 – 16, 2027", "draft"],
  ["New Year Yoga Intro", "Cedar Park Yoga", "Addressed Direct Mail", 7150, 3003, "Jan 2, 2027", "draft"],
  [
    "Winter Injury Prevention for Runners, Skiers and Weekend Hikers",
    "Summit Physio",
    "Addressed Direct Mail",
    11900,
    4998,
    "Dec 15, 2026",
    "submit",
    ["14d left", "warning"],
  ],
  ["Holiday Boarding Reminder", "Riverbend Vet", "Every Door Direct Mail", 9240, 3880.8, "Dec 11, 2026", "submit", ["10d left", "warning"]],
  // Not in Figma: a second campaign waiting for the admin, so the plural label, the "first card
  // only" rule of the breathing border and approving one of two can all be tried.
  ["Spring Open House", "Oakwood Realty", "Every Door Direct Mail", 15200, 6384, "Dec 18, 2026", "admin-approval", ["17d left", "warning"]],
  // In Figma this one is Every Door Direct Mail, 18,400 for $7,728. Inserts go out in packs of
  // 500 for each retailer, so the volume is rounded and the price follows.
  ["Holiday Gift Cards", "Harbor Fitness", "Inserts", 18500, 7770, "Dec 10, 2026", "in-review", ["9d left", "warning"]],
  ["New Listings: Oakwood", "Oakwood Realty", "Addressed Direct Mail", 14050, 5901, "Dec 9, 2026", "in-review", ["8d left", "warning"]],
  ["Flu Shot Reminder", "Greenleaf Clinics", "Hand-to-hand", 26700, 11214, "Dec 8 – 14, 2026", "in-review", ["7d left", "destructive"]],
  ["Catering for the Holidays", "Harbor Pizza Co.", "Addressed Direct Mail", 10800, 4536, "Dec 7, 2026", "code-review", ["6d left", "destructive"]],
  ["Winter Class Pass", "Cedar Park Yoga", "Addressed Direct Mail", 7980, 3351.6, "Dec 7, 2026", "code-review", ["6d left", "destructive"]],
  ["Holiday Hours Notice", "Lakeview Vet", "Addressed Direct Mail", 13500, 5670, "Dec 5, 2026", "digital-proof", ["4d left", "destructive"]],
  ["Teeth Whitening Offer", "Bayside Dental", "Every Door Direct Mail", 19600, 8232, "Dec 4, 2026", "digital-proof", ["3d left", "destructive"]],
  ["Winter Tire Check", "Riverside Auto Care", "Addressed Direct Mail", 16250, 6825, "Dec 3, 2026", "printing", ["2d left", "destructive"]],
  ["Holiday Pie Preorders", "Maple Street Bakery", "Door-to-door", 8900, 3738, "Dec 2, 2026", "printing", ["1d left", "destructive"]],
  ["Thanksgiving Specials", "Harbor Pizza Co.", "Hand-to-hand", 21400, 8988, "Nov 19 – 28, 2026", "active", ["Live", "success"]],
  ["Fall Checkup Reminder", "Greenleaf Clinics", "Addressed Direct Mail", 24300, 10206, "Nov 16, 2026", "active", ["Live", "success"]],
]

function slug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

const BLACK_FRIDAY_AUDIENCES: Audience[] = [
  { name: "Los Angeles Audience 1", source: "CSV file", recipients: 10000 },
  { name: "Los Angeles Audience 2", source: "Shopify audience", recipients: 9834 },
  { name: "Los Angeles Audience 3", source: "KML file", recipients: 8322 },
]

const BLACK_FRIDAY: Campaign = {
  id: BLACK_FRIDAY_ID,
  name: "Black Friday Blitz",
  team: "Grove",
  requester: "Ryan Lewis",
  channel: "Addressed Direct Mail",
  volume: 28156,
  places: asPlaces(BLACK_FRIDAY_AUDIENCES),
  price: 10219.01,
  detailPrice: 21340,
  launchDate: "Apr 9, 2026",
  stage: "admin-approval",
  due: { label: "12d left", tone: "destructive" },
  country: "United States",
  notes:
    "That's the campaign we discussed last month. If you need any tweaks, just give me a shout and I'll handle it!",
  audiences: BLACK_FRIDAY_AUDIENCES,
  qrLink: "https://marketing.link/...",
  promoCode: "PROMO10",
}

/**
 * The board as it is in the first Figma frame, with Black Friday Blitz waiting for the admin,
 * plus one more campaign waiting behind it that Figma does not have.
 */
export function initialCampaigns(): Campaign[] {
  const seeded = SEEDS.map(
    ([name, team, channel, volume, price, launchDate, stage, due], index): Campaign => {
      const audiences = channel === "Addressed Direct Mail" ? audiencesFor(volume) : []
      return {
        id: slug(name),
        name,
        team,
        requester: REQUESTERS[(index + 1) % REQUESTERS.length],
        channel,
        volume,
        places:
          PLACES[name] ??
          (channel === "Every Door Direct Mail" ? routesFor(volume) : asPlaces(audiences)),
        price,
        launchDate,
        stage,
        due: due ? { label: due[0], tone: due[1] } : undefined,
        country: "United States",
        notes: "No additional notes.",
        audiences,
        qrLink: "https://marketing.link/...",
        promoCode: `PROMO${10 + ((index * 5) % 40)}`,
      }
    }
  )

  // Black Friday Blitz is the first card in Admin approval, the last Campaign Setup stage.
  const firstWaiting = seeded.findIndex((campaign) => campaign.stage === "admin-approval")
  seeded.splice(firstWaiting, 0, { ...BLACK_FRIDAY })
  return seeded
}

export const TEAMS = Array.from(new Set(initialCampaigns().map((campaign) => campaign.team))).sort()

const numberFormat = new Intl.NumberFormat("en-US")
const moneyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
})

export const formatNumber = (value: number) => numberFormat.format(value)
export const formatMoney = (value: number) => moneyFormat.format(value)

/** A price in two parts, for a card that shows the cents quieter: ["$10,219", ".01"]. */
export function moneyParts(value: number): [whole: string, cents: string] {
  const parts = moneyFormat.formatToParts(value)
  const text = (list: Intl.NumberFormatPart[]) => list.map((part) => part.value).join("")
  const decimal = parts.findIndex((part) => part.type === "decimal")
  if (decimal === -1) return [text(parts), ""]
  return [text(parts.slice(0, decimal)), text(parts.slice(decimal))]
}

/** A place as a list names it. A ZIP code is followed by its postal routes. */
export function placeName(place: Place) {
  if (place.routes === undefined) return place.name
  const noun = place.routes === 1 ? "route" : "routes"
  return `${place.name} · ${formatNumber(place.routes)} ${noun}`
}

/**
 * Where a campaign goes, in a word or two: "Austin", "2 cities", "3 audiences", "23 routes".
 * A single place is named and several are counted. Postal routes are always counted, because
 * a route has no name.
 */
export function whereLabel(campaign: Campaign) {
  const [one, several] = channelFacts(campaign.channel).place
  const routes = campaign.places.reduce((sum, place) => sum + (place.routes ?? 0), 0)
  if (routes > 0) return `${formatNumber(routes)} ${routes === 1 ? one : several}`
  if (campaign.places.length === 1) return campaign.places[0].name
  return `${formatNumber(campaign.places.length)} ${several}`
}

/**
 * The label of the shortcut to Admin approval: "1 campaign to approve", "3 campaigns to
 * approve", or "Nothing to approve". It uses the words of the column it leads to, whose empty
 * state also reads "Nothing to approve".
 */
export function waitingLabel(count: number) {
  if (count === 0) return "Nothing to approve"
  const noun = count === 1 ? "campaign" : "campaigns"
  return `${formatNumber(count)} ${noun} to approve`
}

export const DEFAULT_REJECTION_REASON =
  "I feel like we should reach a wider audience. What do you think? Let's aim for over 50k!"

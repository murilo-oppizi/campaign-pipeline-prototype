/**
 * Everything the prototype shows. The campaigns, teams, volumes, prices, dates and badges are the
 * ones in the Figma frames; nothing here talks to a backend.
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
 * Each stays under the 140 characters the library allows a tooltip.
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
    description: "The campaign is live: its mail pieces or flyers are being delivered.",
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
    description: "Your side of the pipeline: your teams build the campaign, then you approve it.",
  },
  {
    id: "logistics",
    title: "Logistics",
    description:
      "Oppizi's side: once you approve, Oppizi reviews, proofs, prints and delivers the campaign.",
  },
]

export type Tone = "warning" | "destructive" | "success"

export type Audience = { name: string; source: string; recipients: number }

export type Campaign = {
  id: string
  name: string
  team: string
  requester: string
  channel: string
  volume: number
  /** Price on the pipeline card. */
  price: number
  /** Price in the details dialog, when the Figma frame shows a different figure. */
  detailPrice?: number
  launchDate: string
  stage: StageId
  due?: { label: string; tone: Tone }
  country: string
  notes: string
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
]

export const REQUESTERS = ["Ryan Lewis", "Maya Chen", "Daniel Ortiz", "Priya Patel"]

export const BLACK_FRIDAY_ID = "black-friday-blitz"

/** Splits a campaign's volume into three audiences, so every details dialog has a Targeting list. */
function audiencesFor(volume: number): Audience[] {
  const first = Math.round((volume * 0.42) / 10) * 10
  const second = Math.round((volume * 0.33) / 10) * 10
  return [
    { name: "Audience 1", source: "CSV file", recipients: first },
    { name: "Audience 2", source: "Shopify audience", recipients: second },
    { name: "Audience 3", source: "KML file", recipients: volume - first - second },
  ]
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
  ["New Year Smile Checkup", "Bayside Dental", "Addressed Direct Mail", 12480, 5241.6, "Jan 11, 2027", "draft"],
  ["Winter Tune-Up Special", "Riverside Auto Care", "Door-to-door", 9735, 4088.7, "Jan 18, 2027", "draft"],
  ["Valentine’s Sweet Box", "Maple Street Bakery", "Addressed Direct Mail", 6420, 2696.4, "Feb 1, 2027", "draft"],
  ["January Membership Drive", "Northside Fitness", "Every Door Direct Mail", 28156, 11825.52, "Jan 4, 2027", "draft"],
  ["Puppy Wellness Month", "Lakeview Vet", "Addressed Direct Mail", 8300, 3486, "Jan 25, 2027", "draft"],
  ["Game Day Pizza Deals", "Harbor Pizza Co.", "Hand-to-hand", 22875, 9607.5, "Jan 8, 2027", "draft"],
  ["New Year Yoga Intro", "Cedar Park Yoga", "Addressed Direct Mail", 7150, 3003, "Jan 2, 2027", "draft"],
  ["Winter Injury Prevention", "Summit Physio", "Addressed Direct Mail", 11900, 4998, "Dec 15, 2026", "submit", ["14d left", "warning"]],
  ["Holiday Boarding Reminder", "Riverbend Vet", "Every Door Direct Mail", 9240, 3880.8, "Dec 11, 2026", "submit", ["10d left", "warning"]],
  // Not in Figma: a second campaign waiting for the admin, so the plural label, the "first card
  // only" rule of the breathing border and approving one of two can all be tried.
  ["Spring Open House", "Oakwood Realty", "Every Door Direct Mail", 15200, 6384, "Dec 18, 2026", "admin-approval", ["17d left", "warning"]],
  ["Holiday Gift Cards", "Harbor Fitness", "Every Door Direct Mail", 18400, 7728, "Dec 10, 2026", "in-review", ["9d left", "warning"]],
  ["New Listings: Oakwood", "Oakwood Realty", "Addressed Direct Mail", 14050, 5901, "Dec 9, 2026", "in-review", ["8d left", "warning"]],
  ["Flu Shot Reminder", "Greenleaf Clinics", "Hand-to-hand", 26700, 11214, "Dec 8, 2026", "in-review", ["7d left", "destructive"]],
  ["Catering for the Holidays", "Harbor Pizza Co.", "Addressed Direct Mail", 10800, 4536, "Dec 7, 2026", "code-review", ["6d left", "destructive"]],
  ["Winter Class Pass", "Cedar Park Yoga", "Addressed Direct Mail", 7980, 3351.6, "Dec 7, 2026", "code-review", ["6d left", "destructive"]],
  ["Holiday Hours Notice", "Lakeview Vet", "Addressed Direct Mail", 13500, 5670, "Dec 5, 2026", "digital-proof", ["4d left", "destructive"]],
  ["Teeth Whitening Offer", "Bayside Dental", "Every Door Direct Mail", 19600, 8232, "Dec 4, 2026", "digital-proof", ["3d left", "destructive"]],
  ["Winter Tire Check", "Riverside Auto Care", "Addressed Direct Mail", 16250, 6825, "Dec 3, 2026", "printing", ["2d left", "destructive"]],
  ["Holiday Pie Preorders", "Maple Street Bakery", "Door-to-door", 8900, 3738, "Dec 2, 2026", "printing", ["1d left", "destructive"]],
  ["Thanksgiving Specials", "Harbor Pizza Co.", "Hand-to-hand", 21400, 8988, "Nov 19, 2026", "active", ["Live", "success"]],
  ["Fall Checkup Reminder", "Greenleaf Clinics", "Addressed Direct Mail", 24300, 10206, "Nov 16, 2026", "active", ["Live", "success"]],
]

function slug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

const BLACK_FRIDAY: Campaign = {
  id: BLACK_FRIDAY_ID,
  name: "Black Friday Blitz",
  team: "Grove",
  requester: "Ryan Lewis",
  channel: "Addressed Direct Mail",
  volume: 28156,
  price: 10219.01,
  detailPrice: 21340,
  launchDate: "Apr 9, 2026",
  stage: "admin-approval",
  due: { label: "12d left", tone: "destructive" },
  country: "United States",
  notes:
    "That's the campaign we discussed last month. If you need any tweaks, just give me a shout and I'll handle it!",
  audiences: [
    { name: "Los Angeles Audience 1", source: "CSV file", recipients: 10000 },
    { name: "Los Angeles Audience 2", source: "Shopify audience", recipients: 9834 },
    { name: "Los Angeles Audience 3", source: "KML file", recipients: 8322 },
  ],
  qrLink: "https://marketing.link/...",
  promoCode: "PROMO10",
}

/**
 * The board as it is in the first Figma frame, with Black Friday Blitz waiting for the admin,
 * plus one more campaign waiting behind it that Figma does not have.
 */
export function initialCampaigns(): Campaign[] {
  const seeded = SEEDS.map(
    ([name, team, channel, volume, price, launchDate, stage, due], index): Campaign => ({
      id: slug(name),
      name,
      team,
      requester: REQUESTERS[(index + 1) % REQUESTERS.length],
      channel,
      volume,
      price,
      launchDate,
      stage,
      due: due ? { label: due[0], tone: due[1] } : undefined,
      country: "United States",
      notes: "No additional notes.",
      audiences: audiencesFor(volume),
      qrLink: "https://marketing.link/...",
      promoCode: `PROMO${10 + ((index * 5) % 40)}`,
    })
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

# Campaign pipeline prototype

A clickable prototype of the Canopy admin's **Campaigns** page, where campaigns move through a
pipeline and the admin approves or rejects the ones waiting in **Admin approval**.

It is a design prototype, not production code: there is no backend and no data validation. It is
built from the "Campaigns - Approve campaign (client pays)" section of the White-label Figma file,
with the Oppizi design tokens and the Tabler icons the Oppizi Component Library uses.

## Run it

You need Node.js 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open the address the terminal prints (usually http://localhost:5173).

## What to try

- **1 campaign to approve** (top right of the pipeline card) brings the board into
  view and scrolls it to the Admin approval column.
- **Review campaign** on Black Friday Blitz (Admin approval column) opens the campaign details.
- **Approve and submit** plays the "Campaign submitted" dialog. Send a note or close it: the
  campaign is now the last card of In review. Admin approval is left with one campaign; approve
  or reject that one too to see its empty state.
- **Reject** asks for a reason. The campaign goes back to the top of Draft with a Rejected badge,
  and "See reason for rejection" shows the note.
- **Pipeline stages**: click a stage to hide or show its column. "Save view" keeps the selection
  until the page is reloaded.
- **Search, Teams, Channels, Requester** filter the cards; the counts follow.
- **Scroll the board** sideways to see the other stages.
- **Hover a lane or column title** (the ones with a dotted line under them) to read what it
  is. Tab reaches them too. On the cards, hover the avatar to see who requested the campaign.
  Icon-only buttons name themselves on hover.
- **Moon icon** (top right) switches between light and dark mode.
- **Prototype state** (bottom left) jumps straight to a designed state: the full overview, the
  campaign to review, the review dialog, the submitted dialog, and the approved and rejected boards.

## What comes from Figma and what does not

| Part | Status |
| --- | --- |
| Page shell, pipeline, cards, review dialog, "Campaign submitted" dialog | From the client-pays section, to the pixel at 1440 wide |
| Pipeline stages | Simplified, and not in Figma yet. Figma has a "Preparation" lane with Targeting, Design, Tracking, Submit and Admin approval. Here the lane is "Campaign Setup" with Draft (the first three merged into one column), Ready to submit (Submit renamed) and Admin approval |
| Second campaign in Admin approval ("Spring Open House") | Added. Figma has only Black Friday Blitz waiting; a second one makes the plural button label and approving one of two testable |
| Lane headers ("Campaign Setup", "Logistics") | Changed on purpose. Figma follows each title with "with your teams" or "with Oppizi"; those are removed for now. The pipeline frames draw them as white cards 52px tall with the count at the far right, which read as one more card to click. Here each is a tinted bar 36px tall with a 10px radius. Preparation is grey: the neutral subtle fill and darker hairline of the Preparation bar in option N5 of the "Group header colours, neutral alternatives" frame. Logistics is the same bar in the brand's subtle tokens, which is not in Figma. The count follows the label, and the label stays in place while the board scrolls sideways |
| Admin approval column | Changed on purpose. Figma tints the column pink while a campaign waits there, which read as an error because the brand colour is red. Here the column is plain like the others, and every card in it has a brand-gradient border that slowly grows and shrinks instead, all in step |
| "N campaigns to approve" button | Added, top right of the Campaign pipeline card. It is a primary button whose label says how many campaigns are in Admin approval ("1 campaign", "3 campaigns"), scrolls the page down to the board and the board sideways to that column. It switches the stage back on if it was hidden, and clears the filters if they hide every waiting campaign. With nothing waiting it becomes a disabled outline button that reads "Nothing to approve" |
| Tooltips | Added, not in Figma yet. They are the library's Tooltip (dark, 12px text, at most 240px wide, under 140 characters). The lane titles and the column titles have a dotted line under them, the sign that hovering or focusing the word opens an explanation. It is the dotted underline the White-label file uses on the names in [AL01 · Organization · Settings / Activity log — default](https://www.figma.com/design/GhaqbZn3ZwyVpk81ku6IBp/White-label?node-id=2119-116040) (dotted, 3px under the text, the font's own thickness, the text's own colour), where it marks a link. Using it for explanations is a trial: Carbon, PatternFly and Polaris mark a term with an explanation the same way, but one line should not end up meaning both a link and an explanation. The titles had a small info icon before; the requester's avatar on each card and the icon-only buttons (theme, sidebar, collapsed sidebar items, the three dots of a card, the X of dialogs) have a short one. Nothing that already has visible text has a tooltip: the card's icon rows and badges, "Save view" and the approve shortcut had one at first, and it was too many. "Pipeline stages" had an info icon too ("Click a stage to hide or show it."); it was removed because the stage switches should explain themselves visually. The stage explanations are Oppizi's own definitions of its pipeline stages, from ops documents in Confluence, reworded for the organization admin: they still need a review by someone who knows the white-label flow. The explanations open below their word, with the tooltip's left edge on the word's left edge and the arrow under the middle of the word: the placement the first version of these tooltips had. A column's lies over its first card's name and stops just short of that card's menu button, so it stays open while the pointer is on it, as the library asks. A lane's lies over the title of the lane's first column, so the pointer passes through it. The arrow is therefore not in the middle of the tooltip, as it is in the library's four variants. Other placements were measured on all eight columns: centred above or below the word, the tooltip hangs out of the board for the leftmost column and covers a neighbour; to the right, it runs over the next column's title unless it is narrower than the library's 240px. The short tooltips (avatar, icon-only buttons) are centred on their element and let the pointer through: this page stacks its controls too closely for one to stay open on top of its neighbour |
| Edges of the board | Added. A 24px fade into the board's background appears at the left or right edge while there is more to scroll to on that side. Figma has no scrolled state to compare against |
| "Live" badge on Active cards | Changed on purpose. Figma hides the icon but keeps the icon's narrower left padding, which leaves the text off-centre. Here it has a check-circle icon, like the alert icon on the "days left" badges |
| Border of the status badges on cards | Changed on purpose. In Figma every badge keeps the red destructive border, so green "Live" and amber "days left" badges get a red edge. Here each tone uses its own border token |
| Border of "Ask AI Assistant" | Changed on purpose. Figma draws a static gradient border. Here it is the animated AI ring from the Route suggestions button of the EDDM waves prototype: a pink-to-indigo arc that circles the button, with a soft halo |
| Audience rows in the details dialog | Changed on purpose, visible in dark mode only. Figma uses the library Item (Outline), filled with surface/card, which in dark mode is darker than the dialog. Here the rows use the outline-background token, the same fill as outline buttons |
| Admin avatar (header and rejection note) | A photo supplied by the designer, in place of the avatar in the Figma frames |
| Reject dialog, "Campaign rejected" toast, rejected card | From the "Campaigns - Reject campaign" section of the same file |
| "Campaign submitted" animation | The same timeline as the code layer in the Figma file |
| Artwork tab, "Reason for rejection" dialog, card menu, "Note sent" toast | Not designed yet; built in the same visual language so the prototype has no dead ends. The reason dialog shows who rejected and how long ago; the admin is "Murilo Goncalves", with the avatar from the header |
| Details dialog for campaigns outside Admin approval | The Black Friday Blitz layout with placeholder audiences, read-only |
| Dark mode | Comes from the tokens; there is no dark frame in Figma to compare against |

## Where things are

- `src/App.tsx`: the page, the filters and the flow between dialogs.
- `src/components/pipeline/`: the board, its lanes and columns, and the campaign card.
- `src/components/dialogs/`: review, submitted and reject dialogs.
- `src/components/ui/`: buttons, badges, select, menu, dialog, toast and tooltip, styled from the
  library.
- `src/lib/data.ts`: every campaign on the board, and the text of the stage and lane tooltips.
- `src/oppizi-tokens.css`: the Oppizi design tokens, copied unchanged from the component library.

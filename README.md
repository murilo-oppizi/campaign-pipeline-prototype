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
- `src/components/ui/`: buttons, badges, select, menu, dialog and toast, styled from the library.
- `src/lib/data.ts`: every campaign on the board.
- `src/oppizi-tokens.css`: the Oppizi design tokens, copied unchanged from the component library.

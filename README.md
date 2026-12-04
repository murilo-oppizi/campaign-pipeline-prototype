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

- **Review campaign** on Black Friday Blitz (Admin approval column) opens the campaign details.
- **Approve and submit** plays the "Campaign submitted" dialog. Send a note or close it: the
  campaign is now the last card of In review, and Admin approval shows its empty state.
- **Reject** asks for a reason. The campaign goes back to the top of Submit with a Rejected badge,
  and "See reason for rejection" shows the note.
- **Pipeline stages**: click a stage to hide or show its column. "Save view" keeps the selection
  until the page is reloaded.
- **Search, Teams, Channels, Requester** filter the cards; the counts follow.
- **Drag the board** sideways (or scroll it) to see the other stages.
- **Moon icon** (top right) switches between light and dark mode.
- **Prototype state** (bottom left) jumps straight to a designed state: the full overview, the
  campaign to review, the review dialog, the submitted dialog, and the approved and rejected boards.

## What comes from Figma and what does not

| Part | Status |
| --- | --- |
| Page shell, pipeline, cards, review dialog, "Campaign submitted" dialog | From the client-pays section, to the pixel at 1440 wide |
| Reject dialog, "Campaign rejected" toast, rejected card | From the "Campaigns - Reject campaign" section of the same file |
| "Campaign submitted" animation | The same timeline as the code layer in the Figma file |
| Artwork tab, "Reason for rejection" dialog, card menu, "Note sent" toast | Not designed yet; built in the same visual language so the prototype has no dead ends |
| Details dialog for campaigns outside Admin approval | The Black Friday Blitz layout with placeholder audiences, read-only |
| Dark mode | Comes from the tokens; there is no dark frame in Figma to compare against |

## Where things are

- `src/App.tsx`: the page, the filters and the flow between dialogs.
- `src/components/pipeline/`: the board, its lanes and columns, and the campaign card.
- `src/components/dialogs/`: review, submitted and reject dialogs.
- `src/components/ui/`: buttons, badges, select, menu, dialog and toast, styled from the library.
- `src/lib/data.ts`: every campaign on the board.
- `src/oppizi-tokens.css`: the Oppizi design tokens, copied unchanged from the component library.

/**
 * The card of a campaign on the board, as the place where focus rests when one of the
 * campaign's dialogs closes for someone working with the pointer (see DialogContent).
 *
 * A card can hold focus without showing it: the ring round a card is drawn for its name, the
 * button inside it. So a dialog closed with the pointer leaves focus on the card, where
 * nothing shows and the next Tab goes to the name, and one closed with Escape leaves it on the
 * name, where the ring marks the card.
 */
export function cardOf(campaignId: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`article[data-campaign="${CSS.escape(campaignId)}"]`)
}

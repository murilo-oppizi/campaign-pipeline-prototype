import { useEffect, useState } from "react"

import { cardOf } from "@/components/pipeline/card-rest"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

/**
 * "Campaign submitted" illustration: the check, with no confetti. A red disc with a white
 * check over two halos, and one ripple. The motion is in index.css.
 */
function SubmittedCheck() {
  return (
    <svg className="sent-stage" viewBox="0 0 320 176" fill="none" aria-hidden="true">
      <defs>
        <filter id="sent-disc-shadow" x="-60%" y="-60%" width="220%" height="220%">
          <feDropShadow dx="0" dy="10" stdDeviation="7" />
        </filter>
      </defs>
      <circle className="halo outer" cx="160" cy="88" r="78" />
      <circle className="halo inner" cx="160" cy="88" r="56" />
      {/* Invisible at rest: it shows once, as the check lands. */}
      <circle className="ripple" cx="160" cy="88" r="78" />
      <g className="hero">
        <circle className="disc" cx="160" cy="88" r="36" filter="url(#sent-disc-shadow)" />
        <path className="check" pathLength={1} d="M147 89.5L155.5 98L173.5 80" />
      </g>
    </svg>
  )
}

/** Shown right after the admin approves: the campaign is now with the Oppizi production team. */
export function SubmittedDialog({
  campaignId,
  open,
  onOpenChange,
  onSendNote,
}: {
  /** The campaign that was approved: its card is where focus rests once this closes. */
  campaignId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSendNote: (note: string) => void
}) {
  const [note, setNote] = useState("")

  useEffect(() => {
    if (open) setNote("")
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[480px] px-[23px] pt-10 pb-[23px]"
        initialFocus={false}
        restFocus={() => (campaignId ? cardOf(campaignId) : null)}
      >
        <div className="flex flex-col items-center gap-4 pt-2 pb-1">
          <SubmittedCheck />
          <div className="flex flex-col items-center gap-1.5 self-stretch text-center">
            <DialogTitle
              className="sent-rise text-lg leading-7 font-medium"
              style={{ "--rise-delay": "0.7s" } as React.CSSProperties}
            >
              Campaign submitted
            </DialogTitle>
            <DialogDescription
              className="sent-rise text-muted-foreground text-sm"
              style={{ "--rise-delay": "0.8s" } as React.CSSProperties}
            >
              Our production team checks every campaign before it goes live.
            </DialogDescription>
          </div>
        </div>

        <div
          className="sent-rise flex flex-col gap-2"
          style={{ "--rise-delay": "0.9s" } as React.CSSProperties}
        >
          <label htmlFor="oppizi-note" className="text-sm font-medium">
            Notes for the Oppizi team (optional)
          </label>
          <Textarea
            id="oppizi-note"
            className="h-20"
            placeholder="Anything they should know?"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </div>

        <div
          className="sent-rise flex justify-end gap-2"
          style={{ "--rise-delay": "1s" } as React.CSSProperties}
        >
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close without sending note
          </Button>
          <Button onClick={() => onSendNote(note)}>Send note</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

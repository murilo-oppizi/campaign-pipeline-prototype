import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

type Piece = {
  kind: "dot" | "bar" | "mail"
  x: number
  y: number
  r?: number
  color: string
  size?: number
  delay: number
  fx?: number
}

const AMBER = "#f59e0b"
const MINT = "#34d399"
const VIOLET = "#a78bfa"
const SKY = "#38bdf8"
const PRIMARY = "var(--ds-action-primary)"

/** Where each confetti piece lands, measured from the centre of the 320 x 176 stage. */
const PIECES: Piece[] = [
  { kind: "dot", x: -112, y: -44, color: AMBER, size: 10, delay: 0 },
  { kind: "bar", x: -134, y: -10, r: -22, color: MINT, delay: 0.05 },
  { kind: "dot", x: -96, y: 34, color: VIOLET, size: 8, delay: 0.1, fx: -2 },
  { kind: "mail", x: -78, y: -66, r: -14, color: PRIMARY, delay: 0.04 },
  { kind: "dot", x: -34, y: -82, color: SKY, size: 8, delay: 0.12 },
  { kind: "bar", x: 30, y: -84, r: 18, color: AMBER, delay: 0.02 },
  { kind: "mail", x: 92, y: -58, r: 16, color: PRIMARY, delay: 0.09 },
  { kind: "dot", x: 142, y: -50, color: PRIMARY, size: 6, delay: 0.14 },
  { kind: "bar", x: 128, y: -12, r: 32, color: VIOLET, delay: 0.06 },
  { kind: "dot", x: 118, y: 26, color: MINT, size: 10, delay: 0.11 },
  { kind: "mail", x: 140, y: 58, r: -10, color: PRIMARY, delay: 0.16, fx: -2 },
  { kind: "bar", x: 84, y: 70, r: -18, color: SKY, delay: 0.08 },
  { kind: "dot", x: -52, y: 80, color: PRIMARY, size: 8, delay: 0.13 },
  { kind: "bar", x: -146, y: 26, r: 40, color: AMBER, delay: 0.03 },
]

/** "Campaign sent" illustration with the same timeline as the Figma code layer. */
function SentIllustration() {
  return (
    <div className="sent-stage" aria-hidden="true">
      <span className="halo a" />
      <span className="halo b" />
      <svg className="trail" viewBox="0 0 320 176">
        <defs>
          <mask id="sent-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="176">
            <path className="mask-path" d="M22 150 C 60 168, 96 150, 118 122" fill="none" />
          </mask>
        </defs>
        <path className="dash" mask="url(#sent-reveal)" d="M22 150 C 60 168, 96 150, 118 122" />
      </svg>
      {PIECES.map((piece, index) => (
        <span
          key={index}
          className={`piece ${piece.kind}`}
          style={
            {
              "--x": `${piece.x}px`,
              "--y": `${piece.y}px`,
              "--r": `${piece.r ?? 0}deg`,
              "--c": piece.color,
              "--s": piece.size ? `${piece.size}px` : undefined,
              "--d": `${piece.delay}s`,
              "--fx": piece.fx ? `${piece.fx}px` : undefined,
            } as React.CSSProperties
          }
        >
          {piece.kind === "mail" && (
            <svg viewBox="0 0 24 24">
              <path
                fill="var(--ds-surface-popover)"
                d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z"
              />
              <path d="M3 7l9 6l9 -6" />
            </svg>
          )}
        </span>
      ))}
      <div className="tile">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g className="plane">
            <path d="M10 14l11 -11" />
            <path d="M21 3l-6.5 18a.55 .55 0 0 1 -1 0l-3.5 -7l-7 -3.5a.55 .55 0 0 1 0 -1l18 -6.500" />
          </g>
        </svg>
      </div>
      <div className="done">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12l5 5l10 -10" />
        </svg>
      </div>
    </div>
  )
}

/** Shown right after the admin approves: the campaign is now with the Oppizi production team. */
export function SubmittedDialog({
  open,
  onOpenChange,
  onSendNote,
}: {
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
      <DialogContent className="w-[480px] px-[23px] pt-10 pb-[23px]" initialFocus={false}>
        <div className="flex flex-col items-center gap-4 pt-2 pb-1">
          <SentIllustration />
          <div className="flex flex-col items-center gap-1.5 self-stretch text-center">
            <DialogTitle
              className="sent-rise text-lg leading-7 font-medium"
              style={{ "--rise-delay": "0.95s" } as React.CSSProperties}
            >
              Campaign submitted
            </DialogTitle>
            <DialogDescription
              className="sent-rise text-muted-foreground text-sm"
              style={{ "--rise-delay": "1.05s" } as React.CSSProperties}
            >
              Our production team checks every campaign before it goes live.
            </DialogDescription>
          </div>
        </div>

        <div
          className="sent-rise flex flex-col gap-2"
          style={{ "--rise-delay": "1.15s" } as React.CSSProperties}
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
          style={{ "--rise-delay": "1.25s" } as React.CSSProperties}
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

import { IconX } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import userAvatar from "@/assets/user-avatar.png"
import { cardOf } from "@/components/pipeline/card-rest"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { CURRENT_USER, DEFAULT_REJECTION_REASON, type Campaign } from "@/lib/data"

/** Asks the admin why the campaign is going back to its requester. */
export function RejectDialog({
  campaign,
  open,
  onOpenChange,
  onCancel,
  onReject,
}: {
  campaign: Campaign | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onCancel: () => void
  onReject: (campaign: Campaign, reason: string) => void
}) {
  const [reason, setReason] = useState(DEFAULT_REJECTION_REASON)
  // This dialog is there to be typed in: its field takes focus however it was opened.
  const field = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (open) setReason(DEFAULT_REJECTION_REASON)
  }, [open])

  if (!campaign) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        initialFocus={field}
        restFocus={() => cardOf(campaign.id)}
        className="w-[480px] p-[23px]"
      >
        <div className="flex flex-col gap-1.5 pr-8">
          <DialogTitle className="text-lg leading-7 font-medium">Reject campaign</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm">
            The campaign goes back to {campaign.requester} as a draft, with your note. Nothing is
            scheduled or produced.
          </DialogDescription>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="rejection-reason" className="text-sm font-medium">
            Reason for rejection <span className="text-destructive">*</span>
          </label>
          <Textarea
            ref={field}
            id="rejection-reason"
            className="h-40"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={() => onReject(campaign, reason)}>
            <IconX />
            Reject campaign
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** "Just now", "5 min ago", "2 hours ago": how long ago a rejection was written. */
function timeAgo(at: number) {
  const minutes = Math.floor((Date.now() - at) / 60_000)
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  return hours === 1 ? "1 hour ago" : `${hours} hours ago`
}

/** Read-only view of the note left when a campaign was rejected, and who left it. */
/**
 * Who sent a campaign back, when, and the note they wrote. Shown in the reason dialog and in
 * the campaign's details, under Approval status.
 */
export function RejectionNote({ rejection }: { rejection: Campaign["rejection"] }) {
  return (
    <div className="flex flex-col gap-3">
      {/* Who wrote the note: avatar, name, then role and time, laid out as the library's
          Item (media, title, description). Only an admin can reject, and in the prototype
          that is always the person using it, so the avatar is the one in the header. */}
      {rejection && (
        <div className="flex items-center gap-3">
          <img
            src={userAvatar}
            alt=""
            width={32}
            height={32}
            className="size-8 shrink-0 rounded-full object-cover"
          />
          <div className="flex min-w-0 flex-col text-sm">
            <span className="truncate font-medium">{rejection.by}</span>
            <span className="text-muted-foreground truncate">
              {CURRENT_USER.role} · {timeAgo(rejection.at)}
            </span>
          </div>
        </div>
      )}
      <p className="bg-muted rounded-md px-3 py-2 text-sm">
        {rejection?.reason || "No reason was given."}
      </p>
    </div>
  )
}

export function ReasonDialog({
  campaign,
  open,
  onOpenChange,
}: {
  campaign: Campaign | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  if (!campaign) return null

  const rejection = campaign.rejection

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[480px] p-[23px]" restFocus={() => cardOf(campaign.id)}>
        <div className="flex flex-col gap-1.5 pr-8">
          <DialogTitle className="text-lg leading-7 font-medium">Reason for rejection</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm">
            {campaign.name} went back to {campaign.requester} as a draft with this note.
          </DialogDescription>
        </div>
        <RejectionNote rejection={rejection} />
        <div className="flex justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

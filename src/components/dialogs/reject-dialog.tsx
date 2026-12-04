import { IconX } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { DEFAULT_REJECTION_REASON, type Campaign } from "@/lib/data"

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

  useEffect(() => {
    if (open) setReason(DEFAULT_REJECTION_REASON)
  }, [open])

  if (!campaign) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[480px] p-[23px]">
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

/** Read-only view of the note left when a campaign was rejected. */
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[480px] p-[23px]">
        <div className="flex flex-col gap-1.5 pr-8">
          <DialogTitle className="text-lg leading-7 font-medium">Reason for rejection</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm">
            {campaign.name} went back to {campaign.requester} as a draft with this note.
          </DialogDescription>
        </div>
        <p className="bg-muted rounded-md px-3 py-2 text-sm">
          {campaign.rejection?.reason || "No reason was given."}
        </p>
        <div className="flex justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

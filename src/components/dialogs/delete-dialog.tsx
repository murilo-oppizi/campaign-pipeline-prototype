import { IconAlertCircle, IconTrash } from "@tabler/icons-react"
import { useRef } from "react"

import { cardOf } from "@/components/pipeline/card-rest"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import type { Campaign } from "@/lib/data"

/**
 * Asks before a campaign is deleted. It follows the library's Alert Dialog (Default,
 * horizontal): 420px wide, an icon tile beside the title and the description, the two actions
 * at the right.
 *
 * As the library asks: the action's label says what it does ("Delete campaign", not "Confirm"),
 * the keyboard starts on Cancel so a reflexive Enter cancels, Escape cancels too, and there is
 * no X in the corner.
 */
export function DeleteDialog({
  campaign,
  open,
  onOpenChange,
  onDelete,
}: {
  campaign: Campaign | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onDelete: (campaign: Campaign) => void
}) {
  const cancel = useRef<HTMLButtonElement>(null)

  if (!campaign) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        role="alertdialog"
        showClose={false}
        initialFocus={cancel}
        restFocus={() => cardOf(campaign.id)}
        className="w-[420px] p-[23px]"
      >
        <div className="flex items-start gap-4">
          <span className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-md">
            <IconAlertCircle className="size-6" />
          </span>
          <div className="flex min-w-0 flex-col gap-1.5">
            <DialogTitle className="text-lg leading-7 font-semibold">Delete campaign?</DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              {campaign.name} will be removed for good. This cannot be undone.
            </DialogDescription>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button ref={cancel} variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={() => onDelete(campaign)}>
            <IconTrash />
            Delete campaign
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

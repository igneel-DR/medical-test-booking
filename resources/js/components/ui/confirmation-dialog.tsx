import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { AlertCircle } from "lucide-react"

interface ConfirmationDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmText?: string
  cancelText?: string
  variant?: "danger" | "warning" | "info"
}

export function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
}: ConfirmationDialogProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case "danger":
        return {
          icon: <AlertCircle className="h-6 w-6 text-destructive" />,
          confirmButton: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
          iconBackground: "bg-destructive/10",
        }
      case "warning":
        return {
          icon: <AlertCircle className="h-6 w-6 text-amber-500" />,
          confirmButton: "bg-amber-500 text-white hover:bg-amber-600",
          iconBackground: "bg-amber-500/10",
        }
      case "info":
      default:
        return {
          icon: <AlertCircle className="h-6 w-6 text-blue-500" />,
          confirmButton: "bg-blue-500 text-white hover:bg-blue-600",
          iconBackground: "bg-blue-500/10",
        }
    }
  }

  const styles = getVariantStyles()

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader className="flex flex-row items-center gap-4">
          <div className={`rounded-full p-2 ${styles.iconBackground}`}>{styles.icon}</div>
          <div>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription className="pt-1">{description}</DialogDescription>
          </div>
        </DialogHeader>
        <DialogFooter className="mt-4 flex gap-2 sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            {cancelText}
          </Button>
          <Button
            className={styles.confirmButton}
            onClick={() => {
              onConfirm()
              onClose()
            }}
          >
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}


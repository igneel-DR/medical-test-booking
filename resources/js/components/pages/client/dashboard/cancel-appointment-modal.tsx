import { Modal } from "@/components/ui/modal"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"

interface CancelAppointmentModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  loading?: boolean
}

export default function CancelAppointmentModal({
  open,
  onClose,
  onConfirm,
  loading = false
}: CancelAppointmentModalProps) {
  return (
    <Modal open={open} onClose={onClose} className="max-w-md">
      <div className="flex flex-col items-center space-y-4 p-6">
        <div className="rounded-full bg-destructive/10 p-3">
          <AlertTriangle className="h-6 w-6 text-destructive" />
        </div>
        <h2 className="text-xl font-semibold">Cancel Appointment</h2>
        <p className="text-center text-muted-foreground">
          Are you sure you want to cancel this appointment? This action cannot be undone.
        </p>
        <div className="flex w-full justify-end space-x-2 pt-4">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            No, keep it
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={loading}>
            {loading ? "Canceling..." : "Yes, cancel it"}
          </Button>
        </div>
      </div>
    </Modal>
  )
} 
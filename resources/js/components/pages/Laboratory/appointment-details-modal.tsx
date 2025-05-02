import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, ClockIcon, UserIcon, PhoneIcon, MailIcon, FileTextIcon } from "lucide-react"
import type { Appointment } from "./recent-appointments"

interface AppointmentDetailsModalProps {
  appointment: Appointment
  isOpen: boolean
  onClose: () => void
}

export function AppointmentDetailsModal({ appointment, isOpen, onClose }: AppointmentDetailsModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Appointment Details</DialogTitle>
          <DialogDescription>Complete information about this appointment</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-lg">{appointment.patientName}</h3>
            <Badge
              variant={
                appointment.status === "confirmed"
                  ? "success"
                  : appointment.status === "pending"
                    ? "warning"
                    : "destructive"
              }
            >
              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Patient ID</p>
              <p>{appointment.patientId}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Test</p>
              <p>{appointment.testName}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Date</p>
              <div className="flex items-center">
                <CalendarIcon className="mr-1 h-3 w-3 text-muted-foreground" />
                {new Date(appointment.date).toLocaleDateString()}
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Time</p>
              <div className="flex items-center">
                <ClockIcon className="mr-1 h-3 w-3 text-muted-foreground" />
                {appointment.time}
              </div>
            </div>
          </div>

          <div className="border-t pt-4">
            <h4 className="font-medium mb-2">Patient Information</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Age</p>
                <div className="flex items-center">
                  <UserIcon className="mr-1 h-3 w-3 text-muted-foreground" />
                  {appointment.patientAge || "N/A"} years
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Gender</p>
                <p>{appointment.patientGender || "N/A"}</p>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Phone</p>
                <div className="flex items-center">
                  <PhoneIcon className="mr-1 h-3 w-3 text-muted-foreground" />
                  {appointment.patientPhone || "N/A"}
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Email</p>
                <div className="flex items-center">
                  <MailIcon className="mr-1 h-3 w-3 text-muted-foreground" />
                  {appointment.patientEmail || "N/A"}
                </div>
              </div>
            </div>
          </div>

          {appointment.notes && (
            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">Notes</h4>
              <div className="rounded-md bg-muted p-3 text-sm">
                <div className="flex gap-2">
                  <FileTextIcon className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                  <p>{appointment.notes}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          {appointment.status === "pending" && (
            <>
              <Button variant="outline" className="sm:w-auto w-full text-destructive">
                Reject Appointment
              </Button>
              <Button className="sm:w-auto w-full">Confirm Appointment</Button>
            </>
          )}

          {appointment.status === "confirmed" && (
            <>
              <Button variant="outline" className="sm:w-auto w-full">
                Reschedule
              </Button>
              <Button className="sm:w-auto w-full">Start Test</Button>
            </>
          )}

          {appointment.status === "cancelled" && <Button className="sm:w-auto w-full">Restore Appointment</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}


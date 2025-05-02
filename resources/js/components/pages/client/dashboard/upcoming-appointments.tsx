import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { format } from "date-fns"
import { Appointment } from "@/types"

interface UpcomingAppointmentsProps {
  appointments: Appointment[] | undefined | null
  onBookTest: () => void
  onCancel: (id: number) => void
  onReschedule: (id: number) => void
}

export default function UpcomingAppointments({
  appointments,
  onBookTest,
  onCancel,
  onReschedule,
}: UpcomingAppointmentsProps) {
  // Ensure appointments is always an array

  console.log(appointments);
  const appointmentsArray = Array.isArray(appointments) ? appointments : [];
  
  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Upcoming Appointments</h2>
        <Button size="sm" onClick={onBookTest}>
          <Plus className="mr-2 h-4 w-4" /> Book New Test
        </Button>
      </div>
      <div className="mt-4 space-y-4">
        {appointmentsArray.length > 0 ? (
          appointmentsArray.map((appointment) => (
            <div
              key={appointment.id}
              className="flex items-center justify-between rounded-lg border p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-medium">{appointment.test_type?.name}</h3>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                      appointment.status === "confirmed"
                        ? "bg-green-100 text-green-800"
                        : appointment.status === "cancelled"
                        ? "bg-red-100 text-red-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {appointment.laboratory?.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(appointment.appointment_date), 'PPP')} at{' '}
                  {appointment.appointment_time}
                </p>
              </div>
              <div className="flex gap-2">
                {appointment.status === 'pending' && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onReschedule(appointment.id)}
                    >
                      Reschedule
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onCancel(appointment.id)}
                    >
                      Cancel
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center text-muted-foreground">
            No upcoming appointments
          </div>
        )}
      </div>
    </div>
  )
}


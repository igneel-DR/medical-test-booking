import { useState } from "react"
import MainLayout from "@/layouts/main-layout"
import { toast } from "sonner"
import { dashboardApi } from "@/services/api"
import { Appointment } from "@/types"
import { usePage } from "@inertiajs/react"
import { format } from "date-fns"
import { Download } from "lucide-react"

// Components
import CancelAppointmentModal from "@/components/pages/client/dashboard/cancel-appointment-modal"
import RescheduleAppointmentModal from "@/components/pages/client/dashboard/reschedule-appointment-modal"

interface Props {
  appointments: Appointment[]
  [key: string]: any
}

export default function Appointments() {
  const { appointments: initialAppointments } = usePage<Props>().props
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments)
  const [loading, setLoading] = useState(false)
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [appointmentToCancel, setAppointmentToCancel] = useState<number | null>(null)
  const [isCanceling, setIsCanceling] = useState(false)
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false)
  const [appointmentToReschedule, setAppointmentToReschedule] = useState<{
    id: number
    date: string
    time: string
    laboratoryId: number
  } | null>(null)
  const [isRescheduling, setIsRescheduling] = useState(false)

  const fetchAppointments = async () => {
    try {
      setLoading(true)
      const response = await dashboardApi.getAppointments()
      setAppointments(response.data)
    } catch (error) {
      toast.error("Failed to load appointments")
    } finally {
      setLoading(false)
    }
  }

  const handleCancelClick = (appointmentId: number) => {
    setAppointmentToCancel(appointmentId)
    setCancelModalOpen(true)
  }

  const handleCancelConfirm = async () => {
    if (!appointmentToCancel) return

    try {
      setIsCanceling(true)
      await dashboardApi.cancelAppointment(appointmentToCancel)
      await fetchAppointments()
      toast.success("Appointment cancelled successfully")
    } catch (error) {
      toast.error("Failed to cancel appointment")
    } finally {
      setIsCanceling(false)
      setCancelModalOpen(false)
      setAppointmentToCancel(null)
    }
  }

  const handleRescheduleClick = (appointment: Appointment) => {
    setAppointmentToReschedule({
      id: appointment.id,
      date: appointment.appointment_date,
      time: appointment.appointment_time,
      laboratoryId: appointment.laboratory_id
    })
    setRescheduleModalOpen(true)
  }

  const handleRescheduleConfirm = async (newDate: string, newTime: string) => {
    if (!appointmentToReschedule) return

    try {
      setIsRescheduling(true)
      await dashboardApi.updateAppointment(appointmentToReschedule.id, {
        appointment_date: newDate,
        appointment_time: newTime
      })
      await fetchAppointments()
      toast.success("Appointment rescheduled successfully")
    } catch (error) {
      toast.error("Failed to reschedule appointment")
    } finally {
      setIsRescheduling(false)
      setRescheduleModalOpen(false)
      setAppointmentToReschedule(null)
    }
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
      case 'confirmed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
      case 'completed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
    }
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-foreground">My Appointments</h1>
        </div>

        {appointments.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No appointments found.</p>
          </div>
        ) : (
          <div className="bg-background shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-border">
              {appointments.map((appointment) => (
                <li key={appointment.id}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <p className="text-sm font-medium text-foreground">
                          Test: {appointment.test_type?.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Laboratory: {appointment.laboratory?.name}
                        </p>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(appointment.status)}`}>
                          {appointment.status}
                        </span>
                        <p className="text-sm text-muted-foreground">
                        {format(new Date(appointment.appointment_date), 'PPP')} at{' '}
                        {appointment.appointment_time}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex justify-end space-x-3">
                      {appointment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleRescheduleClick(appointment)}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 dark:text-blue-300 dark:bg-blue-900/30 dark:hover:bg-blue-900/50"
                          >
                            Reschedule
                          </button>
                          <button
                            onClick={() => handleCancelClick(appointment.id)}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 dark:text-red-300 dark:bg-red-900/30 dark:hover:bg-red-900/50"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                      
                      {appointment.payment && appointment.payment.status === 'completed' && (
                        <button
                          onClick={() => dashboardApi.downloadInvoice(appointment.payment.id)}
                          className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 dark:text-green-300 dark:bg-green-900/30 dark:hover:bg-green-900/50"
                        >
                          <Download className="w-4 h-4 mr-1" />
                          Invoice
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Cancel Modal */}
        <CancelAppointmentModal
          open={cancelModalOpen}
          onClose={() => setCancelModalOpen(false)}
          onConfirm={handleCancelConfirm}
          loading={isCanceling}
        />

        {/* Reschedule Modal */}
        <RescheduleAppointmentModal
          open={rescheduleModalOpen}
          onClose={() => setRescheduleModalOpen(false)}
          onConfirm={handleRescheduleConfirm}
          loading={isRescheduling}
          currentDate={appointmentToReschedule?.date}
          currentTime={appointmentToReschedule?.time}
          laboratoryId={appointmentToReschedule?.laboratoryId}
        />
      </div>
    </MainLayout>
  )
} 
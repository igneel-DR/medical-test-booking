import { useState } from "react"
import { toast } from "sonner"

// Import components
import MainLayout from "@/layouts/main-layout"
import DashboardHeader from "@/components/pages/client/dashboard/header"
import UpcomingAppointments from "@/components/pages/client/dashboard/upcoming-appointments"
import RecentTestResults from "@/components/pages/client/dashboard/recent-test-results"
import QuickStats from "@/components/pages/client/dashboard/quick-stats"
import BookingModal from "@/components/pages/client/dashboard/booking-modal"
import CancelAppointmentModal from "@/components/pages/client/dashboard/cancel-appointment-modal"
import RescheduleAppointmentModal from "@/components/pages/client/dashboard/reschedule-appointment-modal"

// Import API service
import { dashboardApi } from "@/services/api"
import { Appointment, Laboratory, SharedData, TestHistoryItem, TestType } from "@/types"
import { router, usePage } from "@inertiajs/react"

interface Props extends SharedData {
  upcomingAppointments: Appointment[]
  recentResults: TestHistoryItem[]
  testTypes: TestType[]
  laboratories: Laboratory[]
  [key: string]: any
}

export default function PatientDashboard() {
  const { upcomingAppointments: initialAppointments, recentResults: initialResults, testTypes: initialTestTypes, laboratories: initialLaboratories, auth } = usePage<Props>().props
  
  const [bookingModalOpen, setBookingModalOpen] = useState<boolean>(false)
  const [activeTab, setActiveTab] = useState<string>("overview")
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>(initialAppointments)
  const [recentResults] = useState<TestHistoryItem[]>(initialResults)
  const [testTypes, setTestTypes] = useState<TestType[]>(initialTestTypes)
  const [loading, setLoading] = useState<boolean>(false)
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
  const [laboratories, setLaboratories] = useState<Laboratory[]>(initialLaboratories)

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const [appointmentsRes, testTypesRes, laboratoriesRes] = await Promise.all([
        dashboardApi.getAppointments(),
        dashboardApi.getTestTypes(),
        dashboardApi.getLaboratories(),
      ])

      setUpcomingAppointments(appointmentsRes.data)
      setTestTypes(testTypesRes.data)
      setLaboratories(laboratoriesRes.data)
    } catch (error) {
      toast.error("Failed to load dashboard data")
      console.error("Error fetching dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleBookAppointment = async (data: {
    testTypeId: number
    laboratoryId: number
    date: string
    time: string
  }) => {
    try {
      await dashboardApi.createAppointment({
        test_type_id: data.testTypeId,
        laboratory_id: data.laboratoryId,
        appointment_date: data.date,
        appointment_time: data.time
      })
      
      // Close modal first
      setBookingModalOpen(false)
      toast.success("Appointment booked successfully")
      
      router.visit(route("client.dashboard"))
    } catch (error) {
      toast.error("Failed to book appointment")
      console.error("Error booking appointment:", error)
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

      toast.success("Appointment cancelled successfully")
      router.visit(route("client.dashboard"))
    } catch (error) {
      toast.error("Failed to cancel appointment")
      console.error("Error canceling appointment:", error)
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
      
      toast.success("Appointment rescheduled successfully")
      router.visit(route("client.dashboard"))
    } catch (error) {
      toast.error("Failed to reschedule appointment")
      console.error("Error rescheduling appointment:", error)
    } finally {
      setIsRescheduling(false)
      setRescheduleModalOpen(false)
      setAppointmentToReschedule(null)
    }
  }

  // Calculate days to next appointment
  const getDaysToNextAppointment = () => {
    if (!upcomingAppointments || upcomingAppointments.length === 0) return 0
    
    const nextAppointment = upcomingAppointments[0]
    if (!nextAppointment?.appointment_date) return 0
    
    try {
      const appointmentDate = new Date(nextAppointment.appointment_date)
      if (isNaN(appointmentDate.getTime())) {
        console.error('Invalid appointment date:', nextAppointment.appointment_date)
        return 0
      }
      return Math.ceil((appointmentDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    } catch (error) {
      console.error('Error calculating days to next appointment:', error)
      return 0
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
      {/* Header with User Profile and Notifications */}
      <DashboardHeader
        userName={auth.user.name}
        userPicture={auth.user.profile_photo || ""}
        daysToNextAppointment={getDaysToNextAppointment()}
        onBookTest={() => setBookingModalOpen(true)}
      />

      {/* Main Content */}
        <div className="w-full space-y-6 pt-4">
        {/* Quick Stats */}
        <QuickStats
          totalTests={recentResults.length}
          upcomingTests={upcomingAppointments.length}
          normalResults={recentResults.filter((test) => test.status === "normal").length}
          abnormalResults={recentResults.filter((test) => test.status === "abnormal").length}
        />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
            <UpcomingAppointments 
              appointments={upcomingAppointments} 
              onBookTest={() => setBookingModalOpen(true)}
              onCancel={handleCancelClick}
              onReschedule={(appointmentId: number) => {
                const appointment = upcomingAppointments.find(a => a.id === appointmentId)
                if (appointment) {
                  handleRescheduleClick(appointment)
                }
              }}
            />

            <RecentTestResults testResults={recentResults} onViewAllResults={() => setActiveTab("results")} />
          </div>
        </div>

      {/* Booking Modal */}
      <BookingModal
        open={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        testTypes={testTypes || []}
        laboratories={laboratories || []}
        onBook={async (bookingData) => {
          try {
            // The booking will be handled through the Stripe payment process
            // Just close the modal - the actual booking happens in the PaymentController
            setBookingModalOpen(false);
          } catch (error) {
            console.error("Error during booking:", error);
            toast.error("Failed to book appointment");
          }
        }}
      />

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
    </MainLayout>
  )
}


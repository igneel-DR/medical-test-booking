import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Search, Filter, Plus, CalendarDays, FileText } from "lucide-react"
import { toast } from "sonner"
import { format } from "date-fns"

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
import { Appointment, TestHistoryItem, TestType } from "@/types"

export default function PatientDashboard() {
  const [bookingModalOpen, setBookingModalOpen] = useState<boolean>(false)
  const [activeTab, setActiveTab] = useState<string>("overview")
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([])
  const [recentResults, setRecentResults] = useState<TestHistoryItem[]>([])
  const [testTypes, setTestTypes] = useState<TestType[]>([])
  const [loading, setLoading] = useState<boolean>(true)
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

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const [appointmentsRes, testTypesRes] = await Promise.all([
        dashboardApi.getAppointments(),
        dashboardApi.getTestTypes(),
      ])

      setUpcomingAppointments(appointmentsRes.data)
      setTestTypes(testTypesRes.data)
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
      toast.success("Appointment booked successfully")
      setBookingModalOpen(false)
      fetchDashboardData()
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
      // Refresh appointments after cancellation
      await fetchDashboardData()
      toast.success("Appointment cancelled successfully")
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
      // Refresh appointments after rescheduling
      await fetchDashboardData()
      toast.success("Appointment rescheduled successfully")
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

  const formatAppointmentDate = (dateStr: string | undefined, timeStr: string | undefined) => {
    if (!dateStr || !timeStr) {
      console.error('Missing date or time:', { dateStr, timeStr })
      return "Date not set"
    }
    
    try {
      const date = new Date(dateStr)
      if (isNaN(date.getTime())) {
        console.error('Invalid date string:', dateStr)
        return "Invalid date"
      }
      return format(date, 'PPP') + ' at ' + timeStr
    } catch (error) {
      console.error('Error formatting date:', error)
      return "Invalid date"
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
        userName="John"
        daysToNextAppointment={getDaysToNextAppointment()}
        onBookTest={() => setBookingModalOpen(true)}
      />

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="appointments">Appointments</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6 pt-4">
          {/* Appointments, and Results Cards */}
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

          {/* Quick Stats */}
          <QuickStats
            totalTests={recentResults.length}
            upcomingTests={upcomingAppointments.length}
            normalResults={recentResults.filter((test) => test.result === "normal").length}
            abnormalResults={recentResults.filter((test) => test.result === "abnormal").length}
          />
        </TabsContent>

        {/* Appointments Tab */}
        <TabsContent value="appointments" className="space-y-6 pt-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h2 className="text-xl font-bold">Upcoming Medical Tests</h2>
            <div className="flex gap-2">
              <Button variant="outline">
                <Filter className="mr-2 h-4 w-4" />
                Filter
              </Button>
              <Button onClick={() => setBookingModalOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Book New Test
              </Button>
            </div>
          </div>

          {upcomingAppointments.length > 0 ? (
            <div className="space-y-4">
              {upcomingAppointments.map((appointment) => {
                // Skip rendering appointments with invalid dates
                if (!appointment?.appointment_date || !appointment?.appointment_time) {
                  console.warn('Skipping appointment with missing date or time:', appointment)
                  return null
                }
                console.log(appointment.status);
                
                return (
                <div
                  key={appointment.id}
                  className="group relative overflow-hidden rounded-xl border bg-card p-6 transition-all hover:shadow-md"
                >
                    <div className="flex flex-col space-y-4">
                      {/* Header with Test Name and Status */}
                      <div className="flex flex-col items-center text-center space-y-2">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                        <div className="space-y-1">
                          <h3 className="text-lg font-bold">{appointment.test_type.name}</h3>
                          <p className="text-muted-foreground">{appointment.laboratory.name}</p>
                        </div>
                        <div
                          className={`mt-2 inline-flex items-center rounded-full px-3 py-1 text-sm font-medium sm:mt-0 ${
                            appointment.status === "confirmed"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {appointment.status === "confirmed" ? "Confirmed" : "Pending"}
                        </div>
                      </div>

                      {/* Date and Time */}
                      <div className="flex flex-col items-center space-y-2">
                        <div className="flex items-center text-center">
                          <CalendarDays className="mr-2 h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            {formatAppointmentDate(appointment.appointment_date, appointment.appointment_time)}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap justify-center gap-2 pt-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="flex-1 min-w-[120px]"
                          onClick={() => handleRescheduleClick(appointment)}
                        >
                          Reschedule
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="flex-1 min-w-[120px]"
                          onClick={() => handleCancelClick(appointment.id)}
                        >
                          Cancel
                        </Button>
                        <Button 
                          variant="default" 
                          size="sm"
                          className="flex-1 min-w-[120px]"
                        >
                          View Details
                        </Button>
                      </div>
                    </div>

                  </div>
                )
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed p-8 text-center">
              <CalendarDays className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium">No Upcoming Tests</h3>
              <p className="mt-2 text-muted-foreground">You don't have any scheduled tests at the moment.</p>
              <Button className="mt-4" onClick={() => setBookingModalOpen(true)}>
                <Plus className="mr-2 h-4 w-4" /> Book New Test
              </Button>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Booking Modal */}
      <BookingModal
        open={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        testTypes={testTypes}
        onBook={handleBookAppointment}
      />

      {/* Cancel Appointment Modal */}
      <CancelAppointmentModal
        open={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={handleCancelConfirm}
        loading={isCanceling}
      />

      {/* Reschedule Appointment Modal */}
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


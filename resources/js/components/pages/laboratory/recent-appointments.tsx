  "use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, ClockIcon, CheckIcon, XIcon, EyeIcon } from "lucide-react"
import { AppointmentDetailsModal } from "./appointment-details-modal"
import { Link } from "@inertiajs/react"
import axios from "axios"

export interface Appointment {
  id: number
  patientName: string
  patientId: string
  testName: string
  date: string
  time: string
  status: "confirmed" | "pending" | "cancelled" | "completed"
  patientAge?: number
  patientGender?: string
  patientPhone?: string
  patientEmail?: string
  notes?: string
}

export interface RecentAppointmentsProps {
  recentAppointmentsData?: Appointment[]
}

export function RecentAppointments({recentAppointmentsData} : RecentAppointmentsProps ) {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Otherwise fetch recent appointments from the API
    const fetchRecentAppointments = async () => {
      if (recentAppointmentsData) {
        setIsLoading(true)
        setAppointments(recentAppointmentsData)
      }
      else{
        setIsLoading(false)
        console.error('Failed to fetch recent appointments')

      }
      setIsLoading(false)
    }

    fetchRecentAppointments()
  }, [recentAppointmentsData])

  const handleViewDetails = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    setIsDetailsModalOpen(true)
  }

  const handleConfirmAppointment = async (appointmentId: number) => {
    try {
      await axios.patch(`/laboratory/appointments/${appointmentId}/confirm`)
      // Update the local state with the updated appointment status
      setAppointments(appointments.map(appointment => 
        appointment.id === appointmentId 
          ? { ...appointment, status: "confirmed" } 
          : appointment
      ))
    } catch (error) {
      console.error('Failed to confirm appointment:', error)
    }
  }

  const handleRejectAppointment = async (appointmentId: number) => {
    try {
      await axios.patch(`/laboratory/appointments/${appointmentId}/reject`)
      // Update the local state with the updated appointment status
      setAppointments(appointments.map(appointment => 
        appointment.id === appointmentId 
          ? { ...appointment, status: "cancelled" } 
          : appointment
      ))
    } catch (error) {
      console.error('Failed to reject appointment:', error)
    }
  }

  return (
    <>
      <Card className="border-none shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Appointments</CardTitle>
              <CardDescription>Overview of today's and tomorrow's appointments</CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href={route("lab.appointments.index")}>View All</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                <p className="text-sm text-muted-foreground mt-3">Loading appointments...</p>
              </div>
            ) : appointments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CalendarIcon className="h-12 w-12 text-muted-foreground/50 mb-3" />
                <h3 className="text-lg font-medium">No upcoming appointments</h3>
                <p className="text-sm text-muted-foreground mt-1">Appointments will appear here when scheduled</p>
              </div>
            ) : (
              appointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{appointment.patientName}</h4>
                      <Badge
                        variant={
                          appointment.status === "confirmed"
                            ? "success"
                            : appointment.status === "pending"
                              ? "warning"
                              : appointment.status === "completed"
                                ? "default"
                                : "destructive"
                        }
                      >
                        {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{appointment.testName}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <div className="flex items-center">
                        <CalendarIcon className="mr-1 h-3 w-3" />
                        {new Date(appointment.date).toLocaleDateString()}
                      </div>
                      <div className="flex items-center">
                        <ClockIcon className="mr-1 h-3 w-3" />
                        {appointment.time}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <Button size="sm" variant="outline" onClick={() => handleViewDetails(appointment)}>
                      <EyeIcon className="h-4 w-4 mr-1" />
                      Details
                    </Button>

                    {appointment.status === "pending" && (
                      <>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-destructive"
                          onClick={() => handleRejectAppointment(appointment.id)}
                        >
                          <XIcon className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                        <Button 
                          size="sm" 
                          variant="default"
                          onClick={() => handleConfirmAppointment(appointment.id)}
                        >
                          <CheckIcon className="h-4 w-4 mr-1" />
                          Confirm
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {selectedAppointment && (
        <AppointmentDetailsModal
          appointment={selectedAppointment}
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
        />
      )}
    </>
  )
}


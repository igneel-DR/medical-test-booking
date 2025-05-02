"use client"

import { useState } from "react"
import MainLayout from "@/layouts/main-layout"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarIcon, ClockIcon, SearchIcon, CheckIcon, XIcon, EyeIcon, FilterIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { PaginationWithInfo } from "@/components/ui/pagination-with-info"
import { AppointmentDetailsModal } from "@/components/pages/Laboratory/appointment-details-modal"
import type { Appointment } from "@/components/pages/Laboratory/recent-appointments"

export default function AppointmentsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterDate, setFilterDate] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  // Mock data for appointments
  const appointments: Appointment[] = [
    {
      id: 501,
      patientName: "Alice Johnson",
      patientId: "P12345",
      testName: "Complete Blood Count (CBC)",
      date: "2023-11-15",
      time: "10:30 AM",
      status: "confirmed",
      patientAge: 34,
      patientGender: "Female",
      patientPhone: "+1 (555) 123-4567",
      patientEmail: "alice.johnson@example.com",
      notes: "Patient has reported fatigue and dizziness for the past week.",
    },
    {
      id: 502,
      patientName: "Bob Wilson",
      patientId: "P12346",
      testName: "Lipid Profile",
      date: "2023-11-15",
      time: "11:45 AM",
      status: "pending",
      patientAge: 45,
      patientGender: "Male",
      patientPhone: "+1 (555) 234-5678",
      patientEmail: "bob.wilson@example.com",
    },
    {
      id: 503,
      patientName: "Carol Brown",
      patientId: "P12347",
      testName: "Thyroid Function Test",
      date: "2023-11-16",
      time: "09:15 AM",
      status: "confirmed",
      patientAge: 29,
      patientGender: "Female",
      patientPhone: "+1 (555) 345-6789",
      patientEmail: "carol.brown@example.com",
    },
    {
      id: 504,
      patientName: "David Lee",
      patientId: "P12348",
      testName: "Glucose Test",
      date: "2023-11-16",
      time: "14:00 PM",
      status: "cancelled",
      patientAge: 52,
      patientGender: "Male",
      patientPhone: "+1 (555) 456-7890",
      patientEmail: "david.lee@example.com",
    },
    {
      id: 505,
      patientName: "Eva Martinez",
      patientId: "P12349",
      testName: "Liver Function Test",
      date: "2023-11-17",
      time: "11:30 AM",
      status: "pending",
      patientAge: 38,
      patientGender: "Female",
      patientPhone: "+1 (555) 567-8901",
      patientEmail: "eva.martinez@example.com",
    },
    {
      id: 506,
      patientName: "Frank Thomas",
      patientId: "P12350",
      testName: "Kidney Function Test",
      date: "2023-11-17",
      time: "13:15 PM",
      status: "confirmed",
      patientAge: 61,
      patientGender: "Male",
      patientPhone: "+1 (555) 678-9012",
      patientEmail: "frank.thomas@example.com",
    },
    {
      id: 507,
      patientName: "Grace Kim",
      patientId: "P12351",
      testName: "Electrolyte Panel",
      date: "2023-11-18",
      time: "10:00 AM",
      status: "pending",
      patientAge: 27,
      patientGender: "Female",
      patientPhone: "+1 (555) 789-0123",
      patientEmail: "grace.kim@example.com",
    },
    {
      id: 508,
      patientName: "Henry Garcia",
      patientId: "P12352",
      testName: "Vitamin D Test",
      date: "2023-11-18",
      time: "15:30 PM",
      status: "cancelled",
      patientAge: 42,
      patientGender: "Male",
      patientPhone: "+1 (555) 890-1234",
      patientEmail: "henry.garcia@example.com",
    },
  ]

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesSearch =
      appointment.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.testName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDate = filterDate ? appointment.date === filterDate : true
    const matchesStatus = filterStatus === "all" ? true : appointment.status === filterStatus
    return matchesSearch && matchesDate && matchesStatus
  })

  const handleViewDetails = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    setIsDetailsModalOpen(true)
  }

  // Pagination logic
  const itemsPerPage = 5
  const totalItems = filteredAppointments.length
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems)
  const currentItems = filteredAppointments.slice(startIndex, endIndex)

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
            <p className="text-muted-foreground">View and manage upcoming appointments</p>
          </div>
          <Button>Create Appointment</Button>
        </div>

        <Card className="border-none shadow-md">
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1">
                <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search appointments..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1"
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                >
                  <FilterIcon className="h-4 w-4" />
                  Filters
                </Button>

                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isFilterOpen && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Date</label>
                  <Input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Test Type</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="All Tests" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Tests</SelectItem>
                      <SelectItem value="cbc">Complete Blood Count</SelectItem>
                      <SelectItem value="lipid">Lipid Profile</SelectItem>
                      <SelectItem value="thyroid">Thyroid Function</SelectItem>
                      <SelectItem value="glucose">Glucose Test</SelectItem>
                      <SelectItem value="liver">Liver Function</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </CardHeader>

          <CardContent>
            <Tabs defaultValue="all">
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-4 mt-4">
                {currentItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <CalendarIcon className="h-12 w-12 text-muted-foreground/50 mb-3" />
                    <h3 className="text-lg font-medium">No appointments found</h3>
                    <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or search terms</p>
                  </div>
                ) : (
                  currentItems.map((appointment) => (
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
                            <Button size="sm" variant="outline" className="text-destructive">
                              <XIcon className="h-4 w-4 mr-1" />
                              Reject
                            </Button>
                            <Button size="sm" variant="default">
                              <CheckIcon className="h-4 w-4 mr-1" />
                              Confirm
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}

                <PaginationWithInfo
                  currentPage={currentPage}
                  lastPage={totalPages}
                  total={totalItems}
                  from={startIndex + 1}
                  to={endIndex}
                  onPageChange={setCurrentPage}
                  itemsName="appointments"
                />
              </TabsContent>

              <TabsContent value="confirmed" className="space-y-4 mt-4">
                {/* Similar content for confirmed appointments */}
              </TabsContent>

              <TabsContent value="pending" className="space-y-4 mt-4">
                {/* Similar content for pending appointments */}
              </TabsContent>

              <TabsContent value="cancelled" className="space-y-4 mt-4">
                {/* Similar content for cancelled appointments */}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {selectedAppointment && (
        <AppointmentDetailsModal
          appointment={selectedAppointment}
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
        />
      )}
    </MainLayout>
  )
}


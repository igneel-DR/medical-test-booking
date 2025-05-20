"use client"

import { useState, useEffect } from "react"
import MainLayout from "@/layouts/main-layout"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarIcon, ClockIcon, SearchIcon, CheckIcon, XIcon, EyeIcon, FilterIcon, AlertCircleIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { PaginationWithInfo } from "@/components/ui/pagination-with-info"
import { AppointmentDetailsModal } from "@/components/pages/laboratory/appointment-details-modal"
import { Appointment } from "@/components/pages/laboratory/recent-appointments"
import axios from "axios"
import { toast } from "react-hot-toast"
import { Link, router } from '@inertiajs/react'

// Modified appointment type for our component
interface AppointmentWithStringStatus {
  id: number;
  patientName: string;
  patientId: string;
  testName: string;
  date: string;
  time: string;
  status: string;
  patientAge?: number;
  patientGender?: string;
  patientPhone?: string;
  patientEmail?: string;
  notes?: string;
}

// Props type for the component
interface AppointmentsPageProps {
  appointments: AppointmentWithStringStatus[] | {
    data: AppointmentWithStringStatus[];
    current_page: number;
    last_page: number;
    total: number;
    from: number;
    to: number;
  };
  pagination: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
  };
  filters: {
    status: string;
    date: string;
    search: string;
  };
}

export default function AppointmentsPage({ appointments: initialAppointments, pagination: initialPagination, filters: initialFilters }: AppointmentsPageProps) {
  // Extract appointments from pagination object if needed
  const appointmentsData = Array.isArray(initialAppointments) 
    ? initialAppointments 
    : initialAppointments && typeof initialAppointments === 'object' && 'data' in initialAppointments 
      ? initialAppointments.data 
      : [];
      
  const [searchTerm, setSearchTerm] = useState(initialFilters.search || "")
  const [filterDate, setFilterDate] = useState(initialFilters.date || "")
  const [filterStatus, setFilterStatus] = useState(initialFilters.status || "all")
  const [currentPage, setCurrentPage] = useState(initialPagination.current_page || 1)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [appointments, setAppointments] = useState<AppointmentWithStringStatus[]>(appointmentsData)
  const [pagination, setPagination] = useState(initialPagination)
  const [isLoading, setIsLoading] = useState(false)

  // Update state when props change
  useEffect(() => {
    const newAppointmentsData = Array.isArray(initialAppointments) 
      ? initialAppointments 
      : initialAppointments && typeof initialAppointments === 'object' && 'data' in initialAppointments 
        ? initialAppointments.data 
        : [];
    
    setAppointments(newAppointmentsData);
    setPagination(initialPagination);
  }, [initialAppointments, initialPagination]);

  // Handle filter and pagination changes
  const handleFiltersChange = () => {
    router.get('/laboratory/appointments', {
      search: searchTerm,
      date: filterDate,
      status: filterStatus,
      page: currentPage,
    }, {
      preserveState: true,
      preserveScroll: true,
      only: ['appointments', 'pagination', 'filters'],
    });
  };

  // Apply filters when they change
  useEffect(() => {
    // Use a debounce to avoid too many requests
    const timer = setTimeout(() => {
      handleFiltersChange();
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchTerm, filterDate, filterStatus, currentPage]);

  const handleViewDetails = (appointment: AppointmentWithStringStatus) => {
    // Convert to the Appointment type with strict status type
    const strictAppointment: Appointment = {
      ...appointment,
      status: appointment.status as "confirmed" | "pending" | "cancelled"
    };
    setSelectedAppointment(strictAppointment)
    setIsDetailsModalOpen(true)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleConfirmAppointment = async (id: number) => {
    try {
      setIsLoading(true);
      await axios.patch(`/laboratory/appointments/${id}/confirm`);
      toast.success('Appointment confirmed successfully');
      
      // Update the appointment status in the local state
      const updatedAppointments = appointments.map(appointment => 
        appointment.id === id 
          ? { ...appointment, status: 'confirmed' } 
          : appointment
      );
      setAppointments(updatedAppointments);
    } catch (error) {
      console.error('Error confirming appointment:', error);
      toast.error('Failed to confirm appointment');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRejectAppointment = async (id: number) => {
    try {
      setIsLoading(true);
      await axios.patch(`/laboratory/appointments/${id}/reject`);
      toast.success('Appointment rejected successfully');
      
      // Update the appointment status in the local state
      const updatedAppointments = appointments.map(appointment => 
        appointment.id === id 
          ? { ...appointment, status: 'cancelled' } 
          : appointment
      );
      setAppointments(updatedAppointments);
    } catch (error) {
      console.error('Error rejecting appointment:', error);
      toast.error('Failed to reject appointment');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Appointments</h1>
            <p className="text-muted-foreground">View and manage upcoming appointments</p>
          </div>
          <Link href="/laboratory/appointments/create">
            <Button>Create Appointment</Button>
          </Link>
        </div>

        <Card className="border-none shadow-md">
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <form onSubmit={handleSearchSubmit} className="relative flex-1">
                <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search appointments..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </form>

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
                  <label className="text-sm text-foreground font-medium mb-1 block">Date</label>
                  <Input 
                    type="date" 
                    value={filterDate} 
                    onChange={(e) => setFilterDate(e.target.value)} 
                  />
                </div>
                <div>
                  <label className="text-sm text-foreground font-medium mb-1 block">Test Type</label>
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
            <Tabs defaultValue={filterStatus !== "all" ? filterStatus : "all"} onValueChange={(value) => {
              if (value !== filterStatus) {
                setFilterStatus(value);
                setCurrentPage(1);
              }
            }}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-4 mt-4">
                {appointments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <CalendarIcon className="h-12 w-12 text-muted-foreground/50 mb-3" />
                    <h3 className="text-lg font-medium text-foreground">No appointments found</h3>
                    <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or search terms</p>
                  </div>
                ) : Array.isArray(appointments) ? (
                  appointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium text-foreground">{appointment.patientName}</h4>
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
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="text-destructive"
                              onClick={() => handleRejectAppointment(appointment.id)} 
                              disabled={isLoading}
                            >
                              <XIcon className="h-4 w-4 mr-1" />
                              Reject
                            </Button>
                            <Button 
                              size="sm" 
                              variant="default"
                              onClick={() => handleConfirmAppointment(appointment.id)} 
                              disabled={isLoading}
                            >
                              <CheckIcon className="h-4 w-4 mr-1" />
                              Confirm
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <AlertCircleIcon className="h-12 w-12 text-destructive/50 mb-3" />
                    <h3 className="text-lg font-medium text-foreground">Error loading appointments</h3>
                    <p className="text-sm text-muted-foreground mt-1">The appointment data is in an unexpected format</p>
                  </div>
                )}

                <PaginationWithInfo
                  currentPage={pagination.current_page}
                  lastPage={pagination.last_page}
                  total={pagination.total}
                  from={pagination.from || 0}
                  to={pagination.to || 0}
                  onPageChange={setCurrentPage}
                  itemsName="appointments"
                />
              </TabsContent>

              <TabsContent value="confirmed" className="space-y-4 mt-4">
                {/* This content will be filtered by the backend */}
              </TabsContent>

              <TabsContent value="pending" className="space-y-4 mt-4">
                {/* This content will be filtered by the backend */}
              </TabsContent>

              <TabsContent value="cancelled" className="space-y-4 mt-4">
                {/* This content will be filtered by the backend */}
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
          onUpdate={(id, status) => {
            // Update the appointment status in the local state
            const updatedAppointments = appointments.map(appointment => 
              appointment.id === id 
                ? { ...appointment, status } 
                : appointment
            );
            setAppointments(updatedAppointments);
          }}
        />
      )}
    </MainLayout>
  )
}

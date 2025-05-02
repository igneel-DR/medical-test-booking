import { useState, useEffect } from "react"
import { usePage, router } from "@inertiajs/react"
import { motion } from "framer-motion"
import axios from "axios"
import {
  Beaker,
  Users,
  FileText,
  Check,
  X,
  Edit as EditIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import MainLayout from "@/layouts/main-layout"
import { LabFormModal } from "@/components/pages/admin/labs/lab-form-modal"

import { LabHeader } from "@/components/pages/admin/labs/details/LabHeader"
import { LabSidebar } from "@/components/pages/admin/labs/details/LabSidebar"
import { LabOverview } from "@/components/pages/admin/labs/details/LabOverview"
import { LabTests } from "@/components/pages/admin/labs/details/LabTests"
import { LabStaff } from "@/components/pages/admin/labs/details/LabStaff"
import { AppointmentsStats } from "@/components/pages/admin/labs/details/appointement/AppointmentsStats"
import { AppointmentsTable, Appointment } from "@/components/pages/admin/labs/details/appointement/AppointmentsTable"
import { AppointmentsFilters } from "@/components/pages/admin/labs/details/appointement/AppointmentsFilters"
import { AppointmentsPagination } from "@/components/pages/admin/labs/details/appointement/AppointmentsPagination"

import type { Laboratory } from "@/types/laboratory"


interface AppointmentsPagination {
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number
    to: number
}
type PaginationType = AppointmentsPagination;

interface PageProps {
  laboratory: Laboratory
}

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

export default function LabDetails() {
  const { laboratory } = usePage<any>().props as PageProps
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")
  
  // Appointments state
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [appointmentStats, setAppointmentStats] = useState(null)
  const [pagination, setPagination] = useState<PaginationType | null>(null)
  const [isLoadingAppointments, setIsLoadingAppointments] = useState(false)
  const [appointmentFilters, setAppointmentFilters] = useState({
    status: "all",
    dateRange: "all",
    search: "",
    page: 1,
    perPage: 10
  })

  useEffect(() => {
    if (activeTab === "appointments") {
      fetchAppointments()
    }
  }, [activeTab, appointmentFilters])

  const fetchAppointments = async () => {
    if (!laboratory.id) return
    
    setIsLoadingAppointments(true)
    try {
      const response = await axios.get(
        route('admin.labs.appointments', laboratory.id), 
        { params: appointmentFilters }
      )
      
      setAppointments(response.data.appointments.data)
      setPagination(response.data.pagination)
      setAppointmentStats(response.data.stats)
    } catch (error) {
      console.error("Error fetching appointments:", error)
    } finally {
      setIsLoadingAppointments(false)
    }
  }

  const handleAppointmentFilterChange = (key: string, value: string | number) => {
    setAppointmentFilters(prev => ({
      ...prev,
      [key]: value,
      ...(key !== 'page' ? { page: 1 } : {})
    }))
  }

  const handleSaveLab = (lab: Laboratory) => {
    const formattedLab = {
      ...lab,
      testCategories: Array.isArray(lab.testCategories) ? lab.testCategories.join(',') : lab.testCategories,
    }
    
    router.put(route('labs.update', lab.id), formattedLab, {
      onSuccess: () => {
        setIsEditModalOpen(false)
      }
    })
  }

  return (
    <MainLayout>
      <motion.div className="space-y-6" initial="hidden" animate="show" variants={containerVariants}>
        <LabHeader 
          laboratory={laboratory} 
          onEdit={() => setIsEditModalOpen(true)} 
        />

        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <LabSidebar laboratory={laboratory} />

          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-md">
              <CardHeader className="pb-3">
                <CardTitle>Laboratory Information</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs
                  defaultValue="overview"
                  value={activeTab}
                  onValueChange={setActiveTab}
                  className="space-y-4"
                >
                  <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    {/*<TabsTrigger value="tests">Tests</TabsTrigger>*/}
                    <TabsTrigger value="appointments">Appointments</TabsTrigger>
                    <TabsTrigger value="staff">Staff</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview">
                    <LabOverview laboratory={laboratory} />
                  </TabsContent>

                {/*
                  <TabsContent value="tests">
                    <LabTests />
                  </TabsContent>
                */}

                  <TabsContent value="appointments" className="space-y-6">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle>Appointment Statistics</CardTitle>
                        <CardDescription>Overview of appointments for this laboratory</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {appointmentStats && <AppointmentsStats stats={appointmentStats} />}
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle>Appointments</CardTitle>
                        <CardDescription>
                          Manage and view all appointments for this laboratory
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <AppointmentsFilters
                          filters={appointmentFilters}
                          onFilterChange={handleAppointmentFilterChange}
                          onRefresh={fetchAppointments}
                          isLoading={isLoadingAppointments}
                        />
                        
                        <AppointmentsTable 
                          appointments={appointments as Appointment[]} 
                          isLoading={isLoadingAppointments} 
                        />
                        
                        {pagination && (
                          <AppointmentsPagination
                            pagination={pagination}
                            isLoading={isLoadingAppointments}
                            onPageChange={(page) => handleAppointmentFilterChange('page', page)}
                          />
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="staff">
                    <LabStaff />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md">
              <CardHeader className="pb-3">
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Button variant="outline" className="justify-start" onClick={() => setActiveTab("tests")}>
                    <Beaker className="h-4 w-4 mr-2" />
                    Manage Test Offerings
                  </Button>
                  <Button variant="outline" className="justify-start" onClick={() => setActiveTab("appointments")}>
                    <FileText className="h-4 w-4 mr-2" />
                    View Appointments
                  </Button>
                  {laboratory.status === "active" ? (
                    <Button variant="outline" className="justify-start text-red-600" onClick={() => {
                      router.put(route('labs.update', laboratory.id), {
                        ...laboratory,
                        status: 'inactive',
                        lastUpdated: new Date().toISOString().split('T')[0]
                      })
                    }}>
                      <X className="h-4 w-4 mr-2" />
                      Deactivate Laboratory
                    </Button>
                  ) : (
                    <Button variant="outline" className="justify-start text-green-600" onClick={() => {
                      router.put(route('labs.update', laboratory.id), {
                        ...laboratory,
                        status: 'active',
                        lastUpdated: new Date().toISOString().split('T')[0]
                      })
                    }}>
                      <Check className="h-4 w-4 mr-2" />
                      Activate Laboratory
                    </Button>
                  )}
                  <Button variant="outline" className="justify-start" onClick={() => setIsEditModalOpen(true)}>
                    <EditIcon className="h-4 w-4 mr-2" />
                    Edit Laboratory
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </motion.div>

      <LabFormModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        onSave={handleSaveLab} 
        lab={laboratory} 
      />
    </MainLayout>
  )
}
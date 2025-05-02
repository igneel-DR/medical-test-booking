"use client"

import { useState } from "react"
import { Search, Filter, UserPlus, ChevronDown, FileText, Calendar, Phone, Mail, MapPin, Clock } from "lucide-react"
import MainLayout from "@/layouts/main-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PaginationWithInfo } from "@/components/ui/pagination-with-info"

// Mock patient data
const patients = [
  {
    id: "P12345",
    name: "Alice Johnson",
    age: 34,
    gender: "Female",
    email: "alice.johnson@example.com",
    phone: "+1 (555) 123-4567",
    address: "123 Main St, Anytown, CA 94321",
    lastVisit: "2023-11-10",
    upcomingAppointment: "2023-11-20",
    testCount: 8,
    status: "active",
  },
  {
    id: "P12346",
    name: "Bob Wilson",
    age: 45,
    gender: "Male",
    email: "bob.wilson@example.com",
    phone: "+1 (555) 234-5678",
    address: "456 Oak Ave, Somewhere, CA 94322",
    lastVisit: "2023-11-05",
    upcomingAppointment: "2023-11-25",
    testCount: 12,
    status: "active",
  },
  {
    id: "P12347",
    name: "Carol Brown",
    age: 29,
    gender: "Female",
    email: "carol.brown@example.com",
    phone: "+1 (555) 345-6789",
    address: "789 Pine Rd, Elsewhere, CA 94323",
    lastVisit: "2023-10-20",
    upcomingAppointment: null,
    testCount: 5,
    status: "inactive",
  },
  {
    id: "P12348",
    name: "David Smith",
    age: 52,
    gender: "Male",
    email: "david.smith@example.com",
    phone: "+1 (555) 456-7890",
    address: "101 Maple Dr, Nowhere, CA 94324",
    lastVisit: "2023-11-12",
    upcomingAppointment: "2023-11-22",
    testCount: 15,
    status: "active",
  },
  {
    id: "P12349",
    name: "Emma Davis",
    age: 41,
    gender: "Female",
    email: "emma.davis@example.com",
    phone: "+1 (555) 567-8901",
    address: "202 Cedar Ln, Anywhere, CA 94325",
    lastVisit: "2023-10-30",
    upcomingAppointment: "2023-12-05",
    testCount: 7,
    status: "active",
  },
]

// Mock test history data
const testHistory = [
  {
    id: "T1001",
    patientId: "P12345",
    testName: "Complete Blood Count (CBC)",
    date: "2023-11-10",
    status: "completed",
    doctor: "Dr. Michael Stevens",
    notes: "Normal results",
  },
  {
    id: "T1002",
    patientId: "P12345",
    testName: "Lipid Profile",
    date: "2023-10-15",
    status: "completed",
    doctor: "Dr. Sarah Johnson",
    notes: "Cholesterol slightly elevated",
  },
  {
    id: "T1003",
    patientId: "P12345",
    testName: "Thyroid Function Test",
    date: "2023-09-20",
    status: "completed",
    doctor: "Dr. Michael Stevens",
    notes: "Normal thyroid function",
  },
]

// Mock appointment history data
const appointmentHistory = [
  {
    id: "A2001",
    patientId: "P12345",
    date: "2023-11-10",
    time: "10:30 AM",
    testName: "Complete Blood Count (CBC)",
    status: "completed",
  },
  {
    id: "A2002",
    patientId: "P12345",
    date: "2023-10-15",
    time: "09:15 AM",
    testName: "Lipid Profile",
    status: "completed",
  },
  {
    id: "A2003",
    patientId: "P12345",
    date: "2023-11-20",
    time: "11:00 AM",
    testName: "Glucose Test",
    status: "scheduled",
  },
]

export default function PatientsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedPatient, setSelectedPatient] = useState<(typeof patients)[0] | null>(null)
  const [isPatientDetailsOpen, setIsPatientDetailsOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(false)

  const itemsPerPage = 10
  const totalItems = patients.length
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems)
  const currentItems = patients.slice(startIndex, endIndex)

  // Filter patients based on search query and status filter
  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.phone.includes(searchQuery)

    const matchesStatus = statusFilter === "all" || patient.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handlePatientClick = (patient: (typeof patients)[0]) => {
    setSelectedPatient(patient)
    setIsPatientDetailsOpen(true)
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Patients</h1>
            <p className="text-muted-foreground mt-1">Manage and view patient information</p>
          </div>
          <Button className="sm:self-end">
            <UserPlus className="mr-2 h-4 w-4" />
            Add New Patient
          </Button>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
              <div className="relative w-full sm:max-w-sm">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search patients by name, ID, email..."
                  className="pl-8 w-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setIsFiltersExpanded(!isFiltersExpanded)}>
                  <Filter className="mr-2 h-4 w-4" />
                  Filters
                  <ChevronDown
                    className={`ml-2 h-4 w-4 transition-transform ${isFiltersExpanded ? "rotate-180" : ""}`}
                  />
                </Button>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isFiltersExpanded && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Genders</SelectItem>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>

                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Age Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ages</SelectItem>
                    <SelectItem value="0-18">0-18</SelectItem>
                    <SelectItem value="19-35">19-35</SelectItem>
                    <SelectItem value="36-50">36-50</SelectItem>
                    <SelectItem value="51+">51+</SelectItem>
                  </SelectContent>
                </Select>

                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Last Visit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Time</SelectItem>
                    <SelectItem value="week">Last Week</SelectItem>
                    <SelectItem value="month">Last Month</SelectItem>
                    <SelectItem value="quarter">Last 3 Months</SelectItem>
                    <SelectItem value="year">Last Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardHeader>

          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden md:table-cell">Age/Gender</TableHead>
                    <TableHead className="hidden lg:table-cell">Contact</TableHead>
                    <TableHead className="hidden md:table-cell">Last Visit</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPatients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                        No patients found matching your criteria
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPatients.map((patient) => (
                      <TableRow
                        key={patient.id}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => handlePatientClick(patient)}
                      >
                        <TableCell>{patient.id}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage
                                src={`/placeholder.svg?height=32&width=32&text=${patient.name.charAt(0)}`}
                                alt={patient.name}
                              />
                              <AvatarFallback>{patient.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{patient.name}</p>
                              <p className="text-xs text-muted-foreground md:hidden">
                                {patient.age} • {patient.gender}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          {patient.age} • {patient.gender}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <div className="space-y-1">
                            <p className="text-xs flex items-center">
                              <Phone className="mr-1 h-3 w-3" />
                              {patient.phone}
                            </p>
                            <p className="text-xs flex items-center">
                              <Mail className="mr-1 h-3 w-3" />
                              {patient.email}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          {new Date(patient.lastVisit).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant={patient.status === "active" ? "success" : "outline"}>
                            {patient.status === "active" ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>

          <CardFooter>
            <PaginationWithInfo
                currentPage={currentPage}
                lastPage={totalPages}
                total={totalItems}
                from={startIndex + 1}
                to={endIndex}
                onPageChange={setCurrentPage}
                itemsName="patients"
            />
          </CardFooter>
        </Card>
      </div>

      {/* Patient Details Dialog */}
      <Dialog open={isPatientDetailsOpen} onOpenChange={setIsPatientDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedPatient && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage
                      src={`/placeholder.svg?height=40&width=40&text=${selectedPatient.name.charAt(0)}`}
                      alt={selectedPatient.name}
                    />
                    <AvatarFallback>{selectedPatient.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  {selectedPatient.name}
                  <Badge variant={selectedPatient.status === "active" ? "success" : "outline"} className="ml-2">
                    {selectedPatient.status === "active" ? "Active" : "Inactive"}
                  </Badge>
                </DialogTitle>
                <DialogDescription>Patient ID: {selectedPatient.id}</DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Age</p>
                        <p>{selectedPatient.age} years</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Gender</p>
                        <p>{selectedPatient.gender}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Contact Information</p>
                      <div className="space-y-2 mt-1">
                        <p className="flex items-center">
                          <Phone className="mr-2 h-4 w-4 text-muted-foreground" />
                          {selectedPatient.phone}
                        </p>
                        <p className="flex items-center">
                          <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                          {selectedPatient.email}
                        </p>
                        <p className="flex items-start">
                          <MapPin className="mr-2 h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                          {selectedPatient.address}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Last Visit</p>
                        <p>{new Date(selectedPatient.lastVisit).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Tests</p>
                        <p>{selectedPatient.testCount}</p>
                      </div>
                    </div>

                    {selectedPatient.upcomingAppointment && (
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Upcoming Appointment</p>
                        <p className="flex items-center text-primary">
                          <Calendar className="mr-2 h-4 w-4" />
                          {new Date(selectedPatient.upcomingAppointment).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <div className="space-y-6">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center justify-between">
                        <span>Quick Actions</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-3">
                        <Button className="w-full">
                          <Calendar className="mr-2 h-4 w-4" />
                          Schedule Test
                        </Button>
                        <Button variant="outline" className="w-full">
                          <FileText className="mr-2 h-4 w-4" />
                          View Reports
                        </Button>
                        <Button variant="outline" className="w-full">
                          <Mail className="mr-2 h-4 w-4" />
                          Send Message
                        </Button>
                        <Button variant="outline" className="w-full">
                          <UserPlus className="mr-2 h-4 w-4" />
                          Edit Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle>Notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground italic">No notes available for this patient.</p>
                    </CardContent>
                  </Card>
                </div>
              </div>

              <Tabs defaultValue="tests" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="tests">Test History</TabsTrigger>
                  <TabsTrigger value="appointments">Appointment History</TabsTrigger>
                </TabsList>

                <TabsContent value="tests" className="mt-4">
                  <Card>
                    <CardContent className="pt-6">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Test ID</TableHead>
                            <TableHead>Test Name</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Doctor</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Notes</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {testHistory.map((test) => (
                            <TableRow key={test.id}>
                              <TableCell>{test.id}</TableCell>
                              <TableCell>{test.testName}</TableCell>
                              <TableCell>{new Date(test.date).toLocaleDateString()}</TableCell>
                              <TableCell>{test.doctor}</TableCell>
                              <TableCell>
                                <Badge variant={test.status === "completed" ? "success" : "outline"}>
                                  {test.status === "completed" ? "Completed" : "Pending"}
                                </Badge>
                              </TableCell>
                              <TableCell>{test.notes}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="appointments" className="mt-4">
                  <Card>
                    <CardContent className="pt-6">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Appointment ID</TableHead>
                            <TableHead>Date & Time</TableHead>
                            <TableHead>Test</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {appointmentHistory.map((appointment) => (
                            <TableRow key={appointment.id}>
                              <TableCell>{appointment.id}</TableCell>
                              <TableCell>
                                <div className="space-y-1">
                                  <p>{new Date(appointment.date).toLocaleDateString()}</p>
                                  <p className="text-xs text-muted-foreground flex items-center">
                                    <Clock className="mr-1 h-3 w-3" />
                                    {appointment.time}
                                  </p>
                                </div>
                              </TableCell>
                              <TableCell>{appointment.testName}</TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    appointment.status === "completed"
                                      ? "success"
                                      : appointment.status === "scheduled"
                                        ? "outline"
                                        : "default"
                                  }
                                >
                                  {appointment.status === "completed"
                                    ? "Completed"
                                    : appointment.status === "scheduled"
                                      ? "Scheduled"
                                      : "Cancelled"}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsPatientDetailsOpen(false)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </MainLayout>
  )
}


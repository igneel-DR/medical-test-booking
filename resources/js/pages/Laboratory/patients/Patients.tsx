"use client"

import { useState, useEffect } from "react"
import { Search, Filter, UserPlus, ChevronDown, Phone, Mail } from "lucide-react"
import MainLayout from "@/layouts/main-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { PaginationWithInfo } from "@/components/ui/pagination-with-info"
import { usePage } from "@inertiajs/react"

export default function PatientsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [genderFilter, setGenderFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(false)
  const [patients, setPatients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const {patients_data} : any = usePage().props;
  
  useEffect(() => {
    if (patients_data) {
      setPatients(patients_data);
    } else {
      setError("Failed to load patients");
      setPatients([]);
    }
    setLoading(false);
  }, [patients_data]);

  const itemsPerPage = 10
  const totalItems = patients?.length || 0
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems)

  // Filter patients based on search query and status filter
  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      (patient.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (patient.id !== undefined && patient.id.toString().includes(searchQuery)) ||
      (patient.email?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (patient.phone || '').includes(searchQuery)

    const matchesStatus = statusFilter === "all" || patient.status === statusFilter
    
    const matchesGender = genderFilter === "all" || 
      (patient.gender?.toLowerCase() || '') === genderFilter.toLowerCase()

    return matchesSearch && matchesStatus && matchesGender
  })

  const handlePatientClick = (patient: any) => {
    window.open(`/laboratory/patients/${patient.id}`, '_blank')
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

        {loading ? (
          <div className="h-24 flex items-center justify-center text-muted-foreground">Loading patients...</div>
        ) : error ? (
          <div className="h-24 flex items-center justify-center text-destructive">{error}</div>
        ) : null}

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
                <Select value={genderFilter} onValueChange={setGenderFilter}>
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
    </MainLayout>
  )
}


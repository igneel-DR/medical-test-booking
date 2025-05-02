import { useState, useEffect } from "react"
import { usePage } from "@inertiajs/react"
import { router } from "@inertiajs/react"
import { motion } from "framer-motion"
import {
  Building,
  Download,
  Plus,
  Search,
  BarChart,
  Grid3X3,
  ArrowUpRight,
  CheckCircle,
  Clock,
  Users,
  Beaker,
  FileText,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { PaginationWithInfo } from "@/components/ui/pagination-with-info"
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog"
import { LabTable } from "@/components/pages/admin/labs/lab-table"
import { LabGrid } from "@/components/pages/admin/labs/lab-grid"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { LabFormModal } from "@/components/pages/admin/labs/lab-form-modal"

import type { Laboratory } from "@/types/laboratory"
import type { BreadcrumbItem } from "@/types"
import AppLayout from "@/layouts/app-layout"
import MainLayout from "@/layouts/main-layout"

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

interface PaginatedResponse {
  data: Laboratory[]
  current_page: number
  last_page: number
  from: number
  to: number
  next_page_url: string | null
  prev_page_url: string | null
  total: number
}

// Mock data for the overview cards
const overviewData = {
  totalLabs: 42,
  activeLabs: 36,
  pendingLabs: 3,
  inactiveLabs: 3,
  totalTests: 1240,
  averageTestsPerLab: 29.5,
  labsGrowth: 12.5,
  testsGrowth: 8.3,
  recentlyAddedLabs: 5,
  topPerformingLabs: [
    { id: 1, name: "MediTest Central", testsCompleted: 342, rating: 4.8 },
    { id: 2, name: "LifeLabs Downtown", testsCompleted: 287, rating: 4.7 },
    { id: 3, name: "HealthCheck Labs", testsCompleted: 253, rating: 4.6 },
  ],
}

export default function ManageLabsPage() {
  const { laboratories } = usePage<{ laboratories: PaginatedResponse }>().props

  const { data: labsData, current_page, last_page, from, to, total } = laboratories

  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [viewMode, setViewMode] = useState<"grid" | "list">("list")
  const [expandedLabs, setExpandedLabs] = useState<number[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingLab, setEditingLab] = useState<Laboratory | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showOverview, setShowOverview] = useState(true)

  // Delete confirmation state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [labToDelete, setLabToDelete] = useState<Laboratory | null>(null)

  // Client-side filtering
  const filteredLabs = labsData.filter((lab) => {
    const matchesSearch =
      lab.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lab.address.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesTab = activeTab === "all" || lab.status === activeTab
    return matchesSearch && matchesTab
  })

  // Simulate loading state for better UX
  useEffect(() => {
    if (searchTerm !== "") {
      setIsLoading(true)
      const timer = setTimeout(() => {
        setIsLoading(false)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [searchTerm])

  const toggleLabExpansion = (labId: number) => {
    if (expandedLabs.includes(labId)) {
      setExpandedLabs(expandedLabs.filter((id) => id !== labId))
    } else {
      setExpandedLabs([...expandedLabs, labId])
    }
  }

  const handleAddLab = () => {
    setEditingLab(null)
    setIsModalOpen(true)
  }

  const handleEditLab = (lab: Laboratory) => {
    setEditingLab(lab)
    setIsModalOpen(true)
  }

  const handleDeleteLab = (lab: Laboratory) => {
    setLabToDelete(lab)
    setIsDeleteDialogOpen(true)
  }

  const confirmDeleteLab = () => {
    if (labToDelete) {
      // In a real app, you would send this to your backend via Inertia
      router.delete(`/admin/labs/${labToDelete.id}`, {
        onSuccess: () => {
          // The lab will be removed from the list when the page refreshes
        },
      })
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingLab(null)
  }
  const handleSaveLab = (lab: Laboratory) => {    
    const labData = {
        ...lab,
        testCategories: lab.testCategories.split(','), 
    };
    
    if (lab.id) {
        router.put(route('labs.update', lab.id), labData, {
            onSuccess: () => {
                setIsModalOpen(false);
                setEditingLab(null);
            }
        });
    } else {
        router.post(route('labs.store'), labData, {
            onSuccess: () => {
                setIsModalOpen(false);
                setEditingLab(null);
            }
        });
    }
  }

  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: "Dashboard",
      href: "/dashboard",
    },
    {
      title: "Manage Labs",
      href: "/admin/labs",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      case "inactive":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
    }
  }

  return (
    <MainLayout>
      <motion.div className="space-y-6" initial="hidden" animate="show" variants={containerVariants}>
        {/* Header Section */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Manage Laboratories</h1>
            <p className="text-muted-foreground">View, add, edit, or remove laboratories from the system</p>
          </div>
          <div className="flex gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Export
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Export laboratory data as CSV</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <Button size="sm" onClick={handleAddLab} className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" />
              Add Laboratory
            </Button>
          </div>
        </motion.div>

        {/* Overview Section */}
        {showOverview && (
          <motion.div variants={itemVariants}>
            <Card className="border-none shadow-md overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950/20 dark:to-indigo-950/20 pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle>Laboratory Overview</CardTitle>
                  <Button variant="ghost" size="sm" onClick={() => setShowOverview(false)} className="h-8 w-8 p-0">
                    <span className="sr-only">Close</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  </Button>
                </div>
                <CardDescription>Key metrics and performance indicators for your laboratory network</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  {/* Total Labs Card */}
                  <Card className="bg-white dark:bg-gray-950 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Total Labs</p>
                          <h3 className="text-2xl font-bold mt-1">{overviewData.totalLabs}</h3>
                        </div>
                        <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-full">
                          <Building className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                      </div>
                      <div className="flex items-center mt-4 text-sm">
                        <Badge
                          variant="outline"
                          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0 flex items-center"
                        >
                          <ArrowUpRight className="h-3 w-3 mr-1" />
                          {overviewData.labsGrowth}%
                        </Badge>
                        <span className="ml-2 text-muted-foreground">from last month</span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Labs by Status */}
                  <Card className="bg-white dark:bg-gray-950 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Labs by Status</p>
                          <div className="flex gap-2 mt-2">
                            <Badge
                              variant="outline"
                              className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
                            >
                              {overviewData.activeLabs} Active
                            </Badge>
                            <Badge
                              variant="outline"
                              className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
                            >
                              {overviewData.pendingLabs} Pending
                            </Badge>
                            <Badge
                              variant="outline"
                              className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0"
                            >
                              {overviewData.inactiveLabs} Inactive
                            </Badge>
                          </div>
                        </div>
                        <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-full">
                          <CheckCircle className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                        </div>
                      </div>
                      <div className="mt-4">
                        <div className="flex justify-between text-xs mb-1">
                          <span>Active</span>
                          <span>{Math.round((overviewData.activeLabs / overviewData.totalLabs) * 100)}%</span>
                        </div>
                        <Progress value={(overviewData.activeLabs / overviewData.totalLabs) * 100} className="h-2" />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Total Tests */}
                  <Card className="bg-white dark:bg-gray-950 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Total Tests</p>
                          <h3 className="text-2xl font-bold mt-1">{overviewData.totalTests}</h3>
                        </div>
                        <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-full">
                          <Beaker className="h-5 w-5 text-green-600 dark:text-green-400" />
                        </div>
                      </div>
                      <div className="flex items-center mt-4 text-sm">
                        <Badge
                          variant="outline"
                          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0 flex items-center"
                        >
                          <ArrowUpRight className="h-3 w-3 mr-1" />
                          {overviewData.testsGrowth}%
                        </Badge>
                        <span className="ml-2 text-muted-foreground">from last month</span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Recently Added */}
                  <Card className="bg-white dark:bg-gray-950 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">Recently Added</p>
                          <h3 className="text-2xl font-bold mt-1">{overviewData.recentlyAddedLabs}</h3>
                        </div>
                        <div className="bg-amber-100 dark:bg-amber-900/30 p-2 rounded-full">
                          <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                        </div>
                      </div>
                      <div className="mt-4 text-sm text-muted-foreground">
                        <p>Average {overviewData.averageTestsPerLab} tests per lab</p>
                        <div className="mt-1 flex items-center">
                          <Users className="h-3 w-3 mr-1" />
                          <span>
                            ~{Math.round((overviewData.totalTests / overviewData.totalLabs) * 3)} patients served daily
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Top Performing Labs */}
                <div className="bg-muted/20 rounded-lg p-4">
                  <h3 className="font-medium mb-3">Top Performing Laboratories</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {overviewData.topPerformingLabs.map((lab, index) => (
                      <div
                        key={lab.id}
                        className="flex items-center gap-3 bg-white dark:bg-gray-900 p-3 rounded-lg shadow-sm"
                      >
                        <div className="flex-shrink-0">
                          <Avatar>
                            <AvatarImage src={`/placeholder.svg?height=40&width=40&text=${lab.name.charAt(0)}`} />
                            <AvatarFallback>{lab.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{lab.name}</p>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <FileText className="h-3 w-3 mr-1" />
                            <span>{lab.testsCompleted} tests</span>
                            <span className="mx-1">•</span>
                            <span>★ {lab.rating}</span>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <span className="sr-only">View details</span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                          >
                            <path d="m9 18 6-6-6-6" />
                          </svg>
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Main Content */}
        <motion.div variants={itemVariants}>
          <Card className="overflow-hidden border-none shadow-md">
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950/20 dark:to-indigo-950/20 p-6 border-b">
              {/* Search and Filters */}
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search laboratories..."
                    className="pl-10 bg-white dark:bg-gray-950"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Locations</SelectItem>
                      <SelectItem value="north">North Region</SelectItem>
                      <SelectItem value="south">South Region</SelectItem>
                      <SelectItem value="east">East Region</SelectItem>
                      <SelectItem value="west">West Region</SelectItem>
                    </SelectContent>
                  </Select>

                  <div className="flex border rounded-md overflow-hidden">
                    <Button
                      variant={viewMode === "list" ? "default" : "ghost"}
                      size="sm"
                      className="rounded-none"
                      onClick={() => setViewMode("list")}
                    >
                      <BarChart className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={viewMode === "grid" ? "default" : "ghost"}
                      size="sm"
                      className="rounded-none"
                      onClick={() => setViewMode("grid")}
                    >
                      <Grid3X3 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
                <TabsList className="bg-white/50 dark:bg-gray-900/50">
                  <TabsTrigger
                    value="all"
                    className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800"
                  >
                    All Labs
                  </TabsTrigger>
                  <TabsTrigger
                    value="active"
                    className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800"
                  >
                    Active
                  </TabsTrigger>
                  <TabsTrigger
                    value="inactive"
                    className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800"
                  >
                    Inactive
                  </TabsTrigger>
                  <TabsTrigger
                    value="pending"
                    className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800"
                  >
                    Pending
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <CardContent className="p-0">
              {viewMode === "list" ? (
                <LabTable
                  labs={filteredLabs}
                  expandedLabs={expandedLabs}
                  onToggleExpand={toggleLabExpansion}
                  onEditLab={handleEditLab}
                  onDeleteLab={handleDeleteLab}
                  isLoading={isLoading}
                />
              ) : (
                <LabGrid
                  labs={filteredLabs}
                  onEditLab={handleEditLab}
                  onDeleteLab={handleDeleteLab}
                  isLoading={isLoading}
                />
              )}

              <PaginationWithInfo
                currentPage={current_page}
                lastPage={last_page}
                total={total}
                from={from}
                to={to}
                itemsName="laboratories"
                visibleItems={filteredLabs.length}
                preserveState={true}
              />
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Lab Form Modal */}
      <LabFormModal isOpen={isModalOpen} onClose={handleCloseModal} onSave={handleSaveLab} lab={editingLab} />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={confirmDeleteLab}
        title="Delete Laboratory"
        description={`Are you sure you want to delete ${labToDelete?.name}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </MainLayout>
  )
}


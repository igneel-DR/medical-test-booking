"use client"

import { useState, useEffect } from "react"
import MainLayout from "@/layouts/main-layout"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  FileTextIcon,
  SearchIcon,
  UploadIcon,
  EyeIcon,
  FilterIcon,
  CheckCircleIcon,
  ClockIcon,
  ActivityIcon,
  AlertTriangle,
  Loader2
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { PaginationWithInfo } from "@/components/ui/pagination-with-info"
import { TestResultModal } from "@/components/pages/laboratory/test-result-modal"
import type { TestResult } from "@/components/pages/laboratory/test-results-summary"
import axios from "axios"
import { toast } from "react-hot-toast"
import { router } from "@inertiajs/react"

export default function TestResultsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterDate, setFilterDate] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedResult, setSelectedResult] = useState<TestResult | null>(null)
  const [isResultModalOpen, setIsResultModalOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [testResults, setTestResults] = useState<TestResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Function to fetch test results from the API
  const fetchTestResults = async () => {
    try {
      setLoading(true)
      const response = await axios.get("/laboratory/results/api")
      setTestResults(response.data)
      setError(null)
    } catch (err: any) {
      console.error("Failed to fetch test results:", err)
      setError(err.response?.data?.message || "Failed to load test results")
      toast.error("Could not load test results. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  // Initial data loading
  useEffect(() => {
    fetchTestResults()
  }, [])

  const filteredResults = testResults.filter((result) => {
    const matchesSearch =
      result.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.testName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDate = filterDate ? result.date === filterDate : true
    const matchesStatus = filterStatus === "all" ? true : result.processingStatus === filterStatus
    return matchesSearch && matchesDate && matchesStatus
  })

  const handleViewResult = (result: TestResult) => {
    setSelectedResult(result)
    setIsResultModalOpen(true)
  }

  // Pagination logic
  const itemsPerPage = 5
  const totalItems = filteredResults.length
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems)
  const currentItems = filteredResults.slice(startIndex, endIndex)

  const getStatusIcon = (status: TestResult["processingStatus"]) => {
    switch (status) {
      case "completed":
        return <CheckCircleIcon className="h-4 w-4 text-green-500" />
      case "pending":
        return <ClockIcon className="h-4 w-4 text-amber-500" />
      case "in_progress":
        return <ActivityIcon className="h-4 w-4 text-blue-500" />
    }
  }

  const handleUploadResults = async (resultId: number) => {
    try {
      // Redirect to upload page with the result ID
      router.visit(`/laboratory/results/create?result_id=${resultId}`)
    } catch (error: any) {
      console.error("Error navigating to upload page:", error)
      toast.error("Could not navigate to upload page. Please try again.")
    }
  }

  const handleContinueProcessing = async (resultId: number) => {
    try {
      const loadingToast = toast.loading("Updating result status...")
      
      // Update the result status to completed
      await axios.patch(`/laboratory/results/${resultId}/update-status`, {
        status: 'completed'
      })
      
      // Update the local state to reflect the change
      setTestResults(prevResults => 
        prevResults.map(result => 
          result.id === resultId 
            ? { ...result, processingStatus: "completed" as TestResult["processingStatus"] }
            : result
        )
      )
      
      toast.dismiss(loadingToast)
      toast.success("Test result has been marked as completed")
      
      // Force a re-fetch of the data to ensure UI is in sync
      await fetchTestResults()
    } catch (error: any) {
      console.error("Error updating test result:", error)
      toast.error(error.response?.data?.message || "Failed to update test result")
    }
  }

  // Render content based on loading and error states
  if (loading) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Loading test results...</p>
        </div>
      </MainLayout>
    )
  }

  if (error) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center h-[60vh]">
          <AlertTriangle className="h-10 w-10 text-destructive mb-4" />
          <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </MainLayout>
    )
  }
  
  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Test Results</h1>
            <p className="text-muted-foreground">View and manage test results for patients</p>
          </div>
          <Button onClick={() => window.location.href = route('lab.results.create')}>
            <UploadIcon className="h-4 w-4 mr-2" />
            Upload New Results
          </Button>
        </div>

        <Card className="border-none shadow-md">
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1">
                <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search results..."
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
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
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
                <TabsTrigger value="completed">Completed</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="in_progress">In Progress</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-4 mt-4">
                {currentItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <FileTextIcon className="h-12 w-12 text-muted-foreground/50 mb-3" />
                    <h3 className="text-lg font-medium">No test results found</h3>
                    <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or search terms</p>
                  </div>
                ) : (
                  currentItems.map((result) => (
                    <div
                      key={result.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{result.patientName}</h4>
                          <Badge
                            variant={
                              result.processingStatus === "completed"
                                ? "success"
                                : result.processingStatus === "pending"
                                  ? "warning"
                                  : "default"
                            }
                            className="flex items-center gap-1"
                          >
                            {getStatusIcon(result.processingStatus)}
                            {result.processingStatus.charAt(0).toUpperCase() + result.processingStatus.slice(1).replace("_", " ")}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{result.testName}</p>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <FileTextIcon className="mr-1 h-3 w-3" />
                          {new Date(result.date).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        {result.processingStatus === "completed" && (
                          <Button size="sm" variant="outline" onClick={() => handleViewResult(result)}>
                            <EyeIcon className="h-4 w-4 mr-1" />
                            View Report
                          </Button>
                        )}

                        {result.processingStatus === "pending" && (
                          <Button size="sm" variant="default" onClick={() => handleUploadResults(result.id)}>
                            <UploadIcon className="h-4 w-4 mr-1" />
                            Upload Results
                          </Button>
                        )}

                        {result.processingStatus === "in_progress" && (
                          <Button size="sm" variant="outline" onClick={() => handleContinueProcessing(result.id)}>
                            Continue Processing
                          </Button>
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
                  itemsName="results"
                />
              </TabsContent>

              <TabsContent value="completed" className="space-y-4 mt-4">
                {currentItems.filter(result => result.processingStatus === "completed").length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <CheckCircleIcon className="h-12 w-12 text-muted-foreground/50 mb-3" />
                    <h3 className="text-lg font-medium">No completed test results</h3>
                    <p className="text-sm text-muted-foreground mt-1">All completed test results will appear here</p>
                  </div>
                ) : (
                  currentItems.filter(result => result.processingStatus === "completed").map((result) => (
                    <div
                      key={result.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{result.patientName}</h4>
                          <Badge variant="success" className="flex items-center gap-1">
                            <CheckCircleIcon className="h-4 w-4 text-green-500" />
                            Completed
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{result.testName}</p>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <FileTextIcon className="mr-1 h-3 w-3" />
                          {new Date(result.date).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <Button size="sm" variant="outline" onClick={() => handleViewResult(result)}>
                          <EyeIcon className="h-4 w-4 mr-1" />
                          View Report
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="pending" className="space-y-4 mt-4">
                {currentItems.filter(result => result.processingStatus === "pending").length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <ClockIcon className="h-12 w-12 text-muted-foreground/50 mb-3" />
                    <h3 className="text-lg font-medium">No pending test results</h3>
                    <p className="text-sm text-muted-foreground mt-1">All pending test results will appear here</p>
                  </div>
                ) : (
                  currentItems.filter(result => result.processingStatus === "pending").map((result) => (
                    <div
                      key={result.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{result.patientName}</h4>
                          <Badge variant="warning" className="flex items-center gap-1">
                            <ClockIcon className="h-4 w-4 text-amber-500" />
                            Pending
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{result.testName}</p>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <FileTextIcon className="mr-1 h-3 w-3" />
                          {new Date(result.date).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <Button size="sm" variant="default" onClick={() => handleUploadResults(result.id)}>
                          <UploadIcon className="h-4 w-4 mr-1" />
                          Upload Results
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="in_progress" className="space-y-4 mt-4">
                {currentItems.filter(result => result.processingStatus === "in_progress").length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <ActivityIcon className="h-12 w-12 text-muted-foreground/50 mb-3" />
                    <h3 className="text-lg font-medium">No in-progress test results</h3>
                    <p className="text-sm text-muted-foreground mt-1">All in-progress test results will appear here</p>
                  </div>
                ) : (
                  currentItems.filter(result => result.processingStatus === "in_progress").map((result) => (
                    <div
                      key={result.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{result.patientName}</h4>
                          <Badge variant="default" className="flex items-center gap-1">
                            <ActivityIcon className="h-4 w-4 text-blue-500" />
                            In Progress
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{result.testName}</p>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <FileTextIcon className="mr-1 h-3 w-3" />
                          {new Date(result.date).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <Button size="sm" variant="outline" onClick={() => handleContinueProcessing(result.id)}>
                          Continue Processing
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {selectedResult && (
        <TestResultModal
          result={selectedResult}
          isOpen={isResultModalOpen}
          onClose={() => setIsResultModalOpen(false)}
        />
      )}
    </MainLayout>
  )
}


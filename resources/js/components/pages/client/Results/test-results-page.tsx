"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, FileTextIcon, DownloadIcon, SearchIcon } from "lucide-react"
import { TestDetailModal } from "./test-detail-modal"
import { router } from '@inertiajs/react'
import { toast } from "sonner"
import axios from "axios"

// Define the interface for a single test result
interface TestResult {
  id: number
  testName: string
  labName: string
  date: string
  status: "normal" | "abnormal"
  doctor: string
  patientName: string
  patientId: string
}

interface TestDetail {
  id: number
  testName: string
  labName: string
  patientName: string
  patientId: string
  collectionDate: string
  reportDate: string
  status: "normal" | "abnormal"
  doctorName: string
  parameters: TestParameter[]
  summary: string
  recommendations: string
  notes: string
}

interface TestParameter {
  id: number
  name: string
  value: string
  unit: string
  referenceRange: string
  status: "normal" | "abnormal" | "critical"
}

interface TestResultsPageProps {
  initialResults: {
    data: TestResult[]
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
  testDetail?: TestDetail | null
}

export default function TestResultsPage({ initialResults = { data: [], current_page: 1, last_page: 1, per_page: 10, total: 0 }, testDetail }: TestResultsPageProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTestId, setSelectedTestId] = useState<number | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(initialResults.current_page)

  // Filter results based on search query
  const filteredResults = initialResults.data.filter(
    (result) => {
      const query = searchQuery.toLowerCase();
      return (
        (result.testName?.toLowerCase() || '').includes(query) ||
        (result.labName?.toLowerCase() || '').includes(query) ||
        (result.doctor?.toLowerCase() || '').includes(query)
      );
    }
  )

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
   
  }

  const handleViewDetails = async (id: number) => {
    setSelectedTestId(id)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedTestId(null)
  }

  const handleDownloadPDF = (id: number) => {
    window.location.href = `/patient/results/${id}/download`
  }

  const handleExportAll = async () => {
    let loadingToastId: string | number | undefined;
    try {
      // Show loading state and store the toast ID
      loadingToastId = toast.loading("Preparing your test results for export...");

      // Make the API call to export all results
      const response = await axios.get('/patient/results/export/all', {
        responseType: 'blob'
      });

      // Create a download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `test-results-${new Date().toISOString().split('T')[0]}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      // Dismiss loading toast and show success message
      toast.dismiss(loadingToastId);
      toast.success("All test results have been exported successfully!");
    } catch (error) {
      // Dismiss loading toast and show error message
      toast.dismiss(loadingToastId);
      console.error("Error exporting test results:", error);
      toast.error("Failed to export test results. Please try again.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Test Results</h1>
        <p className="text-muted-foreground">View and manage your medical test results</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-64">
          <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search results..."
            className="w-full pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline" onClick={handleExportAll}>
          <DownloadIcon className="mr-2 h-4 w-4" />
          Export All Results
        </Button>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All Results</TabsTrigger>
          <TabsTrigger value="normal">Normal</TabsTrigger>
          <TabsTrigger value="abnormal">Abnormal</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="space-y-4 mt-4">
          {filteredResults.map((result) => (
            <ResultCard
              key={result.id}
              result={result}
              onViewDetails={handleViewDetails}
              onDownloadPDF={handleDownloadPDF}
            />
          ))}
        </TabsContent>
        <TabsContent value="normal" className="space-y-4 mt-4">
          {filteredResults
            .filter((result) => result.status === "normal")
            .map((result) => (
              <ResultCard
                key={result.id}
                result={result}
                onViewDetails={handleViewDetails}
                onDownloadPDF={handleDownloadPDF}
              />
            ))}
        </TabsContent>
        <TabsContent value="abnormal" className="space-y-4 mt-4">
          {filteredResults
            .filter((result) => result.status === "abnormal")
            .map((result) => (
              <ResultCard
                key={result.id}
                result={result}
                onViewDetails={handleViewDetails}
                onDownloadPDF={handleDownloadPDF}
              />
            ))}
        </TabsContent>
      </Tabs>

      {filteredResults.length === 0 && (
        <div className="text-center py-10">
          <p className="text-muted-foreground">No test results found</p>
        </div>
      )}

      {/* Pagination Controls */}
      <div className="flex items-center justify-between mt-6">
        <div className="text-sm text-muted-foreground">
          Showing {initialResults.data.length} of {initialResults.total} results
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm">
            Page {currentPage} of {initialResults.last_page}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === initialResults.last_page}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Test Detail Modal */}
      <TestDetailModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        testId={selectedTestId}
        testDetail={testDetail}
      />
    </div>
  )
}

interface ResultCardProps {
  result: TestResult
  onViewDetails: (id: number) => void
  onDownloadPDF: (id: number) => void
}

function ResultCard({ result, onViewDetails, onDownloadPDF }: ResultCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>{result.testName}</CardTitle>
            <CardDescription>{result.labName}</CardDescription>
          </div>
          <Badge
            variant={result.status === "normal" ? "success" : "destructive"}
            className={
              result.status === "normal"
                ? "bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-300 dark:hover:bg-green-900/50"
                : "bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/50"
            }
          >
            {result.status === "normal" ? "Normal" : "Abnormal"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <Label className="text-muted-foreground">Date</Label>
            <div className="flex items-center mt-1 text-foreground">
              <CalendarIcon className="mr-1 h-3 w-3 text-muted-foreground" />
              <span>{new Date(result.date).toLocaleDateString()}</span>
            </div>
          </div>
          <div>
            <Label className="text-muted-foreground">Referring Doctor</Label>
            <div className="mt-1 text-foreground">{result.doctor}</div>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <Button variant="outline" size="sm" onClick={() => onViewDetails(result.id)}>
            <FileTextIcon className="mr-2 h-4 w-4" />
            View Details
          </Button>
          <Button variant="outline" size="sm" onClick={() => onDownloadPDF(result.id)}>
            <DownloadIcon className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

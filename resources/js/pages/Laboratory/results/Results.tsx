"use client"

import { useState } from "react"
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
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { PaginationWithInfo } from "@/components/ui/pagination-with-info"
import { TestResultModal } from "@/components/pages/Laboratory/test-result-modal"
import type { TestResult } from "@/components/pages/Laboratory/test-results-summary"

export default function TestResultsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterDate, setFilterDate] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedResult, setSelectedResult] = useState<TestResult | null>(null)
  const [isResultModalOpen, setIsResultModalOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  // Mock data for test results
  const testResults: TestResult[] = [
    {
      id: 601,
      patientName: "Alice Johnson",
      patientId: "P12345",
      testName: "Complete Blood Count (CBC)",
      date: "2023-11-10",
      status: "completed",
      resultData: {
        Hemoglobin: 14.2,
        "Red Blood Cells": 5.2,
        "White Blood Cells": 7.5,
        Platelets: 250,
        Hematocrit: 42,
        MCV: 88,
        MCH: 29,
        MCHC: 33,
      },
      referenceRanges: {
        Hemoglobin: { min: 13.5, max: 17.5, unit: "g/dL" },
        "Red Blood Cells": { min: 4.5, max: 5.5, unit: "million/μL" },
        "White Blood Cells": { min: 4.5, max: 11.0, unit: "thousand/μL" },
        Platelets: { min: 150, max: 450, unit: "thousand/μL" },
        Hematocrit: { min: 41, max: 50, unit: "%" },
        MCV: { min: 80, max: 100, unit: "fL" },
        MCH: { min: 27, max: 31, unit: "pg" },
        MCHC: { min: 32, max: 36, unit: "g/dL" },
      },
    },
    {
      id: 602,
      patientName: "Bob Wilson",
      patientId: "P12346",
      testName: "Lipid Profile",
      date: "2023-11-11",
      status: "pending",
    },
    {
      id: 603,
      patientName: "Carol Brown",
      patientId: "P12347",
      testName: "Thyroid Function Test",
      date: "2023-11-12",
      status: "completed",
      resultData: {
        TSH: 2.5,
        T3: 120,
        T4: 8.5,
        "Free T4": 1.2,
      },
      referenceRanges: {
        TSH: { min: 0.4, max: 4.0, unit: "mIU/L" },
        T3: { min: 80, max: 200, unit: "ng/dL" },
        T4: { min: 5.0, max: 12.0, unit: "μg/dL" },
        "Free T4": { min: 0.8, max: 1.8, unit: "ng/dL" },
      },
    },
    {
      id: 604,
      patientName: "David Lee",
      patientId: "P12348",
      testName: "Glucose Test",
      date: "2023-11-13",
      status: "in_progress",
    },
    {
      id: 605,
      patientName: "Eva Martinez",
      patientId: "P12349",
      testName: "Liver Function Test",
      date: "2023-11-14",
      status: "pending",
    },
    {
      id: 606,
      patientName: "Frank Thomas",
      patientId: "P12350",
      testName: "Kidney Function Test",
      date: "2023-11-14",
      status: "completed",
      resultData: {
        Creatinine: 0.9,
        BUN: 15,
        eGFR: 95,
        Sodium: 140,
        Potassium: 4.2,
      },
      referenceRanges: {
        Creatinine: { min: 0.6, max: 1.2, unit: "mg/dL" },
        BUN: { min: 7, max: 20, unit: "mg/dL" },
        eGFR: { min: 90, max: 120, unit: "mL/min/1.73m²" },
        Sodium: { min: 135, max: 145, unit: "mmol/L" },
        Potassium: { min: 3.5, max: 5.0, unit: "mmol/L" },
      },
    },
    {
      id: 607,
      patientName: "Grace Kim",
      patientId: "P12351",
      testName: "Electrolyte Panel",
      date: "2023-11-15",
      status: "in_progress",
    },
    {
      id: 608,
      patientName: "Henry Garcia",
      patientId: "P12352",
      testName: "Vitamin D Test",
      date: "2023-11-15",
      status: "pending",
    },
  ]

  const filteredResults = testResults.filter((result) => {
    const matchesSearch =
      result.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.testName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDate = filterDate ? result.date === filterDate : true
    const matchesStatus = filterStatus === "all" ? true : result.status === filterStatus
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

  const getStatusIcon = (status: TestResult["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircleIcon className="h-4 w-4 text-green-500" />
      case "pending":
        return <ClockIcon className="h-4 w-4 text-amber-500" />
      case "in_progress":
        return <ActivityIcon className="h-4 w-4 text-blue-500" />
    }
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Test Results</h1>
            <p className="text-muted-foreground">View and manage test results for patients</p>
          </div>
          <Button>Upload New Results</Button>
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
                              result.status === "completed"
                                ? "success"
                                : result.status === "pending"
                                  ? "warning"
                                  : "default"
                            }
                            className="flex items-center gap-1"
                          >
                            {getStatusIcon(result.status)}
                            {result.status.charAt(0).toUpperCase() + result.status.slice(1).replace("_", " ")}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{result.testName}</p>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <FileTextIcon className="mr-1 h-3 w-3" />
                          {new Date(result.date).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        {result.status === "completed" && (
                          <Button size="sm" variant="outline" onClick={() => handleViewResult(result)}>
                            <EyeIcon className="h-4 w-4 mr-1" />
                            View Report
                          </Button>
                        )}

                        {result.status === "pending" && (
                          <Button size="sm" variant="default">
                            <UploadIcon className="h-4 w-4 mr-1" />
                            Upload Results
                          </Button>
                        )}

                        {result.status === "in_progress" && (
                          <Button size="sm" variant="outline">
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
                {/* Similar content for completed results */}
              </TabsContent>

              <TabsContent value="pending" className="space-y-4 mt-4">
                {/* Similar content for pending results */}
              </TabsContent>

              <TabsContent value="in_progress" className="space-y-4 mt-4">
                {/* Similar content for in-progress results */}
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


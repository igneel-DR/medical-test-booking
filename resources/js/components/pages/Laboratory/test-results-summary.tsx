"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileTextIcon, UploadIcon, EyeIcon, CheckCircleIcon, ClockIcon, ActivityIcon } from "lucide-react"
import { TestResultModal } from "./test-result-modal"
import {Link} from "@inertiajs/react"

export interface TestResult {
  id: number
  patientName: string
  patientId: string
  testName: string
  date: string
  status: "normal" | "abnormal"
  resultData?: Record<string, any>
  referenceRanges?: Record<string, { min: number; max: number; unit: string }>
  processingStatus: "completed" | "pending" | "in_progress"
}

interface TestResultsSummaryProps {
  results: TestResult[]
}

export function TestResultsSummary({ results }: TestResultsSummaryProps) {
  const [selectedResult, setSelectedResult] = useState<TestResult | null>(null)
  const [isResultModalOpen, setIsResultModalOpen] = useState(false)

  const handleViewResult = (result: TestResult) => {
    setSelectedResult(result)
    setIsResultModalOpen(true)
  }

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
    <>
      <Card className="border-none shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Test Results</CardTitle>
              <CardDescription>Latest test results that need attention</CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/laboratory/results">View All</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {results.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <FileTextIcon className="h-12 w-12 text-muted-foreground/50 mb-3" />
                <h3 className="text-lg font-medium">No test results</h3>
                <p className="text-sm text-muted-foreground mt-1">Test results will appear here when available</p>
              </div>
            ) : (
              results.map((result) => (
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
          </div>
        </CardContent>
      </Card>

      {selectedResult && (
        <TestResultModal
          result={selectedResult}
          isOpen={isResultModalOpen}
          onClose={() => setIsResultModalOpen(false)}
        />
      )}
    </>
  )
}


import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FileTextIcon, PrinterIcon, DownloadIcon, ShareIcon } from "lucide-react"
import type { TestResult } from "./test-results-summary"

interface TestResultModalProps {
  result: TestResult
  isOpen: boolean
  onClose: () => void
}

export function TestResultModal({ result, isOpen, onClose }: TestResultModalProps) {
  // Mock result data if not provided
  const resultData = result.resultData || {
    Hemoglobin: 14.2,
    "Red Blood Cells": 5.2,
    "White Blood Cells": 7.5,
    Platelets: 250,
    Hematocrit: 42,
    MCV: 88,
    MCH: 29,
    MCHC: 33,
  }

  const referenceRanges = result.referenceRanges || {
    Hemoglobin: { min: 13.5, max: 17.5, unit: "g/dL" },
    "Red Blood Cells": { min: 4.5, max: 5.5, unit: "million/μL" },
    "White Blood Cells": { min: 4.5, max: 11.0, unit: "thousand/μL" },
    Platelets: { min: 150, max: 450, unit: "thousand/μL" },
    Hematocrit: { min: 41, max: 50, unit: "%" },
    MCV: { min: 80, max: 100, unit: "fL" },
    MCH: { min: 27, max: 31, unit: "pg" },
    MCHC: { min: 32, max: 36, unit: "g/dL" },
  }

  const isAbnormal = (test: string, value: number) => {
    const range = referenceRanges[test]
    if (!range) return false
    return value < range.min || value > range.max
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Test Result Report</DialogTitle>
          <DialogDescription>
            {result.testName} for {result.patientName} ({result.patientId})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="font-semibold text-lg">{result.testName}</h3>
              <p className="text-sm text-muted-foreground">Date: {new Date(result.date).toLocaleDateString()}</p>
            </div>

            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline">
                <PrinterIcon className="h-4 w-4 mr-1" />
                Print
              </Button>
              <Button size="sm" variant="outline">
                <DownloadIcon className="h-4 w-4 mr-1" />
                Download
              </Button>
            </div>
          </div>

          <div className="rounded-md border">
            <div className="bg-muted px-4 py-2 rounded-t-md">
              <div className="grid grid-cols-4 text-sm font-medium">
                <div>Test</div>
                <div>Result</div>
                <div>Reference Range</div>
                <div>Status</div>
              </div>
            </div>

            <div className="divide-y">
              {Object.entries(resultData).map(([test, value]) => {
                const range = referenceRanges[test]
                const abnormal = isAbnormal(test, value as number)

                return (
                  <div key={test} className="grid grid-cols-4 px-4 py-3 text-sm">
                    <div className="font-medium">{test}</div>
                    <div>
                      {value} {range?.unit}
                    </div>
                    <div className="text-muted-foreground">
                      {range ? `${range.min} - ${range.max} ${range.unit}` : "N/A"}
                    </div>
                    <div>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          abnormal
                            ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                            : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                        }`}
                      >
                        {abnormal ? "Abnormal" : "Normal"}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="rounded-md bg-muted p-3">
            <div className="flex gap-2">
              <FileTextIcon className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Notes</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Results have been verified and validated. No significant abnormalities detected.
                </p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" className="sm:w-auto w-full">
            <ShareIcon className="h-4 w-4 mr-1" />
            Share with Doctor
          </Button>
          <Button className="sm:w-auto w-full">Send to Patient</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}


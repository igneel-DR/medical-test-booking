import { CalendarDays, FileText, X, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"

interface TestParameter {
  name: string
  value: string
  range: string
  status: "normal" | "high" | "low"
}

interface TestDetails {
  parameters: TestParameter[]
  summary: string
  doctor: string
  recommendations: string
}

interface TestHistoryItem {
  id: number
  testName: string
  labName: string
  date: string
  status: "completed" | "pending" | "cancelled"
  result: "normal" | "abnormal"
  reportUrl: string
  details: TestDetails
}

interface TestResultModalProps {
  open: boolean
  onClose: () => void
  testResult: TestHistoryItem | null
}

export default function TestResultModal({ open, onClose, testResult }: TestResultModalProps) {
  if (!testResult) return null

  return (
    <Modal open={open} onClose={onClose} className="max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">{testResult.testName} Results</h2>

      </div>

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center">
          <CalendarDays className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>{new Date(testResult.date).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center">
          <FileText className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>{testResult.labName}</span>
        </div>
        <div
          className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${
            testResult.result === "normal" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
          }`}
        >
          {testResult.result === "normal" ? "Normal" : "Abnormal"}
        </div>
      </div>

      <div className="mb-6 rounded-md border p-4">
        <h3 className="mb-2 font-medium">Summary</h3>
        <p>{testResult.details.summary}</p>
      </div>

      <div className="mb-6">
        <h3 className="mb-4 font-medium">Test Parameters</h3>
        <div className="overflow-hidden rounded-md border">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="p-3 text-left font-medium">Parameter</th>
                <th className="p-3 text-left font-medium">Value</th>
                <th className="p-3 text-left font-medium">Reference Range</th>
                <th className="p-3 text-left font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {testResult.details.parameters.map((param, index) => (
                <tr key={index} className="bg-card">
                  <td className="p-3">{param.name}</td>
                  <td className="p-3 font-medium">{param.value}</td>
                  <td className="p-3 text-muted-foreground">{param.range}</td>
                  <td className="p-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                        param.status === "normal" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      }`}
                    >
                      {param.status === "normal" ? "Normal" : param.status === "high" ? "High" : "Low"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mb-6 rounded-md border p-4">
        <h3 className="mb-2 font-medium">Doctor's Recommendations</h3>
        <p>{testResult.details.recommendations}</p>
        <p className="mt-2 text-sm text-muted-foreground">Reviewed by: {testResult.details.doctor}</p>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" asChild>
          <a href={testResult.reportUrl} target="_blank" rel="noopener noreferrer">
            <Download className="mr-2 h-4 w-4" />
            Download Full Report
          </a>
        </Button>
        <Button onClick={onClose}>Close</Button>
      </div>
    </Modal>
  )
}


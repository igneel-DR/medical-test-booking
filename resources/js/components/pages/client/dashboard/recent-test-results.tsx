import { CalendarDays, FileText, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface TestHistoryItem {
  id: number
  testName: string
  labName: string
  date: string
  status: "completed" | "pending" | "cancelled"
  result: "normal" | "abnormal"
  reportUrl: string
}

interface RecentTestResultsProps {
  testResults: TestHistoryItem[]
  onViewAllResults: () => void
}

export default function RecentTestResults({ testResults, onViewAllResults }: RecentTestResultsProps) {
  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg">Recent Test Results</h3>
          <FileText className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="mt-4 space-y-4">
          {testResults.slice(0, 3).map((test) => (
            <div key={test.id} className="flex items-start gap-4 pb-4 border-b last:border-0">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full ${
                  test.result === "normal" ? "bg-green-100" : "bg-red-100"
                }`}
              >
                <FileText className={`h-5 w-5 ${test.result === "normal" ? "text-green-600" : "text-red-600"}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{test.testName}</p>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      test.result === "normal" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}
                  >
                    {test.result === "normal" ? "Normal" : "Abnormal"}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{test.labName}</p>
                <div className="mt-2 flex items-center text-sm text-muted-foreground">
                  <CalendarDays className="mr-1 h-3 w-3" />
                  <span>{new Date(test.date).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <Button variant="outline" className="w-full mt-4" onClick={onViewAllResults}>
          View All Results
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}


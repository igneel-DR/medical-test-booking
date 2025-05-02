import { FileText, CalendarDays, Check, AlertCircle } from "lucide-react"

interface QuickStatsProps {
  totalTests: number
  upcomingTests: number
  normalResults: number
  abnormalResults: number
}

export default function QuickStats({ totalTests, upcomingTests, normalResults, abnormalResults }: QuickStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <div className="rounded-xl bg-card p-6 shadow-sm border">
        <div className="flex items-center gap-2">
          <div className="rounded-full bg-blue-100 p-2 text-blue-600">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Tests</p>
            <p className="text-2xl font-bold">{totalTests}</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-card p-6 shadow-sm border">
        <div className="flex items-center gap-2">
          <div className="rounded-full bg-purple-100 p-2 text-purple-600">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Upcoming</p>
            <p className="text-2xl font-bold">{upcomingTests}</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-card p-6 shadow-sm border">
        <div className="flex items-center gap-2">
          <div className="rounded-full bg-green-100 p-2 text-green-600">
            <Check className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Normal</p>
            <p className="text-2xl font-bold">{normalResults}</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-card p-6 shadow-sm border">
        <div className="flex items-center gap-2">
          <div className="rounded-full bg-red-100 p-2 text-red-600">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Abnormal</p>
            <p className="text-2xl font-bold">{abnormalResults}</p>
          </div>
        </div>
      </div>
    </div>
  )
}


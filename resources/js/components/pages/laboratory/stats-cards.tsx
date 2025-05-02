import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarIcon, ClockIcon, FileTextIcon, UserIcon, TrendingUpIcon } from "lucide-react"

interface StatsCardsProps {
  stats: {
    totalAppointments: number
    appointmentsTrend: number
    pendingResults: number
    testsConducted: number
    testsTrend: number
    newPatients: number
    patientsTrend: number
  }
}

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="overflow-hidden border-none shadow-md bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/20 dark:to-background">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Appointments</CardTitle>
          <div className="h-8 w-8 rounded-full bg-blue-100 p-1.5 dark:bg-blue-900">
            <CalendarIcon className="h-full w-full text-blue-700 dark:text-blue-300" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalAppointments}</div>
          <div className="flex items-center text-xs text-muted-foreground mt-1">
            <TrendingUpIcon className="mr-1 h-3 w-3 text-green-500" />
            <span className="text-green-500 font-medium">{stats.appointmentsTrend}%</span>
            <span className="ml-1">from last month</span>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-none shadow-md bg-gradient-to-br from-amber-50 to-white dark:from-amber-950/20 dark:to-background">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pending Results</CardTitle>
          <div className="h-8 w-8 rounded-full bg-amber-100 p-1.5 dark:bg-amber-900">
            <ClockIcon className="h-full w-full text-amber-700 dark:text-amber-300" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.pendingResults}</div>
          <p className="text-xs text-muted-foreground mt-1">Awaiting processing</p>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-none shadow-md bg-gradient-to-br from-green-50 to-white dark:from-green-950/20 dark:to-background">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Tests Conducted</CardTitle>
          <div className="h-8 w-8 rounded-full bg-green-100 p-1.5 dark:bg-green-900">
            <FileTextIcon className="h-full w-full text-green-700 dark:text-green-300" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.testsConducted}</div>
          <div className="flex items-center text-xs text-muted-foreground mt-1">
            <TrendingUpIcon className="mr-1 h-3 w-3 text-green-500" />
            <span className="text-green-500 font-medium">{stats.testsTrend}%</span>
            <span className="ml-1">this month</span>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-none shadow-md bg-gradient-to-br from-purple-50 to-white dark:from-purple-950/20 dark:to-background">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">New Patients</CardTitle>
          <div className="h-8 w-8 rounded-full bg-purple-100 p-1.5 dark:bg-purple-900">
            <UserIcon className="h-full w-full text-purple-700 dark:text-purple-300" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.newPatients}</div>
          <div className="flex items-center text-xs text-muted-foreground mt-1">
            <TrendingUpIcon className="mr-1 h-3 w-3 text-green-500" />
            <span className="text-green-500 font-medium">{stats.patientsTrend}%</span>
            <span className="ml-1">this week</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


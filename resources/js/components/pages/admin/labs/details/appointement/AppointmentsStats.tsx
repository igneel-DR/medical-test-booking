import { Card, CardContent } from "@/components/ui/card"

interface AppointmentStats {
  total: number
  pending: number
  confirmed: number
  completed: number
  cancelled: number
  today: number
}

interface AppointmentsStatsProps {
  stats: AppointmentStats
}

export const AppointmentsStats = ({ stats }: AppointmentsStatsProps) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col items-center">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="text-2xl font-bold">{stats.total}</span>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col items-center">
            <span className="text-sm text-muted-foreground">Pending</span>
            <span className="text-2xl font-bold">{stats.pending}</span>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col items-center">
            <span className="text-sm text-muted-foreground">Confirmed</span>
            <span className="text-2xl font-bold">{stats.confirmed}</span>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col items-center">
            <span className="text-sm text-muted-foreground">Completed</span>
            <span className="text-2xl font-bold">{stats.completed}</span>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col items-center">
            <span className="text-sm text-muted-foreground">Cancelled</span>
            <span className="text-2xl font-bold">{stats.cancelled}</span>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col items-center">
            <span className="text-sm text-muted-foreground">Today</span>
            <span className="text-2xl font-bold">{stats.today}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
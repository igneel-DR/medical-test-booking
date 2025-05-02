import { Card, CardContent } from "@/components/ui/card"
import { Users, UserCheck, UserX, CalendarClock, TrendingUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { User } from "./types"

export interface UserMetricsProps {
  totalUsers: number
  activeUsers: number
  inactiveUsers: number 
  recentUsers: number
  userGrowth: number
}

export function UserMetrics({ 
  totalUsers, 
  activeUsers, 
  inactiveUsers, 
  recentUsers, 
  userGrowth
}: UserMetricsProps) {
  return (
    <>
      {/* Total Users */}
      <Card className="shadow-sm hover:shadow-md transition-all">
        <CardContent className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Users</p>
              <h3 className="text-2xl font-bold mt-2">{totalUsers}</h3>
            </div>
            <div className="h-9 w-9 bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center rounded-full">
              <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <Badge className="gap-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0">
              <TrendingUp className="h-3 w-3" />
              {userGrowth}%
            </Badge>
            <span className="ml-2 text-muted-foreground">from last month</span>
          </div>
        </CardContent>
      </Card>

      {/* Active Users */}
      <Card className="shadow-sm hover:shadow-md transition-all">
        <CardContent className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Active Users</p>
              <h3 className="text-2xl font-bold mt-2">{activeUsers}</h3>
            </div>
            <div className="h-9 w-9 bg-green-100 dark:bg-green-900/30 flex items-center justify-center rounded-full">
              <UserCheck className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <div className="bg-muted text-foreground text-xs px-2 py-1 rounded">
              {totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0}% of total
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inactive Users */}
      <Card className="shadow-sm hover:shadow-md transition-all">
        <CardContent className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Inactive Users</p>
              <h3 className="text-2xl font-bold mt-2">{inactiveUsers}</h3>
            </div>
            <div className="h-9 w-9 bg-red-100 dark:bg-red-900/30 flex items-center justify-center rounded-full">
              <UserX className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <div className="bg-muted text-foreground text-xs px-2 py-1 rounded">
              {totalUsers > 0 ? Math.round((inactiveUsers / totalUsers) * 100) : 0}% of total
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Users */}
      <Card className="shadow-sm hover:shadow-md transition-all">
        <CardContent className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Recent Users</p>
              <h3 className="text-2xl font-bold mt-2">{recentUsers}</h3>
            </div>
            <div className="h-9 w-9 bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center rounded-full">
              <CalendarClock className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <span className="text-muted-foreground">Added in the last 30 days</span>
              </div>
            </CardContent>
          </Card>
    </>
  )
}


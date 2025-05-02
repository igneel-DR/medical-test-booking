import { JSX, useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { User } from "./types"

interface UserActivityChartProps {
  users: User[]
}

interface ActivityData {
  name: string
  active: number
  inactive: number
}

export function UserActivityChart({ users }: UserActivityChartProps): JSX.Element {
  const [timeRange, setTimeRange] = useState<string>("week")

  // Mock data for user activity
  const weeklyData: ActivityData[] = [
    { name: "Mon", active: 24, inactive: 5 },
    { name: "Tue", active: 30, inactive: 8 },
    { name: "Wed", active: 28, inactive: 7 },
    { name: "Thu", active: 32, inactive: 6 },
    { name: "Fri", active: 35, inactive: 5 },
    { name: "Sat", active: 22, inactive: 3 },
    { name: "Sun", active: 18, inactive: 2 },
  ]

  const monthlyData: ActivityData[] = [
    { name: "Week 1", active: 120, inactive: 25 },
    { name: "Week 2", active: 145, inactive: 30 },
    { name: "Week 3", active: 135, inactive: 28 },
    { name: "Week 4", active: 150, inactive: 22 },
  ]

  const yearlyData: ActivityData[] = [
    { name: "Jan", active: 150, inactive: 30 },
    { name: "Feb", active: 160, inactive: 35 },
    { name: "Mar", active: 170, inactive: 32 },
    { name: "Apr", active: 180, inactive: 28 },
    { name: "May", active: 190, inactive: 25 },
    { name: "Jun", active: 200, inactive: 20 },
    { name: "Jul", active: 210, inactive: 18 },
    { name: "Aug", active: 220, inactive: 15 },
    { name: "Sep", active: 230, inactive: 12 },
    { name: "Oct", active: 240, inactive: 10 },
    { name: "Nov", active: 250, inactive: 8 },
    { name: "Dec", active: 260, inactive: 5 },
  ]

  const getChartData = (): ActivityData[] => {
    switch (timeRange) {
      case "week":
        return weeklyData
      case "month":
        return monthlyData
      case "year":
        return yearlyData
      default:
        return weeklyData
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="space-y-1">
            <CardTitle>User Activity</CardTitle>
            <CardDescription>Active vs. inactive users over time</CardDescription>
          </div>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Week</SelectItem>
              <SelectItem value="month">Month</SelectItem>
              <SelectItem value="year">Year</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              active: {
                label: "Active Users",
                color: "hsl(var(--chart-1))",
              },
              inactive: {
                label: "Inactive Users",
                color: "hsl(var(--chart-2))",
              },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getChartData()} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={<ChartTooltipContent />} />
                <Bar dataKey="active" fill="var(--color-active)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="inactive" fill="var(--color-inactive)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </motion.div>
  )
}


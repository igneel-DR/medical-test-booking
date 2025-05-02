import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import type { User } from "./types"
import { JSX } from "react"

interface UserGrowthChartProps {
  users: User[]
}

interface GrowthData {
  name: string
  users: number
}

export function UserGrowthChart({ users }: UserGrowthChartProps): JSX.Element {
  // Mock data for user growth
  const data: GrowthData[] = [
    { name: "Jan", users: 100 },
    { name: "Feb", users: 120 },
    { name: "Mar", users: 150 },
    { name: "Apr", users: 180 },
    { name: "May", users: 220 },
    { name: "Jun", users: 270 },
    { name: "Jul", users: 310 },
    { name: "Aug", users: 350 },
    { name: "Sep", users: 400 },
    { name: "Oct", users: 450 },
    { name: "Nov", users: 500 },
    { name: "Dec", users: users.length },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>User Growth</CardTitle>
          <CardDescription>Total users over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              users: {
                label: "Total Users",
                color: "hsl(var(--chart-1))",
              },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="var(--color-users)"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </motion.div>
  )
}


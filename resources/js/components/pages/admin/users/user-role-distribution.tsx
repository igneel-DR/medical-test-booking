import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import type { User } from "./types"
import { JSX } from "react"

interface UserRoleDistributionProps {
  users: User[]
}

export function UserRoleDistribution({ users }: UserRoleDistributionProps): JSX.Element {
  // Calculate role distribution
  const roleCount = {
    patient: users.filter((user) => user.role === "patient").length,
    doctor: users.filter((user) => user.role === "doctor").length,
    laboratory: users.filter((user) => user.role === "laboratory").length,
    medical_assistant: users.filter((user) => user.role === "medical_assistant").length,
  }

  const data = [
    { name: "Patients", value: roleCount.patient, color: "hsl(var(--chart-1))" },
    { name: "Doctors", value: roleCount.doctor, color: "hsl(var(--chart-2))" },
    { name: "Laboratories", value: roleCount.laboratory, color: "hsl(var(--chart-3))" },
    { name: "Medical Assistants", value: roleCount.medical_assistant, color: "hsl(var(--chart-4))" },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Card>
        <CardHeader>
          <CardTitle>User Role Distribution</CardTitle>
          <CardDescription>Breakdown of users by role</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              patient: {
                label: "Patients",
                color: "hsl(var(--chart-1))",
              },
              doctor: {
                label: "Doctors",
                color: "hsl(var(--chart-2))",
              },
              laboratory: {
                label: "Laboratories",
                color: "hsl(var(--chart-3))",
              },
              medical_assistant: {
                label: "Medical Assistants",
                color: "hsl(var(--chart-4))",
              },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>

          <div className="mt-4 grid grid-cols-2 gap-4">
            {data.map((role) => (
              <div key={role.name} className="flex items-center">
                <div className="mr-2 h-3 w-3 rounded-full" style={{ backgroundColor: role.color }} />
                <div className="text-sm">
                  <span className="font-medium">{role.name}:</span> {role.value} (
                  {((role.value / users.length) * 100).toFixed(1)}%)
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}


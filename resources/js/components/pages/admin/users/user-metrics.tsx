import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, UserCheck, UserX, UserCog } from "lucide-react"
import type { User } from "./types"
import { JSX } from "react"

interface UserMetricsProps {
  users: User[]
}

export function UserMetrics({ users }: UserMetricsProps): JSX.Element {
  // Calculate metrics
  const totalUsers = users.length
  const activeUsers = users.filter((user) => user.status === "active").length
  const inactiveUsers = users.filter((user) => user.status === "inactive").length

  // Calculate role counts
  const patientCount = users.filter((user) => user.role === "patient").length
  const doctorCount = users.filter((user) => user.role === "doctor").length
  const labCount = users.filter((user) => user.role === "laboratory").length
  const assistantCount = users.filter((user) => user.role === "medical_assistant").length

  const metrics = [
    {
      title: "Total Users",
      value: totalUsers,
      icon: Users,
      description: `${activeUsers} active, ${inactiveUsers} inactive`,
      color: "text-blue-500",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      title: "Patients",
      value: patientCount,
      icon: UserCheck,
      description: `${Math.round((patientCount / totalUsers) * 100)}% of users`,
      color: "text-green-500",
      bgColor: "bg-green-100 dark:bg-green-900/20",
    },
    {
      title: "Medical Staff",
      value: doctorCount + assistantCount,
      icon: UserCog,
      description: `${doctorCount} doctors, ${assistantCount} assistants`,
      color: "text-purple-500",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
    },
    {
      title: "Laboratories",
      value: labCount,
      icon: UserX,
      description: `${Math.round((labCount / totalUsers) * 100)}% of users`,
      color: "text-amber-500",
      bgColor: "bg-amber-100 dark:bg-amber-900/20",
    },
  ]

  return (
    <>
      {metrics.map((metric, index) => (
        <motion.div
          key={metric.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
              <div className={`${metric.bgColor} p-2 rounded-full`}>
                <metric.icon className={`h-4 w-4 ${metric.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{metric.description}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </>
  )
}


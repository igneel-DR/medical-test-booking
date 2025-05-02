"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"

// Mock data for the chart
const weeklyData = [
  { name: "Mon", tests: 12, appointments: 15 },
  { name: "Tue", tests: 19, appointments: 20 },
  { name: "Wed", tests: 15, appointments: 18 },
  { name: "Thu", tests: 20, appointments: 22 },
  { name: "Fri", tests: 25, appointments: 28 },
  { name: "Sat", tests: 18, appointments: 20 },
  { name: "Sun", tests: 5, appointments: 8 },
]

const monthlyData = [
  { name: "Week 1", tests: 85, appointments: 95 },
  { name: "Week 2", tests: 95, appointments: 105 },
  { name: "Week 3", tests: 90, appointments: 100 },
  { name: "Week 4", tests: 110, appointments: 120 },
]

const yearlyData = [
  { name: "Jan", tests: 320, appointments: 350 },
  { name: "Feb", tests: 350, appointments: 380 },
  { name: "Mar", tests: 370, appointments: 400 },
  { name: "Apr", tests: 390, appointments: 420 },
  { name: "May", tests: 400, appointments: 430 },
  { name: "Jun", tests: 380, appointments: 410 },
  { name: "Jul", tests: 360, appointments: 390 },
  { name: "Aug", tests: 380, appointments: 410 },
  { name: "Sep", tests: 400, appointments: 430 },
  { name: "Oct", tests: 420, appointments: 450 },
  { name: "Nov", tests: 440, appointments: 470 },
  { name: "Dec", tests: 450, appointments: 480 },
]

export function PerformanceChart() {
  return (
    <Card className="border-none shadow-md">
      <CardHeader>
        <CardTitle>Laboratory Performance</CardTitle>
        <CardDescription>Overview of tests conducted and appointments</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="weekly" className="space-y-4">
          <TabsList>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly</TabsTrigger>
          </TabsList>

          <TabsContent value="weekly" className="space-y-4">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--background)",
                      borderColor: "var(--border)",
                      borderRadius: "6px",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="tests"
                    name="Tests Conducted"
                    stroke="var(--primary)"
                    activeDot={{ r: 8 }}
                    strokeWidth={2}
                  />
                  <Line type="monotone" dataKey="appointments" name="Appointments" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="monthly" className="space-y-4">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--background)",
                      borderColor: "var(--border)",
                      borderRadius: "6px",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="tests"
                    name="Tests Conducted"
                    stroke="var(--primary)"
                    activeDot={{ r: 8 }}
                    strokeWidth={2}
                  />
                  <Line type="monotone" dataKey="appointments" name="Appointments" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="yearly" className="space-y-4">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={yearlyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--background)",
                      borderColor: "var(--border)",
                      borderRadius: "6px",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="tests"
                    name="Tests Conducted"
                    stroke="var(--primary)"
                    activeDot={{ r: 8 }}
                    strokeWidth={2}
                  />
                  <Line type="monotone" dataKey="appointments" name="Appointments" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}


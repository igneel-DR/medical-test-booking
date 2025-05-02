import { useEffect, useState } from "react"
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts"

// Mock data for the user growth chart
const mockData = [
  { month: "Jan", patients: 120, doctors: 15, labs: 5 },
  { month: "Feb", patients: 150, doctors: 18, labs: 6 },
  { month: "Mar", patients: 200, doctors: 22, labs: 7 },
  { month: "Apr", patients: 280, doctors: 25, labs: 8 },
  { month: "May", patients: 350, doctors: 30, labs: 10 },
  { month: "Jun", patients: 410, doctors: 34, labs: 12 },
  { month: "Jul", patients: 490, doctors: 38, labs: 14 },
  { month: "Aug", patients: 550, doctors: 42, labs: 15 },
  { month: "Sep", patients: 620, doctors: 45, labs: 17 },
  { month: "Oct", patients: 700, doctors: 48, labs: 19 },
  { month: "Nov", patients: 780, doctors: 52, labs: 21 },
  { month: "Dec", patients: 850, doctors: 55, labs: 23 },
]

export function UserGrowthChart() {
  const [isMounted, setIsMounted] = useState(false)

  // Prevent hydration errors with SSR
  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) {
    return <div className="flex h-[300px] items-center justify-center">Loading chart...</div>
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={mockData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip
          contentStyle={{
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            borderRadius: "6px",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
            border: "none",
          }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="patients"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
          animationDuration={1500}
        />
        <Line
          type="monotone"
          dataKey="doctors"
          stroke="#10b981"
          strokeWidth={2}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
          animationDuration={1500}
          animationBegin={300}
        />
        <Line
          type="monotone"
          dataKey="labs"
          stroke="#8b5cf6"
          strokeWidth={2}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
          animationDuration={1500}
          animationBegin={600}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}


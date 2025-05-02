import { useEffect, useState } from "react"
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts"

// Type definitions for the component props and data
interface UserGrowthDataItem {
  month: string
  patients: number
  doctors: number
  labs: number
}

interface UserGrowthChartProps {
  data: UserGrowthDataItem[]
}

export function UserGrowthChart({ data }: UserGrowthChartProps) {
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
      <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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


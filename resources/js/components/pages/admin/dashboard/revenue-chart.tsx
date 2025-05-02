import { useEffect, useState } from "react"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"

// Mock data for the revenue chart
const mockData = [
  { month: "Jan", revenue: 12400 },
  { month: "Feb", revenue: 15600 },
  { month: "Mar", revenue: 18200 },
  { month: "Apr", revenue: 16800 },
  { month: "May", revenue: 19500 },
  { month: "Jun", revenue: 22300 },
  { month: "Jul", revenue: 24100 },
  { month: "Aug", revenue: 23400 },
  { month: "Sep", revenue: 25800 },
  { month: "Oct", revenue: 27200 },
  { month: "Nov", revenue: 26100 },
  { month: "Dec", revenue: 28900 },
]

export function RevenueChart() {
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
      <BarChart data={mockData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" />
        <YAxis tickFormatter={(value) => `$${value / 1000}k`} width={80} />
        <Tooltip
          formatter={(value) => [`$${value}`, "Revenue"]}
          labelFormatter={(label) => `Month: ${label}`}
          contentStyle={{
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            borderRadius: "6px",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
            border: "none",
          }}
        />
        <Bar dataKey="revenue" fill="rgba(99, 102, 241, 0.8)" radius={[4, 4, 0, 0]} animationDuration={1500} />
      </BarChart>
    </ResponsiveContainer>
  )
}


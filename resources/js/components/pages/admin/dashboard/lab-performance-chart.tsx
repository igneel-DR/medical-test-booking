import { useEffect, useState } from "react"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts"

// Mock data for the lab performance chart
const mockData = [
  { name: "LifeCare", tests: 1200, revenue: 96000 },
  { name: "MedExpress", tests: 950, revenue: 76000 },
  { name: "Precision", tests: 850, revenue: 68000 },
  { name: "HealthFirst", tests: 720, revenue: 57600 },
  { name: "CityLabs", tests: 680, revenue: 54400 },
]

export function LabPerformanceChart() {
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
      <BarChart data={mockData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
        <XAxis type="number" />
        <YAxis type="category" dataKey="name" width={100} />
        <Tooltip
          formatter={(value, name) => [
            name === "tests" ? `${value} tests` : `$${value}`,
            name === "tests" ? "Tests Conducted" : "Revenue Generated",
          ]}
          contentStyle={{
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            borderRadius: "6px",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
            border: "none",
          }}
        />
        <Legend />
        <Bar
          dataKey="tests"
          fill="rgba(139, 92, 246, 0.8)"
          name="Tests Conducted"
          radius={[0, 4, 4, 0]}
          animationDuration={1500}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}


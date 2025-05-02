"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { Skeleton } from "@/components/ui/skeleton"
import { PerformanceData } from "@/types"

// Types for chart data
interface ChartDataItem {
  name: string;
  tests: number;
  appointments: number;
}

export function PerformanceChart({performanceData}: {performanceData: PerformanceData}) {
  const [activeTab, setActiveTab] = useState<string>("weekly");
  const [data, setData] = useState<PerformanceData>({
    weekly: [],
    monthly: [],
    yearly: []
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (performanceData)
      {
        setData(performanceData);
        setError(null);
      }
      else
      {
        setError("Failed to load performance data");
      }
      setLoading(false);
    };

    fetchData();
  }, [performanceData]);

  const renderChart = (chartData: ChartDataItem[]) => {
    if (loading) {
      return (
        <div className="space-y-3">
          <Skeleton className="h-[300px] w-full" />
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-[300px]">
          <p className="text-muted-foreground">{error}</p>
        </div>
      );
    }

    if (chartData.length === 0) {
      return (
        <div className="flex items-center justify-center h-[300px]">
          <p className="text-muted-foreground">No data available for this time period</p>
        </div>
      );
    }

    return (
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
    );
  };

  return (
    <Card className="border-none shadow-md">
      <CardHeader>
        <CardTitle>Laboratory Performance</CardTitle>
        <CardDescription>Overview of tests conducted and appointments</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly</TabsTrigger>
          </TabsList>

          <TabsContent value="weekly" className="space-y-4">
            {renderChart(data.weekly)}
          </TabsContent>

          <TabsContent value="monthly" className="space-y-4">
            {renderChart(data.monthly)}
          </TabsContent>

          <TabsContent value="yearly" className="space-y-4">
            {renderChart(data.yearly)}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}


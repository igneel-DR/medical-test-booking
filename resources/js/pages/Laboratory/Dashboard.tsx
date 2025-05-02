"use client"

import { useState, useEffect } from "react"
import MainLayout from "@/layouts/main-layout"
import { StatsCards } from "@/components/pages/laboratory/stats-cards"
import { Appointment, RecentAppointments } from "@/components/pages/laboratory/recent-appointments"
import { PerformanceChart } from "@/components/pages/laboratory/performance-chart"
import { PerformanceData } from "@/types"

interface DashboardProps{
  performanceData : PerformanceData
  statsData : any
  recentAppointmentsData: Appointment[]
}

export default function LaboratoryDashboard({performanceData, statsData, recentAppointmentsData}: DashboardProps) {
  const [stats, setStats] = useState<any>(null)
  const [loadingStats, setLoadingStats] = useState(true)
  const [statsError, setStatsError] = useState<string | null>(null)    

  useEffect(() => {
    const fetchStats = async () => {
      if (statsData) {
        setLoadingStats(true)
        setStats(statsData)
        setStatsError(null)
      }
      else{
        setStatsError("Failed to load stats")
      }
      setLoadingStats(false)
    }
    fetchStats()
  }, [statsData])

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Laboratory Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back to LifeCare Diagnostics. Here's an overview of your laboratory's activity.
          </p>
        </div>

        {loadingStats ? (
          <div className="h-24 flex items-center justify-center text-muted-foreground">Loading stats...</div>
        ) : statsError ? (
          <div className="h-24 flex items-center justify-center text-destructive">{statsError}</div>
        ) : (
          <StatsCards stats={stats} />
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
          <div className="md:col-span-1">
            <PerformanceChart performanceData = {performanceData} />
          </div>
          <div className="space-y-6 lg:col-span-1">
            <RecentAppointments recentAppointmentsData = {recentAppointmentsData} />
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

 
"use client"

import { useState } from "react"
import MainLayout from "@/layouts/main-layout"
import { StatsCards } from "@/components/pages/Laboratory/stats-cards"
import { RecentAppointments } from "@/components/pages/Laboratory/recent-appointments"
import { TestResultsSummary } from "@/components/pages/Laboratory/test-results-summary"
import { PerformanceChart } from "@/components/pages/Laboratory/performance-chart"

export default function LaboratoryDashboard() {
  // Mock data for the dashboard
  const [stats] = useState({
    totalAppointments: 245,
    appointmentsTrend: 3,
    pendingResults: 15,
    testsConducted: 1234,
    testsTrend: 5,
    newPatients: 32,
    patientsTrend: 8,
  })

  const [recentAppointments] = useState([
    {
      id: 401,
      patientName: "Alice Johnson",
      patientId: "P12345",
      testName: "Complete Blood Count (CBC)",
      date: "2023-11-15",
      time: "10:30 AM",
      status: "confirmed" as const,
      patientAge: 34,
      patientGender: "Female",
      patientPhone: "+1 (555) 123-4567",
      patientEmail: "alice.johnson@example.com",
      notes: "Patient has reported fatigue and dizziness for the past week.",
    },
    {
      id: 402,
      patientName: "Bob Wilson",
      patientId: "P12346",
      testName: "Lipid Profile",
      date: "2023-11-15",
      time: "11:45 AM",
      status: "pending" as const,
      patientAge: 45,
      patientGender: "Male",
      patientPhone: "+1 (555) 234-5678",
      patientEmail: "bob.wilson@example.com",
    },
    {
      id: 403,
      patientName: "Carol Brown",
      patientId: "P12347",
      testName: "Thyroid Function Test",
      date: "2023-11-16",
      time: "09:15 AM",
      status: "confirmed" as const,
      patientAge: 29,
      patientGender: "Female",
      patientPhone: "+1 (555) 345-6789",
      patientEmail: "carol.brown@example.com",
    },
  ])

  const [recentResults] = useState([
    {
      id: 601,
      patientName: "Alice Johnson",
      patientId: "P12345",
      testName: "Complete Blood Count (CBC)",
      date: "2023-11-10",
      status: "completed" as const,
      resultData: {
        Hemoglobin: 14.2,
        "Red Blood Cells": 5.2,
        "White Blood Cells": 7.5,
        Platelets: 250,
        Hematocrit: 42,
        MCV: 88,
        MCH: 29,
        MCHC: 33,
      },
      referenceRanges: {
        Hemoglobin: { min: 13.5, max: 17.5, unit: "g/dL" },
        "Red Blood Cells": { min: 4.5, max: 5.5, unit: "million/μL" },
        "White Blood Cells": { min: 4.5, max: 11.0, unit: "thousand/μL" },
        Platelets: { min: 150, max: 450, unit: "thousand/μL" },
        Hematocrit: { min: 41, max: 50, unit: "%" },
        MCV: { min: 80, max: 100, unit: "fL" },
        MCH: { min: 27, max: 31, unit: "pg" },
        MCHC: { min: 32, max: 36, unit: "g/dL" },
      },
    },
    {
      id: 602,
      patientName: "Bob Wilson",
      patientId: "P12346",
      testName: "Lipid Profile",
      date: "2023-11-11",
      status: "pending" as const,
    },
    {
      id: 603,
      patientName: "Carol Brown",
      patientId: "P12347",
      testName: "Thyroid Function Test",
      date: "2023-11-12",
      status: "in_progress" as const,
    },
  ])

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Laboratory Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back to LifeCare Diagnostics. Here's an overview of your laboratory's activity.
          </p>
        </div>

        <StatsCards stats={stats} />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="md:col-span-2">
            <PerformanceChart />
          </div>
          <div className="space-y-6 lg:col-span-1">
            <RecentAppointments appointments={recentAppointments} />
          </div>
        </div>

        <TestResultsSummary results={recentResults} />
      </div>
    </MainLayout>
  )
}


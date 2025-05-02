"use client"

import  TestResultsPage  from "@/components/pages/client/Results/test-results-page"
import MainLayout from "@/layouts/main-layout"
import { PageProps } from "@inertiajs/core"

interface TestResult {
  id: number
  testName: string
  labName: string
  date: string
  status: "normal" | "abnormal"
  doctor: string
  patientName: string
  patientId: string
}

interface TestDetail {
  id: number
  testName: string
  labName: string
  patientName: string
  patientId: string
  collectionDate: string
  reportDate: string
  status: "normal" | "abnormal"
  doctorName: string
  parameters: TestParameter[]
  summary: string
  recommendations: string
  notes: string
}

interface TestParameter {
  id: number
  name: string
  value: string
  unit: string
  referenceRange: string
  status: "normal" | "abnormal" | "critical"
}

interface Props extends PageProps {
  testResults: {
    data: TestResult[]
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
  testDetail?: TestDetail | null
}

export default function PatientResults({ testResults, testDetail }: Props) {
  return (
    <MainLayout>
      <TestResultsPage 
        initialResults={testResults} 
        testDetail={testDetail} 
      />
    </MainLayout>
  )
}


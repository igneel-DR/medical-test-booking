export interface Laboratory {
    id: number
    name: string
    address: string
    status: "active" | "inactive" | "pending"
    testsAvailable: number
    totalTests: number
    appointmentsToday: number
    staffCount: number
    rating: number
    lastUpdated: string
    image?: string
    testCategories: string
    email?: string
    phone?: string
    contactPerson?: string
    operatingHours?: string
    description?: string
  }
  
  
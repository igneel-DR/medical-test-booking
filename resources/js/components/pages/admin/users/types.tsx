export interface User {
    id: number
    name: string
    email: string
    role: "patient" | "doctor" | "laboratory" | "medical_assistant" | "admin"
    status: "active" | "inactive"
    lastActive: string
    avatar: string
    phone?: string
  }
  
  export interface UserFormData {
    id: number | null
    name: string
    email: string
    role: User["role"]
    status: User["status"]
    phone: string
  }
  
  export interface FormErrors {
    name?: string
    email?: string
    role?: string
    status?: string
    [key: string]: string | undefined
  }
  
  
// Test type interfaces for the application

export interface Test {
  id: number;
  name: string;
  description: string;
  price: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TestFormData {
  id?: number;
  name: string;
  description: string;
  price: number;
  is_active: boolean;
}

export interface FormErrors {
  name?: string;
  description?: string;
  price?: string;
  is_active?: string;
}

export interface TestCategory {
  id: number;
  name: string;
  count: number;
} 
import { LucideIcon } from 'lucide-react';
import type { Config } from 'ziggy-js';
import { PageProps } from '@inertiajs/core';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    flash: { message: string };
    ziggy: Config & { location: string };
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}

export type userRoleType =  "client" | "lab_owner" | "admin"


// Define interfaces for our data structures
interface TestHistoryItem {
    id: number
    testName: string
    labName: string
    date: string
    status: "completed" | "pending" | "cancelled"
    result: "normal" | "abnormal"
    reportUrl: string
  }
  
  interface Appointment {
    id: number
    user_id: number
    test_type_id: number
    laboratory_id: number
    appointment_date: string
    appointment_time: string
    status: "confirmed" | "pending" | "cancelled"
    notes: string | null
    created_at: string
    updated_at: string
    test_type: {
      id: number
      name: string
      price: string
      description: string
      is_active: number
    }
    laboratory: {
      id: number
      name: string
      address: string
      status: string
      testsAvailable: number
    }
  }
  
  interface TestType {
    id: number
    name: string
    price: number
    description: string
  }
  
  interface Laboratory {
    id: string
    name: string
    address: string
    rating: number
  }
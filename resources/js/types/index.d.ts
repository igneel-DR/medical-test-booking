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
    bg?: string;
    workingHours?: WorkingHour[];
    feedbacks?: Review[];
    availableLabs?: LaboratorySummary[];
    testCategories?: TestCategory[];
    testPackages?: TestPackage[];
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    profile_photo?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    role?: userRoleType;
    [key: string]: unknown; // This allows for additional properties...
}

export type userRoleType =  "client" | "lab_owner" | "admin" | "assistant"

// Welcome page types
export interface WorkingHour {
    id?: number;
    day: string;
    hours: string;
    laboratory_id?: number;
}

export interface Review {
    id: number;
    text: string;
    author: string;
    rating: number;
    laboratory_id?: number;
}

export interface LaboratorySummary {
    id: number;
    name: string;
    location: string;
    tests: number;
    rating?: number;
    image?: string;
}

export interface TestCategory {
    id: number;
    name: string;
    count: number;
}

export interface TestPackage {
    id?: number;
    name: string;
    description: string;
    price: number;
    is_popular?: boolean;
}

// Define interfaces for our data structures
interface TestHistoryItem {
    id: number
    test_name: string
    lab_name: string
    collection_date: string
    processing_status: "completed" | "pending" | "cancelled"
    status: "normal" | "abnormal"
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
    payment: {
      id: number
      status: string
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
    id: number
    name: string
    address: string
    rating: number
}

interface PerformanceData {
    weekly: ChartDataItem[];
    monthly: ChartDataItem[];
    yearly: ChartDataItem[];
}



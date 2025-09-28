// Generic API response for type safety
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
// Party: Represents clients, vendors, or other contacts
export type PartyType = 'Client' | 'Vendor' | 'Supplier' | 'Labour';
export interface Party {
  id: string;
  name: string;
  type: PartyType;
  contactPerson: string;
  phone: string;
  email?: string;
  address?: string;
  createdAt: number;
}
// Site: Represents a work location or project
export type SiteStatus = 'Planning' | 'In Progress' | 'Completed' | 'On Hold';
export interface Site {
  id: string;
  name: string;
  location: string;
  status: SiteStatus;
  startDate?: number;
  endDate?: number;
  createdAt: number;
}
// Business Todo: Represents a business-related task
export type BusinessTodoStatus = 'Todo' | 'In Progress' | 'Done';
export interface BusinessTodo {
    id: string;
    title: string;
    status: BusinessTodoStatus;
    priority: 'Low' | 'Medium' | 'High';
    dueDate?: number;
    createdAt: number;
}
// Personal Todo: Represents a personal task
export interface PersonalTodo {
    id: string;
    task: string;
    completed: boolean;
    createdAt: number;
}
// Habit: Represents a habit to track
export interface Habit {
    id: string;
    name: string;
    goal: string; // e.g., "Daily", "3 times a week"
    streak: number;
    lastCompleted?: number; // timestamp of last completion
    completions: Record<string, boolean>; // e.g., { "2024-07-28": true }
    createdAt: number;
}
// Expense: Represents a business expense
export type ExpenseCategory = 'Materials' | 'Labour' | 'Tools' | 'Fuel' | 'Marketing' | 'Office' | 'Other';
export interface Expense {
    id: string;
    description: string;
    amount: number;
    category: ExpenseCategory;
    date: number;
    siteId?: string; // Optional link to a site
    partyId?: string; // Optional link to a party (vendor)
    createdAt: number;
}
// Payment: Represents a payment received
export type PaymentMethod = 'Bank Transfer' | 'Cash' | 'Cheque' | 'Online';
export interface Payment {
    id: string;
    amount: number;
    date: number;
    partyId: string; // From which client/party
    siteId?: string; // For which site/project
    method: PaymentMethod;
    notes?: string;
    createdAt: number;
}
// Labour: Represents a laborer or employee
export interface Labour {
    id: string;
    name: string;
    phone: string;
    specialization: string;
    dailyRate: number;
    createdAt: number;
}
// WorkProgress: Represents a progress update for a site
export interface WorkProgress {
    id: string;
    siteId: string;
    date: number;
    update: string;
    percentageComplete: number;
    createdAt: number;
}
// Settings: Represents application settings for integrations
export interface Settings {
    id: string; // Should be a singleton, e.g., 'default'
    telegramApiKey?: string;
    googleSheetsUrl?: string;
    webhookSecret?: string;
    googleGeminiApiKey?: string;
    createdAt: number;
}
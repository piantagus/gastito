/**
* Data interfaces for Gastito app
*/

/**
* User model
*/
export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  preferredCurrency: string; // ISO 4217 code (e.g., USD)
  createdAt: string; // ISO date string
}

/**
* Category model
*/
export interface Category {
  id: string;
  name: string;
  icon: string; // e.g., ☕
  color: string; // hex color
  createdBy: string; // user ID
  isGlobal: boolean;
}

/**
* Expense model
*/
export interface Expense {
  id: string;
  description: string;
  amount: number;
  currency: string; // ISO 4217 code
  date: string; // ISO date string
  paidBy: string; // user ID
  splitBetween: string[]; // user IDs sharing this expense
  categories: string[]; // category IDs
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/**
* Exchange rate (cached)
*/
export interface ExchangeRate {
  from: string; // source currency code
  to: string; // target currency code
  rate: number;
  fetchedAt: string; // ISO date string
  source: string; // e.g., 'frankfurter.dev'
}

/**
* User balance (computed)
*/
export interface UserBalance {
  userId: string;
  totalPaid: number; // in user's preferred currency
  totalOwed: number; // in user's preferred currency
  netBalance: number; // positive = owed to user, negative = user owes
  breakdown: Record<string, number>; // net amounts with each other user
}
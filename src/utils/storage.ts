import { User, Category, Expense } from '../types';

/**
 * Save users to localStorage
 */
export function saveUsers(users: User[]): void {
  localStorage.setItem('gastito_users', JSON.stringify(users));
}

/**
 * Load users from localStorage
 */
export function loadUsers(): User[] {
  const data = localStorage.getItem('gastito_users');
  return data ? JSON.parse(data) : [];
}

/**
 * Save categories to localStorage
 */
export function saveCategories(categories: Category[]): void {
  localStorage.setItem('gastito_categories', JSON.stringify(categories));
}

/**
 * Load categories from localStorage
 */
export function loadCategories(): Category[] {
  const data = localStorage.getItem('gastito_categories');
  return data ? JSON.parse(data) : [];
}

/**
 * Save expenses to localStorage
 */
export function saveExpenses(expenses: Expense[]): void {
  localStorage.setItem('gastito_expenses', JSON.stringify(expenses));
}

/**
 * Load expenses from localStorage
 */
export function loadExpenses(): Expense[] {
  const data = localStorage.getItem('gastito_expenses');
  return data ? JSON.parse(data) : [];
}

/**
 * Reset all mock data to defaults
 */
export function resetMockData(): void {
  localStorage.removeItem('gastito_users');
  localStorage.removeItem('gastito_categories');
  localStorage.removeItem('gastito_expenses');
}
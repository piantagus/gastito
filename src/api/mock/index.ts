import { User, Category, Expense, UserBalance, ExchangeRate } from '../../types';

// Keys for localStorage
const STORAGE_KEYS = {
  users: 'gastito_users',
  categories: 'gastito_categories',
  expenses: 'gastito_expenses',
  exchangeRates: 'gastito_exchange_rates',
  settings: 'gastito_settings',
  currentUser: 'gastito_current_user',
};

// Default users for demo
const DEFAULT_USERS: User[] = [
  {
    id: 'user-1',
    name: 'Alice',
    email: 'alice@example.com',
    avatarUrl: 'https://i.pravatar.cc/150?u=alice',
    preferredCurrency: 'USD',
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'user-2',
    name: 'Bob',
    email: 'bob@example.com',
    avatarUrl: 'https://i.pravatar.cc/150?u=bob',
    preferredCurrency: 'EUR',
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'user-3',
    name: 'Charlie',
    email: 'charlie@example.com',
    avatarUrl: 'https://i.pravatar.cc/150?u=charlie',
    preferredCurrency: 'ARS',
    createdAt: '2024-01-01T00:00:00.000Z',
  },
];

// Default categories
const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Food', icon: '🍔', color: '#EF4444', createdBy: 'system', isGlobal: true },
  { id: 'cat-2', name: 'Transport', icon: '🚌', color: '#3B82F6', createdBy: 'system', isGlobal: true },
  { id: 'cat-3', name: 'Entertainment', icon: '🎮', color: '#8B5CF6', createdBy: 'system', isGlobal: true },
  { id: 'cat-4', name: 'Utilities', icon: '💡', color: '#F59E0B', createdBy: 'system', isGlobal: true },
  { id: 'cat-5', name: 'Shopping', icon: '🛍️', color: '#EC4899', createdBy: 'system', isGlobal: true },
];

// Default expenses for demo
const DEFAULT_EXPENSES: Expense[] = [
  {
    id: 'exp-1',
    description: 'Dinner at restaurant',
    amount: 120.00,
    currency: 'USD',
    date: '2024-06-15T00:00:00.000Z',
    paidBy: 'user-1',
    splitBetween: ['user-1', 'user-2', 'user-3'],
    categories: ['cat-1'],
    notes: 'Great dinner!',
    createdAt: '2024-06-15T10:30:00.000Z',
    updatedAt: '2024-06-15T10:30:00.000Z',
  },
  {
    id: 'exp-2',
    description: 'Gas for road trip',
    amount: 85.50,
    currency: 'USD',
    date: '2024-06-18T00:00:00.000Z',
    paidBy: 'user-2',
    splitBetween: ['user-1', 'user-2'],
    categories: ['cat-2', 'cat-3'],
    createdAt: '2024-06-18T14:20:00.000Z',
    updatedAt: '2024-06-18T14:20:00.000Z',
  },
  {
    id: 'exp-3',
    description: 'Electricity bill',
    amount: 15000.00,
    currency: 'ARS',
    date: '2024-06-20T00:00:00.000Z',
    paidBy: 'user-3',
    splitBetween: ['user-1', 'user-3'],
    categories: ['cat-4'],
    createdAt: '2024-06-20T09:15:00.000Z',
    updatedAt: '2024-06-20T09:15:00.000Z',
  },
];

// Default exchange rates for demo
const DEFAULT_EXCHANGE_RATES: ExchangeRate[] = [
  { from: 'USD', to: 'EUR', rate: 0.88, fetchedAt: new Date().toISOString(), source: 'mock' },
  { from: 'EUR', to: 'USD', rate: 1 / 0.88, fetchedAt: new Date().toISOString(), source: 'mock' },
  { from: 'USD', to: 'ARS', rate: 1500, fetchedAt: new Date().toISOString(), source: 'mock' },
  { from: 'ARS', to: 'USD', rate: 1 / 1500, fetchedAt: new Date().toISOString(), source: 'mock' },
  { from: 'EUR', to: 'ARS', rate: 1500 / 0.88, fetchedAt: new Date().toISOString(), source: 'mock' },
  { from: 'ARS', to: 'EUR', rate: 0.88 / 1500, fetchedAt: new Date().toISOString(), source: 'mock' },
];

/**
 * Initialize mock data if not present in localStorage
 */
export function initMockData(): void {
  if (typeof window === 'undefined') return;

  const users = localStorage.getItem(STORAGE_KEYS.users);
  const categories = localStorage.getItem(STORAGE_KEYS.categories);
  const expenses = localStorage.getItem(STORAGE_KEYS.expenses);
  const exchangeRates = localStorage.getItem(STORAGE_KEYS.exchangeRates);

  if (!users) {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(DEFAULT_USERS));
  }
  if (!categories) {
    localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(DEFAULT_CATEGORIES));
  }
  if (!expenses) {
    localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(DEFAULT_EXPENSES));
  }
  if (!exchangeRates) {
    localStorage.setItem(STORAGE_KEYS.exchangeRates, JSON.stringify(DEFAULT_EXCHANGE_RATES));
  }
}

/**
 * Get all users
 */
export function getUsers(): User[] {
  if (typeof window === 'undefined') return DEFAULT_USERS;
  const data = localStorage.getItem(STORAGE_KEYS.users);
  return data ? JSON.parse(data) : DEFAULT_USERS;
}

/**
 * Get user by ID
 */
export function getUserById(id: string): User | undefined {
  return getUsers().find(u => u.id === id);
}

/**
 * Create a new user
 */
export function createUser(user: Omit<User, 'id' | 'createdAt'>): User {
  const users = getUsers();
  const newUser: User = {
    ...user,
    id: `user-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  return newUser;
}

/**
 * Update a user
 */
export function updateUser(id: string, updates: Partial<Omit<User, 'id' | 'createdAt'>>): User | null {
  const users = getUsers();
  const index = users.findIndex(u => u.id === id);
  if (index === -1) return null;

  users[index] = { ...users[index], ...updates };
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  return users[index];
}

/**
 * Delete a user
 */
export function deleteUser(id: string): boolean {
  const users = getUsers();
  const filtered = users.filter(u => u.id !== id);
  if (filtered.length === users.length) return false;

  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(filtered));
  return true;
}

/**
 * Get all categories
 */
export function getCategories(): Category[] {
  if (typeof window === 'undefined') return DEFAULT_CATEGORIES;
  const data = localStorage.getItem(STORAGE_KEYS.categories);
  return data ? JSON.parse(data) : DEFAULT_CATEGORIES;
}

/**
 * Get category by ID
 */
export function getCategoryById(id: string): Category | undefined {
  return getCategories().find(c => c.id === id);
}

/**
 * Create a new category
 */
export function createCategory(category: Omit<Category, 'id'>): Category {
  const categories = getCategories();
  const newCategory: Category = {
    ...category,
    id: `cat-${Date.now()}`,
  };
  categories.push(newCategory);
  localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  return newCategory;
}

/**
 * Update a category
 */
export function updateCategory(id: string, updates: Partial<Category>): Category | null {
  const categories = getCategories();
  const index = categories.findIndex(c => c.id === id);
  if (index === -1) return null;

  categories[index] = { ...categories[index], ...updates };
  localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  return categories[index];
}

/**
 * Delete a category
 */
export function deleteCategory(id: string): boolean {
  const categories = getCategories();
  const filtered = categories.filter(c => c.id !== id);
  if (filtered.length === categories.length) return false;

  localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(filtered));
  return true;
}

/**
 * Get all expenses
 */
export function getExpenses(): Expense[] {
  if (typeof window === 'undefined') return DEFAULT_EXPENSES;
  const data = localStorage.getItem(STORAGE_KEYS.expenses);
  return data ? JSON.parse(data) : DEFAULT_EXPENSES;
}

/**
 * Get expense by ID
 */
export function getExpenseById(id: string): Expense | undefined {
  return getExpenses().find(e => e.id === id);
}

/**
 * Create a new expense
 */
export function createExpense(expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Expense {
  const expenses = getExpenses();
  const now = new Date().toISOString();
  const newExpense: Expense = {
    ...expense,
    id: `exp-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
  };
  expenses.push(newExpense);
  localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(expenses));
  return newExpense;
}

/**
 * Update an expense
 */
export function updateExpense(id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>): Expense | null {
  const expenses = getExpenses();
  const index = expenses.findIndex(e => e.id === id);
  if (index === -1) return null;

  expenses[index] = {
    ...expenses[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(expenses));
  return expenses[index];
}

/**
 * Delete an expense
 */
export function deleteExpense(id: string): boolean {
  const expenses = getExpenses();
  const filtered = expenses.filter(e => e.id !== id);
  if (filtered.length === expenses.length) return false;

  localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(filtered));
  return true;
}

/**
 * Get exchange rates from cache
 */
export function getCachedExchangeRates(): ExchangeRate[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEYS.exchangeRates);
  return data ? JSON.parse(data) : [];
}

/**
 * Cache exchange rates
 */
export function cacheExchangeRates(rates: ExchangeRate[]): void {
  localStorage.setItem(STORAGE_KEYS.exchangeRates, JSON.stringify(rates));
}

/**
 * Get the current user ID (defaults to first user)
 */
export function getCurrentUserId(): string {
  if (typeof window === 'undefined') return DEFAULT_USERS[0].id;
  return localStorage.getItem(STORAGE_KEYS.currentUser) || DEFAULT_USERS[0].id;
}

/**
 * Set the current user ID
 */
export function setCurrentUserId(id: string): void {
  localStorage.setItem(STORAGE_KEYS.currentUser, id);
}

/**
 * Reset all data to defaults
 */
export function resetMockData(): void {
  localStorage.removeItem(STORAGE_KEYS.users);
  localStorage.removeItem(STORAGE_KEYS.categories);
  localStorage.removeItem(STORAGE_KEYS.expenses);
  localStorage.removeItem(STORAGE_KEYS.exchangeRates);
  initMockData();
}

// Initialize mock data on module load
initMockData();
# Gastito - Expense Sharing App

## Project Overview

A React + Vite application for sharing expenses between users with multi-currency support, category tracking, and a dashboard for analytics.

---

## Core Requirements

### 1. Expense Management
- **Multi-user expenses**: Each expense can be shared among multiple users
- **Multi-category expenses**: Each expense can belong to multiple categories
- **Even splitting**: Expenses are split equally among participating users
- **Currency support**: Each expense has a currency; users can have preferred currencies

### 2. Currency Conversion
- Real-time or cached exchange rates
- Display amounts in user's preferred currency
- Store base amounts + conversion metadata

### 3. Dashboard
- Expenses per user (total owed / owed to others)
- Expenses per category (spending breakdown)
- User balance summary (net position)
- Filter by date range, category, users

### 4. Data Layer Strategy
- **Phase 1**: Local mock API (MSW or localStorage-based)
- **Phase 2**: Supabase backend (PostgreSQL + Auth + Realtime)

---

## Data Model

### User
```typescript
interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  preferredCurrency: CurrencyCode; // ISO 4217 (e.g., "USD", "EUR", "ARS")
  createdAt: Date;
}
```

### Category
```typescript
interface Category {
  id: string;
  name: string;
  icon: string;        // emoji or icon identifier
  color: string;       // hex color for UI
  createdBy: string;   // userId
  isGlobal: boolean;   // true = system category, false = user-created
}
```

### Expense
```typescript
interface Expense {
  id: string;
  description: string;
  amount: number;              // Amount in expense currency
  currency: CurrencyCode;      // ISO 4217
  date: Date;
  paidBy: string;              // userId who paid
  splitBetween: string[];      // userIds sharing this expense
  categories: string[];        // categoryIds
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Exchange Rate (cached)
```typescript
interface ExchangeRate {
  from: CurrencyCode;
  to: CurrencyCode;
  rate: number;        // 1 unit of 'from' = 'rate' units of 'to'
  fetchedAt: Date;
  source: string;      // e.g., "exchangerate-api.com"
}
```

### User Balance (computed)
```typescript
interface UserBalance {
  userId: string;
  totalPaid: number;           // In user's preferred currency
  totalOwed: number;           // In user's preferred currency
  netBalance: number;          // positive = others owe them, negative = they owe
  breakdown: {
    [otherUserId: string]: number; // Net amount with each other user
  };
}
```

---

## Architecture

### Frontend Structure (React + Vite)
```
src/
├── api/                    # API layer (mock → supabase)
│   ├── mock/               # Mock API implementation
│   ├── supabase/           # Supabase implementation
│   └── index.ts            # Unified API interface
├── components/
│   ├── common/             # Reusable UI (Button, Input, Modal, etc.)
│   ├── expenses/           # Expense-specific components
│   ├── dashboard/          # Dashboard widgets
│   └── layout/             # Header, Sidebar, PageLayout
├── hooks/                  # Custom React hooks
│   ├── useExpenses.ts
│   ├── useUsers.ts
│   ├── useCategories.ts
│   ├── useExchangeRates.ts
│   └── useDashboard.ts
├── context/                # React Context providers
│   ├── AuthContext.tsx
│   ├── CurrencyContext.tsx
│   └── SettingsContext.tsx
├── pages/
│   ├── Dashboard.tsx
│   ├── ExpensesList.tsx
│   ├── ExpenseForm.tsx
│   ├── Users.tsx
│   ├── Categories.tsx
│   └── Settings.tsx
├── services/               # Business logic
│   ├── currency.ts         # Conversion logic
│   ├── calculations.ts     # Split/balance calculations
│   └── storage.ts          # LocalStorage helpers (mock mode)
├── types/                  # TypeScript types
├── utils/                  # Helpers (formatters, validators)
└── styles/                 # Global styles, theme
```

---

## API Interface (Unified for Mock & Supabase)

```typescript
// src/api/types.ts
interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// User API
interface UserApi {
  getAll(): Promise<ApiResponse<User[]>>;
  getById(id: string): Promise<ApiResponse<User>>;
  create(user: Omit<User, 'id' | 'createdAt'>): Promise<ApiResponse<User>>;
  update(id: string, updates: Partial<User>): Promise<ApiResponse<User>>;
  delete(id: string): Promise<ApiResponse<void>>;
}

// Category API
interface CategoryApi {
  getAll(): Promise<ApiResponse<Category[]>>;
  getById(id: string): Promise<ApiResponse<Category>>;
  create(category: Omit<Category, 'id'>): Promise<ApiResponse<Category>>;
  update(id: string, updates: Partial<Category>): Promise<ApiResponse<Category>>;
  delete(id: string): Promise<ApiResponse<void>>;
}

// Expense API
interface ExpenseApi {
  getAll(filters?: ExpenseFilters): Promise<ApiResponse<Expense[]>>;
  getById(id: string): Promise<ApiResponse<Expense>>;
  create(expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Expense>>;
  update(id: string, updates: Partial<Expense>): Promise<ApiResponse<Expense>>;
  delete(id: string): Promise<ApiResponse<void>>;
  getBalances(): Promise<ApiResponse<UserBalance[]>>;
  getCategoryBreakdown(userId?: string): Promise<ApiResponse<CategoryBreakdown[]>>;
}

interface ExpenseFilters {
  userId?: string;
  categoryId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  currency?: CurrencyCode;
}

// Exchange Rate API
interface ExchangeRateApi {
  getRate(from: CurrencyCode, to: CurrencyCode): Promise<ApiResponse<number>>;
  refreshRates(base: CurrencyCode): Promise<ApiResponse<void>>;
  getCachedRates(): Promise<ApiResponse<ExchangeRate[]>>;
}
```

---

## Phase 1: Local Mock API Implementation

### Storage Strategy
- **localStorage** for persistence across reloads
- **In-memory cache** for performance
- **MSW (Mock Service Worker)** for realistic API simulation (optional but recommended)

### Mock Data Seeds
```typescript
// Default categories
const defaultCategories = [
  { id: 'cat-1', name: 'Food', icon: '🍔', color: '#EF4444', isGlobal: true },
  { id: 'cat-2', name: 'Transport', icon: '🚌', color: '#3B82F6', isGlobal: true },
  { id: 'cat-3', name: 'Entertainment', icon: '🎮', color: '#8B5CF6', isGlobal: true },
  { id: 'cat-4', name: 'Utilities', icon: '💡', color: '#F59E0B', isGlobal: true },
  { id: 'cat-5', name: 'Shopping', icon: '🛍️', color: '#EC4899', isGlobal: true },
];

// Default users (for demo)
const defaultUsers = [
  { id: 'user-1', name: 'Alice', email: 'alice@example.com', preferredCurrency: 'USD' },
  { id: 'user-2', name: 'Bob', email: 'bob@example.com', preferredCurrency: 'EUR' },
  { id: 'user-3', name: 'Charlie', email: 'charlie@example.com', preferredCurrency: 'ARS' },
];
```

### Currency Conversion Service
```typescript
// src/services/currency.ts
class CurrencyService {
  private rates: Map<string, number> = new Map(); // key: "USD_EUR"
  private baseCurrency: CurrencyCode = 'USD';
  private lastFetch: Date | null = null;
  private readonly CACHE_DURATION = 1000 * 60 * 60; // 1 hour

  async getRate(from: CurrencyCode, to: CurrencyCode): Promise<number> {
    if (from === to) return 1;
    
    const key = `${from}_${to}`;
    const reverseKey = `${to}_${from}`;
    
    // Check cache
    if (this.rates.has(key) && this.isCacheValid()) {
      return this.rates.get(key)!;
    }
    if (this.rates.has(reverseKey) && this.isCacheValid()) {
      return 1 / this.rates.get(reverseKey)!;
    }

    // Fetch from API (exchangerate-api.com, frankfurter.dev, etc.)
    await this.fetchRates(from);
    return this.rates.get(key) ?? 1;
  }

  async convert(amount: number, from: CurrencyCode, to: CurrencyCode): Promise<number> {
    const rate = await this.getRate(from, to);
    return Math.round(amount * rate * 100) / 100; // Round to 2 decimals
  }
}
```

### Expense Calculations
```typescript
// src/services/calculations.ts
export function calculateSplit(expense: Expense): Map<string, number> {
  const share = expense.amount / expense.splitBetween.length;
  const splits = new Map<string, number>();
  
  for (const userId of expense.splitBetween) {
    splits.set(userId, share);
  }
  return splits;
}

export function calculateBalances(
  expenses: Expense[],
  users: User[],
  targetCurrency: CurrencyCode
): UserBalance[] {
  // 1. Calculate what each user paid (in target currency)
  // 2. Calculate what each user owes (their share of expenses they're in)
  // 3. Net balance = paid - owed
  // 4. Breakdown per other user
}

export function calculateCategoryBreakdown(
  expenses: Expense[],
  categories: Category[],
  userId?: string,
  targetCurrency: CurrencyCode = 'USD'
): CategoryBreakdown[] {
  // Filter expenses by user if provided
  // Group by category
  // Sum amounts (converted to target currency)
  // Return sorted by amount desc
}
```

---

## Phase 2: Supabase Migration

### Database Schema (PostgreSQL)

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  avatar_url TEXT,
  preferred_currency CHAR(3) NOT NULL DEFAULT 'USD',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categories
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  created_by UUID REFERENCES public.profiles(id),
  is_global BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Expenses
CREATE TABLE public.expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  description TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL,
  currency CHAR(3) NOT NULL,
  date DATE NOT NULL,
  paid_by UUID NOT NULL REFERENCES public.profiles(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Expense participants (many-to-many)
CREATE TABLE public.expense_participants (
  expense_id UUID REFERENCES public.expenses(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  PRIMARY KEY (expense_id, user_id)
);

-- Expense categories (many-to-many)
CREATE TABLE public.expense_categories (
  expense_id UUID REFERENCES public.expenses(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE,
  PRIMARY KEY (expense_id, category_id)
);

-- Exchange rates cache
CREATE TABLE public.exchange_rates (
  from_currency CHAR(3) NOT NULL,
  to_currency CHAR(3) NOT NULL,
  rate NUMERIC(12, 6) NOT NULL,
  fetched_at TIMESTAMPTZ DEFAULT NOW(),
  source TEXT,
  PRIMARY KEY (from_currency, to_currency)
);

-- RLS Policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_categories ENABLE ROW LEVEL SECURITY;

-- Users can see all profiles (for sharing)
CREATE POLICY "Profiles are viewable by all authenticated users"
  ON public.profiles FOR SELECT TO authenticated USING (true);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Categories: global + user's own
CREATE POLICY "Categories viewable by all"
  ON public.categories FOR SELECT TO authenticated USING (is_global OR created_by = auth.uid());

-- Expenses: user can see if they paid or participate
CREATE POLICY "Expenses viewable by participants"
  ON public.expenses FOR SELECT TO authenticated USING (
    paid_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.expense_participants
      WHERE expense_id = expenses.id AND user_id = auth.uid()
    )
  );

-- Similar policies for expense_participants, expense_categories
```

### Supabase Client Setup
```typescript
// src/api/supabase/client.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Type-safe database types
export type Database = {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: ProfileInsert; Update: ProfileUpdate };
      categories: { Row: Category; Insert: CategoryInsert; Update: CategoryUpdate };
      expenses: { Row: Expense; Insert: ExpenseInsert; Update: ExpenseUpdate };
      expense_participants: { Row: ExpenseParticipant; Insert: ExpenseParticipantInsert };
      expense_categories: { Row: ExpenseCategory; Insert: ExpenseCategoryInsert };
      exchange_rates: { Row: ExchangeRate; Insert: ExchangeRateInsert };
    };
  };
};
```

### Realtime Subscriptions
```typescript
// src/hooks/useExpenses.ts
export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  
  useEffect(() => {
    // Initial fetch
    fetchExpenses().then(setExpenses);
    
    // Realtime subscription
    const channel = supabase
      .channel('expenses_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'expenses'
      }, (payload) => {
        // Optimistically update local state
        handleRealtimeChange(payload);
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);
  
  // ...
}
```

---

## UI/UX Design

### Pages

| Page | Path | Description |
|------|------|-------------|
| Dashboard | `/` | Overview: balances, recent expenses, category charts |
| Expenses | `/expenses` | List/filter/create expenses |
| Expense Detail | `/expenses/:id` | View/edit single expense |
| Users | `/users` | Manage users, see individual balances |
| Categories | `/categories` | Manage categories |
| Settings | `/settings` | Currency preferences, API keys, data export |

### Key Components

#### Dashboard Widgets
- **Balance Summary Cards**: Net balance per user (green/red)
- **Recent Expenses**: Last 5 expenses with avatars
- **Category Breakdown**: Pie chart or horizontal bars
- **Monthly Trend**: Line chart of spending over time

#### Expense Form
- Description input
- Amount + currency selector
- Date picker
- Paid by (user selector)
- Split between (multi-user selector with checkboxes)
- Categories (multi-select with chips)
- Notes (optional)

#### Currency Selector
- Searchable dropdown with flag emojis
- Shows conversion rate preview
- Remembers user's preferred currency

---

## Development Phases

### Phase 1: Foundation (Week 1)
- [ ] Set up React + Vite + TypeScript + ESLint + Prettier
- [ ] Install dependencies: `react-router-dom`, `@tanstack/react-query`, `zustand`/`jotai`, `date-fns`, `recharts`/`chart.js`, `lucide-react`
- [ ] Create type definitions (`src/types/`)
- [ ] Set up mock API with localStorage persistence
- [ ] Implement currency service with exchangerate-api.com
- [ ] Build calculation utilities (split, balances, breakdowns)

### Phase 2: Core UI (Week 2)
- [ ] Layout: Header, Sidebar, PageContainer
- [ ] Dashboard page with widgets
- [ ] Expenses list page (table/cards with filters)
- [ ] Expense form (create/edit modal or page)
- [ ] Users page with balance cards
- [ ] Categories management

### Phase 3: Polish & Features (Week 3)
- [ ] Currency conversion throughout UI
- [ ] Date range filtering
- [ ] Export data (CSV/JSON)
- [ ] Keyboard shortcuts
- [ ] Dark mode
- [ ] Responsive design
- [ ] Error boundaries & loading states

### Phase 4: Supabase Migration (Week 4)
- [ ] Set up Supabase project
- [ ] Run migrations
- [ ] Configure RLS policies
- [ ] Implement Supabase API layer
- [ ] Add authentication (email/password + OAuth)
- [ ] Enable realtime subscriptions
- [ ] Test multi-user scenarios

### Phase 5: Production Ready (Week 5)
- [ ] Environment configuration
- [ ] CI/CD pipeline (GitHub Actions → Vercel/Netlify)
- [ ] Error tracking (Sentry)
- [ ] Analytics (Plausible/Umami)
- [ ] Documentation
- [ ] Beta testing

---

## Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| State Management | Zustand + TanStack Query | Lightweight global state + server state caching |
| Routing | React Router v7 | Standard, mature |
| Styling | Tailwind CSS | Rapid development, consistent design |
| Charts | Recharts | React-native, composable |
| Date Handling | date-fns | Lightweight, modular |
| Icons | Lucide React | Clean, consistent, tree-shakeable |
| Forms | React Hook Form + Zod | Performant, type-safe validation |
| Mock API | MSW (Mock Service Worker) | Realistic network simulation, easy Supabase swap |
| Exchange Rates | Frankfurter.dev (free, no key) + cache | No API key needed, reliable |

---

## Environment Variables

```env
# .env.local (Phase 1 - Mock)
VITE_API_MODE=mock
VITE_BASE_CURRENCY=USD
VITE_EXCHANGE_RATE_API=https://api.frankfurter.dev

# .env.production (Phase 2 - Supabase)
VITE_API_MODE=supabase
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=xxx
VITE_BASE_CURRENCY=USD
VITE_EXCHANGE_RATE_API=https://api.frankfurter.dev
```

---

## Testing Strategy

- **Unit Tests**: Calculation functions, currency conversion, utilities (Vitest)
- **Integration Tests**: API layer (mock & supabase), hooks
- **E2E Tests**: Critical flows (create expense, view dashboard, switch currency) - Playwright
- **Visual Regression**: Storybook + Chromatic (optional)

---

## Future Enhancements (Post-MVP)

1. **Groups/Households**: Organize users into groups
2. **Recurring Expenses**: Subscriptions, rent, etc.
3. **Receipts**: Photo upload (Supabase Storage)
4. **Settlements**: Record payments between users
5. **Notifications**: Email/push when added to expense
6. **Multi-language**: i18n support
7. **Advanced Reports**: PDF export, tax summaries
8. **Mobile App**: React Native / Expo version

---

## File Structure Summary

```
gastito/
├── public/
├── src/
│   ├── api/
│   │   ├── mock/
│   │   ├── supabase/
│   │   └── index.ts
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── pages/
│   ├── services/
│   ├── types/
│   ├── utils/
│   ├── styles/
│   ├── App.tsx
│   └── main.tsx
├── supabase/
│   └── migrations/
├── PROJECT_PLAN.md
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

---

## Getting Started Commands

```bash
# Install dependencies
npm install

# Start dev server (mock mode)
npm run dev

# Run tests
npm run test

# Build for production
npm run build

# Preview production build
npm run preview
```

---

*This plan is a living document. Update as decisions are made during implementation.*
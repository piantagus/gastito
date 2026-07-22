import { User, UserBalance, Expense, Category, ExchangeRate } from '../types';

/**
 * Build a map of currency -> conversion rate to targetCurrency
 * from an array of ExchangeRate objects.
 */
function buildConversionMap(rates: ExchangeRate[], targetCurrency: string): Map<string, number> {
  const map = new Map<string, number>();
  map.set(targetCurrency, 1);
  for (const rate of rates) {
    if (rate.to === targetCurrency) {
      map.set(rate.from, rate.rate);
    }
    if (rate.from === targetCurrency) {
      map.set(rate.to, 1 / rate.rate);
    }
  }
  return map;
}

/**
 * Calculate equal split between users
 */
export function calculateEqualSplit(expense: Expense): Map<string, number> {
  const share = expense.amount / expense.splitBetween.length;
  const splits = new Map<string, number>();
  for (const userId of expense.splitBetween) {
    splits.set(userId, share);
  }
  return splits;
}

/**
 * Calculate user balances (converts all expenses to targetCurrency)
 */
export function calculateBalances(
  expenses: Expense[],
  users: User[],
  targetCurrency: string,
  exchangeRates: ExchangeRate[] = []
): UserBalance[] {
  const toTargetRate = buildConversionMap(exchangeRates, targetCurrency);
  const userPaid = new Map<string, number>();
  const userOwed = new Map<string, number>();

  users.forEach(u => {
    userPaid.set(u.id, 0);
    userOwed.set(u.id, 0);
  });

  for (const expense of expenses) {
    const paidBy = expense.paidBy;
    const rate = toTargetRate.get(expense.currency) ?? 1;
    const amountInTarget = expense.amount * rate;
    const share = amountInTarget / expense.splitBetween.length;

    // Add converted amount to who paid
    userPaid.set(paidBy, (userPaid.get(paidBy) || 0) + amountInTarget);

    // Add share to each participant's owed
    for (const participantId of expense.splitBetween) {
      userOwed.set(participantId, (userOwed.get(participantId) || 0) + share);
    }
  }

  return users.map(user => {
    const paid = userPaid.get(user.id) || 0;
    const owed = userOwed.get(user.id) || 0;
    const net = paid - owed;

    return {
      userId: user.id,
      totalPaid: Math.round(paid * 100) / 100,
      totalOwed: Math.round(owed * 100) / 100,
      netBalance: Math.round(net * 100) / 100,
      breakdown: {} as Record<string, number>,
    };
  });
}

/**
 * Calculate category breakdown (converts all expenses to targetCurrency)
 */
export function calculateCategoryBreakdown(
  expenses: Expense[],
  categories: Category[],
  userId?: string,
  targetCurrency: string = 'USD',
  exchangeRates: ExchangeRate[] = []
): Array<{ categoryId: string; name: string; icon: string; color: string; amount: number }> {
  const toTargetRate = buildConversionMap(exchangeRates, targetCurrency);

  const filteredExpenses = userId
    ? expenses.filter(e => e.splitBetween.includes(userId) || e.paidBy === userId)
    : expenses;

  const totals: Record<string, number> = {};

  filteredExpenses.forEach(expense => {
    const rate = toTargetRate.get(expense.currency) ?? 1;
    const amountInTarget = expense.amount * rate;
    const share = amountInTarget / expense.splitBetween.length;
    expense.categories.forEach(catId => {
      if (!totals[catId]) totals[catId] = 0;
      totals[catId] += share;
    });
  });

  return Object.entries(totals)
    .map(([categoryId, amount]) => {
      const cat = categories.find(c => c.id === categoryId);
      return {
        categoryId,
        name: cat?.name || 'Unknown',
        icon: cat?.icon || '📌',
        color: cat?.color || '#6B7280',
        amount: Math.round(amount * 100) / 100,
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

/**
 * Compute pairwise balance between two users.
 * Positive return means `fromUserId` is owed by `toUserId`.
 * All amounts are converted to targetCurrency.
 */
export function computePairwiseBalance(
  fromUserId: string,
  toUserId: string,
  expenses: Expense[],
  exchangeRates: ExchangeRate[],
  targetCurrency: string
): number {
  const toTargetRate = buildConversionMap(exchangeRates, targetCurrency);
  let balance = 0;

  for (const expense of expenses) {
    if (!expense.splitBetween.includes(fromUserId) || !expense.splitBetween.includes(toUserId)) continue;

    const rate = toTargetRate.get(expense.currency) ?? 1;
    const amountInTarget = expense.amount * rate;
    const share = amountInTarget / expense.splitBetween.length;

    if (expense.paidBy === fromUserId) {
      balance += share;
    } else if (expense.paidBy === toUserId) {
      balance -= share;
    }
  }

  return Math.round(balance * 100) / 100;
}

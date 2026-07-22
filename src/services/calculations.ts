import { User, UserBalance, Expense, Category } from '../types';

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
 * Calculate user balances (synchronous, uses expense currency directly)
 */
export function calculateBalances(
  expenses: Expense[],
  users: User[],
  targetCurrency: string
): UserBalance[] {
  const userPaid = new Map<string, number>();
  const userOwed = new Map<string, number>();

  users.forEach(u => {
    userPaid.set(u.id, 0);
    userOwed.set(u.id, 0);
  });

  for (const expense of expenses) {
    const paidBy = expense.paidBy;
    const share = expense.amount / expense.splitBetween.length;

    // Add full amount to who paid (in original currency for now)
    userPaid.set(paidBy, (userPaid.get(paidBy) || 0) + expense.amount);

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
 * Calculate category breakdown
 */
export function calculateCategoryBreakdown(
  expenses: Expense[],
  categories: Category[],
  userId?: string,
  targetCurrency: string = 'USD'
): Array<{ categoryId: string; name: string; icon: string; color: string; amount: number }> {
  const filteredExpenses = userId
    ? expenses.filter(e => e.splitBetween.includes(userId) || e.paidBy === userId)
    : expenses;

  const totals: Record<string, number> = {};

  filteredExpenses.forEach(expense => {
    const share = expense.amount / expense.splitBetween.length;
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
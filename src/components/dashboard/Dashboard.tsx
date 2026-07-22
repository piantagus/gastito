import React, { useReducer } from 'react';
import {
  getUsers,
  getCategories,
  getExpenses,
  getCachedExchangeRates,
  getCurrentUserId,
  setCurrentUserId,
} from '../../api/mock';
import { calculateBalances, calculateCategoryBreakdown, computePairwiseBalance } from '../../services/calculations';
import { formatCurrency } from '../../services/currency';

export const Dashboard: React.FC = () => {
  const [, forceRefresh] = useReducer(x => x + 1, 0);

  const users = getUsers();
  const categories = getCategories();
  const expenses = getExpenses();
  const exchangeRates = getCachedExchangeRates();
  const currentUserId = getCurrentUserId();
  const currentUser = users.find(u => u.id === currentUserId) || users[0];

  const balances = calculateBalances(expenses, users, 'USD', exchangeRates);
  const categoryBreakdown = calculateCategoryBreakdown(expenses, categories, currentUserId, 'USD', exchangeRates);
  const recentExpenses = expenses
    .filter(e => e.paidBy === currentUserId || e.splitBetween.includes(currentUserId))
    .slice(0, 5);

  const handleUserChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCurrentUserId(e.target.value);
    forceRefresh();
  };

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-8 max-w-6xl mx-auto space-y-4 sm:space-y-6">
      {/* User Selector */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Viewing as:</label>
        <select
          value={currentUserId}
          onChange={handleUserChange}
          className="w-full sm:max-w-xs p-2.5 border border-gray-300 rounded-lg text-sm bg-white"
        >
          {users.map(u => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
      </div>

      {/* Balances */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-lg sm:text-2xl font-bold p-4 sm:p-6 pb-2 sm:pb-3">Balances</h2>
        <div className="p-4 sm:p-6 pt-0 sm:pt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {users.map(user => {
            const isCurrentUser = user.id === currentUserId;
            const balance = balances.find(b => b.userId === user.id);
            const net = balance?.netBalance || 0;

            if (isCurrentUser) {
              return (
                <div key={user.id} className="bg-blue-50 rounded-lg p-4 border border-blue-200 ring-1 ring-blue-300">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-medium text-gray-900 text-sm sm:text-base">You ({user.name})</span>
                    <span className={`text-sm sm:text-base font-semibold ${net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(net, 'USD')}
                    </span>
                  </div>
                  <div className={`text-xs sm:text-sm ${net >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {net >= 0 ? 'You are owed overall' : 'You owe overall'}
                  </div>
                </div>
              );
            }

            const pairwiseBalance = computePairwiseBalance(currentUserId, user.id, expenses, exchangeRates, 'USD');
            const absAmount = Math.abs(pairwiseBalance);

            return (
              <div key={user.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-gray-900 text-sm sm:text-base">{user.name}</span>
                  <span className={`text-sm sm:text-base font-semibold ${net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(net, 'USD')}
                  </span>
                </div>
                <div className={`text-xs sm:text-sm ${pairwiseBalance >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {pairwiseBalance > 0
                    ? `${user.name} owes you ${formatCurrency(pairwiseBalance, 'USD')}`
                    : pairwiseBalance < 0
                      ? `You owe ${user.name} ${formatCurrency(absAmount, 'USD')}`
                      : 'Settled up'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Expenses */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-lg sm:text-2xl font-bold p-4 sm:p-6 pb-2 sm:pb-3">Recent Expenses</h2>
        <div className="divide-y divide-gray-100">
          {recentExpenses.map(expense => (
            <div key={expense.id} className="p-4 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
              <div>
                <div className="font-medium text-gray-900 text-sm sm:text-base">{expense.description}</div>
                <div className="text-xs sm:text-sm text-gray-500">{new Date(expense.date).toLocaleDateString()}</div>
              </div>
              <div className="text-blue-600 font-semibold text-sm sm:text-base">{formatCurrency(expense.amount, expense.currency)}</div>
            </div>
          ))}
          {recentExpenses.length === 0 && <p className="p-4 sm:p-6 text-gray-500 text-sm text-center">No expenses yet.</p>}
        </div>
      </div>

      {/* Category Spending */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-lg sm:text-2xl font-bold p-4 sm:p-6 pb-2 sm:pb-3">Category Spending</h2>
        <div className="p-4 sm:p-6 pt-0 sm:pt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {categoryBreakdown.slice(0, 5).map(cat => (
            <div key={cat.categoryId} className="bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-200 text-center">
              <div className="text-2xl sm:text-3xl mb-1">{cat.icon}</div>
              <div className="font-medium text-gray-900 text-xs sm:text-sm truncate">{cat.name}</div>
              <div className="text-blue-600 font-semibold text-xs sm:text-sm mt-1">{formatCurrency(cat.amount, 'USD')}</div>
            </div>
          ))}
          {categoryBreakdown.length === 0 && <p className="col-span-full text-gray-500 text-sm text-center py-4">No category data yet.</p>}
        </div>
      </div>
    </div>
  );
};

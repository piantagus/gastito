import React from 'react';
import { getUsers, getCategories, getExpenses } from '../../api/mock';
import { calculateBalances, calculateCategoryBreakdown } from '../../services/calculations';
import { formatCurrency } from '../../services/currency';

export const Dashboard: React.FC = () => {
  const users = getUsers();
  const categories = getCategories();
  const expenses = getExpenses();

  const balances = calculateBalances(expenses, users, 'USD');
  const userId = users[0]?.id;
  const categoryBreakdown = calculateCategoryBreakdown(expenses, categories, userId, 'USD');
  const recentExpenses = expenses.slice(0, 5);

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-8 max-w-6xl mx-auto space-y-4 sm:space-y-6">
      {/* Balances */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-lg sm:text-2xl font-bold p-4 sm:p-6 pb-2 sm:pb-3">Balances</h2>
        <div className="p-4 sm:p-6 pt-0 sm:pt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {users.map(user => {
            const balance = balances.find(b => b.userId === user.id);
            const net = balance?.netBalance || 0;
            return (
              <div key={user.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-gray-900 text-sm sm:text-base">{user.name}</span>
                  <span className={`text-sm sm:text-base font-semibold ${net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(net, user.preferredCurrency)}
                  </span>
                </div>
                <div className={`text-xs sm:text-sm ${net >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {net >= 0 ? 'You are owed' : 'You owe'}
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
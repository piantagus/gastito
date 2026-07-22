import React, { useState, useEffect } from 'react';
import { getUsers } from '../../api/mock';
import { getCategories } from '../../api/mock';
import { getExpenses, createExpense, updateExpense, deleteExpense } from '../../api/mock';
import { formatCurrency } from '../../services/currency';

interface ExpenseFormData {
  description: string;
  amount: string;
  currency: string;
  date: string;
  paidBy: string;
  splitBetween: string[];
  categories: string[];
  notes: string;
}

const emptyForm: ExpenseFormData = {
  description: '',
  amount: '',
  currency: 'USD',
  date: new Date().toISOString().split('T')[0],
  paidBy: '',
  splitBetween: [],
  categories: [],
  notes: '',
};

export const Expenses: React.FC = () => {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<any>(null);
  const [formData, setFormData] = useState<ExpenseFormData>(emptyForm);

  useEffect(() => { loadData(); }, []);

  const loadData = () => {
    setUsers(getUsers());
    setCategories(getCategories());
    setExpenses(getExpenses());
  };

  const getUserName = (id: string) => users.find(u => u.id === id)?.name || 'Unknown';
  const getCategoryNames = (ids: string[]) =>
    ids.map(id => {
      const c = categories.find(cat => cat.id === id);
      return c ? `${c.icon} ${c.name}` : 'Unknown';
    }).join(', ');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...formData, amount: parseFloat(formData.amount), date: new Date(formData.date) };
    if (editingExpense) {
      updateExpense(editingExpense.id, data);
    } else {
      createExpense(data);
    }
    loadData();
    resetForm();
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setShowForm(false);
    setEditingExpense(null);
  };

  const handleEdit = (expense: any) => {
    setEditingExpense(expense);
    setFormData({
      description: expense.description,
      amount: expense.amount.toString(),
      currency: expense.currency,
      date: new Date(expense.date).toISOString().split('T')[0],
      paidBy: expense.paidBy,
      splitBetween: expense.splitBetween,
      categories: expense.categories,
      notes: expense.notes || '',
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this expense?')) {
      deleteExpense(id);
      loadData();
    }
  };

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-8 max-w-6xl mx-auto space-y-4 sm:space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <h2 className="text-xl sm:text-2xl font-bold">Expenses</h2>
          <button
            onClick={() => setShowForm(true)}
            className="w-full sm:w-auto text-center bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base font-medium"
          >
            + Add Expense
          </button>
        </div>

        {/* Mobile card list */}
        <div className="sm:hidden divide-y divide-gray-200">
          {expenses.length === 0 && (
            <p className="p-4 text-gray-500 text-center text-sm">No expenses yet.</p>
          )}
          {expenses.map(expense => (
            <div key={expense.id} className="p-4 space-y-2">
              <div className="flex justify-between items-start">
                <div className="font-medium text-gray-900">{expense.description}</div>
                <span className="text-blue-600 font-semibold whitespace-nowrap ml-2">{formatCurrency(expense.amount, expense.currency)}</span>
              </div>
              <div className="text-sm text-gray-500 space-y-1">
                <div>Paid by <span className="font-medium text-gray-700">{getUserName(expense.paidBy)}</span></div>
                <div>Split: {expense.splitBetween.map((id: string) => getUserName(id)).join(', ')}</div>
                <div>Categories: {getCategoryNames(expense.categories)}</div>
                <div className="text-xs text-gray-400">{new Date(expense.date).toLocaleDateString()}</div>
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={() => handleEdit(expense)} className="text-sm text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                <button onClick={() => handleDelete(expense.id)} className="text-sm text-red-600 hover:text-red-800 font-medium">Delete</button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paid By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Split</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Categories</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {expenses.map(expense => (
                <tr key={expense.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{expense.description}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{getUserName(expense.paidBy)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{formatCurrency(expense.amount, expense.currency)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-[200px] truncate">{expense.splitBetween.map((id: string) => getUserName(id)).join(', ')}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-[150px] truncate">{getCategoryNames(expense.categories)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    <button onClick={() => handleEdit(expense)} className="text-blue-600 hover:text-blue-800">Edit</button>
                    <button onClick={() => handleDelete(expense.id)} className="text-red-600 hover:text-red-800">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg sm:rounded-xl rounded-t-xl shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex justify-between items-center">
              <h3 className="text-lg font-bold">{editingExpense ? 'Edit Expense' : 'New Expense'}</h3>
              <button onClick={resetForm} className="text-gray-400 hover:text-gray-600 p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <input type="text" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Amount</label>
                  <input type="number" step="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Currency</label>
                  <select value={formData.currency} onChange={e => setFormData({...formData, currency: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm bg-white">
                    {['USD','EUR','ARS','GBP','JPY','CAD','AUD','CHF','CNY','INR'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Date</label>
                  <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Paid By</label>
                  <select value={formData.paidBy} onChange={e => setFormData({...formData, paidBy: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm bg-white">
                    <option value="">Select</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Split Between</label>
                <div className="grid grid-cols-2 gap-2">
                  {users.map(u => (
                    <label key={u.id} className="flex items-center gap-2 p-2 rounded-lg border border-gray-200 cursor-pointer text-sm hover:bg-gray-50">
                      <input type="checkbox" checked={formData.splitBetween.includes(u.id)} onChange={e => setFormData({...formData, splitBetween: e.target.checked ? [...formData.splitBetween, u.id] : formData.splitBetween.filter(id => id !== u.id)})} className="rounded" />
                      {u.name}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Categories</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map(c => (
                    <button type="button" key={c.id} onClick={() => setFormData({...formData, categories: formData.categories.includes(c.id) ? formData.categories.filter(id => id !== c.id) : [...formData.categories, c.id]})} className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${formData.categories.includes(c.id) ? 'bg-blue-100 text-blue-700 border-blue-300' : 'bg-white text-gray-600 border-gray-300'}`}>
                      {c.icon} {c.name}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Notes (optional)</label>
                <textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" rows={2} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={resetForm} className="flex-1 sm:flex-none px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 sm:flex-none px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">{editingExpense ? 'Update' : 'Add'} Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
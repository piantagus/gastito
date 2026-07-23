import React, { useState, useEffect } from 'react';
import { getUsers } from '../../api/mock';
import { getCategories } from '../../api/mock';
import { getExpenses, createExpense, updateExpense, deleteExpense } from '../../api/mock';
import { formatCurrency, getCurrencySymbol } from '../../services/currency';
import { getUserById, getCategoryById } from '../../api/mock';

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
  const [cats, setCats] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<any>(null);
  const [formData, setFormData] = useState<ExpenseFormData>(emptyForm);

  useEffect(() => { loadData(); }, []);

  const loadData = () => {
    setUsers(getUsers());
    setCats(getCategories());
    setExpenses(getExpenses());
  };

  const getUserName = (id: string) => users.find(u => u.id === id)?.name || 'Unknown';
  const getCatInfo = (ids: string[]) =>
    ids.map(id => {
      const c = cats.find(cat => cat.id === id);
      return c ? `${c.icon} ${c.name}` : '';
    }).filter(Boolean).join(', ');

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
    deleteExpense(id);
    loadData();
  };

  return (
    <div className="calculator">
      <div className="brand-row">
        <div className="brand">EXPENSES</div>
        <button
          onClick={() => setShowForm(true)}
          className="calc-btn"
          style={{ padding: '6px 14px', fontSize: 12, letterSpacing: 1, height: 'auto' }}
        >
          + NEW
        </button>
      </div>

      {/* Mobile list */}
      <div className="mobile-list">
        {expenses.length === 0 && (
          <div style={{ textAlign: 'center', padding: '20px 0', opacity: 0.5, fontSize: 12 }}>
            No expenses yet.
          </div>
        )}
        {expenses.map(exp => {
          const catIcon = exp.categories.length > 0
            ? (getCategoryById(exp.categories[0])?.icon || '')
            : '';
          return (
            <div key={exp.id} className="mobile-list-item">
              <div className="item-left">
                <div className="item-info">
                  <div className="item-name">{catIcon} {exp.description}</div>
                  <div className="item-sub">
                    {getUserName(exp.paidBy)} · {new Date(exp.date).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="item-actions">
                <span style={{ fontSize: 13, fontWeight: 700, marginRight: 8 }}>
                  {exp.currency === 'USD' ? '' : getCurrencySymbol(exp.currency)}
                  {formatCurrency(exp.amount, exp.currency)}
                </span>
                <button className="action-btn edit" onClick={() => handleEdit(exp)}>E</button>
                <button className="action-btn delete" onClick={() => handleDelete(exp.id)}>X</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingExpense ? 'EDIT EXPENSE' : 'NEW EXPENSE'}</h2>
              <button className="modal-close" onClick={resetForm}>✕</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Description</label>
                  <input type="text" className="form-input" value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label>Amount</label>
                    <input type="number" step="0.01" className="form-input" value={formData.amount}
                      onChange={e => setFormData({...formData, amount: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Currency</label>
                    <select className="form-input" value={formData.currency}
                      onChange={e => setFormData({...formData, currency: e.target.value})}
                      style={{ appearance: 'auto' }}>
                      {['USD','EUR','ARS','GBP','JPY','CAD','AUD','CHF','CNY','INR'].map(c =>
                        <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label>Date</label>
                    <input type="date" className="form-input" value={formData.date}
                      onChange={e => setFormData({...formData, date: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Paid By</label>
                    <select className="form-input" value={formData.paidBy}
                      onChange={e => setFormData({...formData, paidBy: e.target.value})}
                      style={{ appearance: 'auto' }}>
                      <option value="">Select</option>
                      {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Split Between</label>
                  <div className="checkbox-grid">
                    {users.map(u => (
                      <label key={u.id}
                        className={`checkbox-item ${formData.splitBetween.includes(u.id) ? 'selected' : ''}`}>
                        <input type="checkbox"
                          checked={formData.splitBetween.includes(u.id)}
                          onChange={e => setFormData({
                            ...formData,
                            splitBetween: e.target.checked
                              ? [...formData.splitBetween, u.id]
                              : formData.splitBetween.filter(id => id !== u.id)
                          })}
                        />
                        {u.name}
                      </label>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label>Categories</label>
                  <div className="chip-group">
                    {cats.map(c => (
                      <span key={c.id}
                        className={`chip ${formData.categories.includes(c.id) ? 'selected' : ''}`}
                        onClick={() => setFormData({
                          ...formData,
                          categories: formData.categories.includes(c.id)
                            ? formData.categories.filter(id => id !== c.id)
                            : [...formData.categories, c.id]
                        })}
                      >
                        {c.icon} {c.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <textarea className="form-input" rows={2} value={formData.notes}
                    onChange={e => setFormData({...formData, notes: e.target.value})}
                    style={{ resize: 'vertical' }} />
                </div>
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={resetForm}>CANCEL</button>
                  <button type="submit" className="btn-primary">
                    {editingExpense ? 'UPDATE' : 'ADD'} EXPENSE
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { getUsers, createUser, updateUser, deleteUser } from '../../api/mock';

const emptyForm = { name: '', email: '', preferredCurrency: 'USD' };

export const Users: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => { setUsers(getUsers()); }, []);

  const loadUsers = () => setUsers(getUsers());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      updateUser(editingUser.id, formData);
    } else {
      createUser(formData);
    }
    loadUsers();
    setFormData(emptyForm);
    setShowForm(false);
    setEditingUser(null);
  };

  const handleEdit = (user: any) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email, preferredCurrency: user.preferredCurrency });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    deleteUser(id);
    loadUsers();
  };

  return (
    <div className="calculator">
      <div className="brand-row">
        <div className="brand">USERS</div>
        <button
          onClick={() => setShowForm(true)}
          className="calc-btn"
          style={{ padding: '6px 14px', fontSize: 12, letterSpacing: 1, height: 'auto' }}
        >
          + ADD
        </button>
      </div>

      <div className="mobile-list">
        {users.length === 0 && (
          <div style={{ textAlign: 'center', padding: '20px 0', opacity: 0.5, fontSize: 12 }}>
            No users yet.
          </div>
        )}
        {users.map(user => (
          <div key={user.id} className="mobile-list-item">
            <div className="item-left">
              <div className="item-avatar">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="item-info">
                <div className="item-name">{user.name}</div>
                <div className="item-sub">{user.email} · {user.preferredCurrency}</div>
              </div>
            </div>
            <div className="item-actions">
              <button className="action-btn edit" onClick={() => handleEdit(user)}>E</button>
              <button className="action-btn delete" onClick={() => handleDelete(user.id)}>X</button>
            </div>
          </div>
        ))}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => { setShowForm(false); setEditingUser(null); setFormData(emptyForm); }}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingUser ? 'EDIT USER' : 'NEW USER'}</h2>
              <button className="modal-close" onClick={() => { setShowForm(false); setEditingUser(null); setFormData(emptyForm); }}>✕</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Name</label>
                  <input type="text" className="form-input" value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" className="form-input" value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Preferred Currency</label>
                  <select className="form-input" value={formData.preferredCurrency}
                    onChange={e => setFormData({...formData, preferredCurrency: e.target.value})}
                    style={{ appearance: 'auto' }}>
                    {['USD','EUR','ARS','GBP','JPY','CAD','AUD','CHF','CNY','INR'].map(c =>
                      <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setEditingUser(null); setFormData(emptyForm); }}>CANCEL</button>
                  <button type="submit" className="btn-primary">{editingUser ? 'UPDATE' : 'ADD'} USER</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
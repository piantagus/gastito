import React, { useState, useEffect } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../api/mock';
import { getUsers } from '../../api/mock';

const emptyForm = { name: '', icon: '📌', color: '#6B7280', isGlobal: false };

export const Categories: React.FC = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    setCategories(getCategories());
    setUsers(getUsers());
  }, []);

  const loadCategories = () => setCategories(getCategories());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...formData, createdBy: users[0]?.id || 'system' };
    if (editing) {
      updateCategory(editing.id, data);
    } else {
      createCategory(data);
    }
    loadCategories();
    setFormData(emptyForm);
    setShowForm(false);
    setEditing(null);
  };

  const handleEdit = (cat: any) => {
    setEditing(cat);
    setFormData({ name: cat.name, icon: cat.icon, color: cat.color, isGlobal: cat.isGlobal });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    deleteCategory(id);
    loadCategories();
  };

  return (
    <div className="calculator">
      <div className="brand-row">
        <div className="brand">CATEGORIES</div>
        <button
          onClick={() => setShowForm(true)}
          className="calc-btn"
          style={{ padding: '6px 14px', fontSize: 12, letterSpacing: 1, height: 'auto' }}
        >
          + ADD
        </button>
      </div>

      <div className="mobile-list">
        {categories.length === 0 && (
          <div style={{ textAlign: 'center', padding: '20px 0', opacity: 0.5, fontSize: 12 }}>
            No categories yet.
          </div>
        )}
        {categories.map(cat => (
          <div key={cat.id} className="mobile-list-item">
            <div className="item-left">
              <div style={{ fontSize: 22, marginRight: 4 }}>{cat.icon}</div>
              <div className="item-info">
                <div className="item-name">{cat.name}</div>
                <div className="item-sub">
                  <span style={{
                    display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
                    backgroundColor: cat.color, marginRight: 4, verticalAlign: 'middle'
                  }} />
                  {cat.isGlobal ? 'Global' : 'Personal'}
                </div>
              </div>
            </div>
            <div className="item-actions">
              <button className="action-btn edit" onClick={() => handleEdit(cat)}>E</button>
              <button className="action-btn delete" onClick={() => handleDelete(cat.id)}>X</button>
            </div>
          </div>
        ))}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => { setShowForm(false); setEditing(null); setFormData(emptyForm); }}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? 'EDIT CATEGORY' : 'NEW CATEGORY'}</h2>
              <button className="modal-close" onClick={() => { setShowForm(false); setEditing(null); setFormData(emptyForm); }}>✕</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label>Name</label>
                    <input type="text" className="form-input" value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Icon (emoji)</label>
                    <input type="text" className="form-input" value={formData.icon}
                      onChange={e => setFormData({...formData, icon: e.target.value})} maxLength={2} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Color</label>
                  <input type="color" value={formData.color}
                    onChange={e => setFormData({...formData, color: e.target.value})}
                    style={{ width: '100%', height: 36, padding: 2, borderRadius: 8, border: '1px solid rgba(255,255,255,.12)', background: 'rgba(0,0,0,.25)', cursor: 'pointer' }} />
                </div>
                <label className="checkbox-item" style={{ marginBottom: 16 }}>
                  <input type="checkbox" checked={formData.isGlobal}
                    onChange={e => setFormData({...formData, isGlobal: e.target.checked})} />
                  Global category (available to all users)
                </label>
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => { setShowForm(false); setEditing(null); setFormData(emptyForm); }}>CANCEL</button>
                  <button type="submit" className="btn-primary">{editing ? 'UPDATE' : 'ADD'} CATEGORY</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
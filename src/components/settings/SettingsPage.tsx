import React, { useState } from 'react';
import { getCategories, resetMockData } from '../../api/mock';

export const Settings: React.FC = () => {
  const categories = getCategories();
  const [preferredCurrency, setPreferredCurrency] = useState('USD');
  const [resetConfirm, setResetConfirm] = useState(false);
  const currencies = ['USD','EUR','ARS','GBP','JPY','CAD','AUD','CHF','CNY','INR'];

  const handleReset = () => {
    resetMockData();
    window.location.reload();
  };

  return (
    <div className="calculator">
      <div className="brand-row">
        <div className="brand">SETTINGS</div>
      </div>

      <div className="settings-group">
        <h3>Display Currency</h3>
        <select
          className="form-input"
          value={preferredCurrency}
          onChange={e => setPreferredCurrency(e.target.value)}
          style={{ appearance: 'auto' }}
        >
          {currencies.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <div style={{ fontSize: 10, marginTop: 6, opacity: 0.5, letterSpacing: 1 }}>
          Amounts shown in: <strong style={{ color: 'var(--key-op-top)' }}>{preferredCurrency}</strong>
        </div>
      </div>

      <div className="settings-group">
        <h3>Available Categories ({categories.length})</h3>
        <div className="category-grid">
          {categories.map(cat => (
            <div key={cat.id} className="category-card">
              <div className="cat-icon">{cat.icon}</div>
              <div className="cat-name">{cat.name}</div>
              <div className="cat-type">{cat.isGlobal ? 'Global' : 'Personal'}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="settings-group">
        <h3>Danger Zone</h3>
        {!resetConfirm ? (
          <button
            className="btn-secondary"
            style={{ width: '100%', textAlign: 'center' }}
            onClick={() => setResetConfirm(true)}
          >
            RESET ALL DATA
          </button>
        ) : (
          <div>
            <div style={{ fontSize: 11, color: 'var(--key-clear-top)', marginBottom: 10, letterSpacing: 1 }}>
              ⚠ This will delete all users, categories, and expenses. Are you sure?
            </div>
            <div className="form-actions">
              <button className="btn-secondary" onClick={() => setResetConfirm(false)}>CANCEL</button>
              <button className="btn-danger" onClick={handleReset}>CONFIRM RESET</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
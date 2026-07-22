import React, { useState } from 'react';
import { getCategories } from '../../api/mock';

export const Settings: React.FC = () => {
  const categories = getCategories();
  const [preferredCurrency, setPreferredCurrency] = useState('USD');
  const currencies = ['USD','EUR','ARS','GBP','JPY','CAD','AUD','CHF','CNY','INR'];

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-8 max-w-6xl mx-auto space-y-4 sm:space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-lg sm:text-2xl font-bold p-4 sm:p-6 pb-2 sm:pb-3">Settings</h2>
        <div className="p-4 sm:p-6 pt-0 sm:pt-3 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Preferred Currency</label>
            <select
              value={preferredCurrency}
              onChange={e => setPreferredCurrency(e.target.value)}
              className="w-full sm:max-w-xs p-2.5 border border-gray-300 rounded-lg text-sm bg-white"
            >
              {currencies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <p className="text-sm text-gray-500 mt-1">Display amounts in: <strong className="text-blue-600">{preferredCurrency}</strong></p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-lg sm:text-2xl font-bold p-4 sm:p-6 pb-2 sm:pb-3">Available Categories</h2>
        <div className="p-4 sm:p-6 pt-0 sm:pt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {categories.map(cat => (
            <div key={cat.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200 text-center">
              <div className="text-2xl mb-1">{cat.icon}</div>
              <div className="font-medium text-sm text-gray-900 truncate">{cat.name}</div>
              <div className="text-xs text-gray-500">{cat.isGlobal ? 'Global' : 'Personal'}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
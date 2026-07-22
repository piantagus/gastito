import React, { useState, useEffect } from 'react';
import { getUsers, createUser, updateUser, deleteUser } from '../../api/mock';

const emptyForm = { name: '', email: '', avatarUrl: '', preferredCurrency: 'USD' };

export const Users: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => { setUsers(getUsers()); }, []);

  const loadUsers = () => setUsers(getUsers());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...formData, avatarUrl: formData.avatarUrl || undefined } as any;
    if (editingUser) {
      updateUser(editingUser.id, data);
    } else {
      createUser(data);
    }
    loadUsers();
    setFormData(emptyForm);
    setShowForm(false);
    setEditingUser(null);
  };

  const handleEdit = (user: any) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl || '',
      preferredCurrency: user.preferredCurrency,
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this user?')) {
      deleteUser(id);
      loadUsers();
    }
  };

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-8 max-w-6xl mx-auto space-y-4 sm:space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <h2 className="text-xl sm:text-2xl font-bold">Users</h2>
          <button
            onClick={() => setShowForm(true)}
            className="w-full sm:w-auto text-center bg-green-600 text-white px-4 py-2.5 rounded-lg hover:bg-green-700 transition-colors text-sm sm:text-base font-medium"
          >
            + Add User
          </button>
        </div>

        {/* Mobile card list */}
        <div className="sm:hidden divide-y divide-gray-200">
          {users.length === 0 && <p className="p-4 text-gray-500 text-center text-sm">No users yet.</p>}
          {users.map(user => (
            <div key={user.id} className="p-4 space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-sm font-bold text-gray-600">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-medium text-gray-900">{user.name}</div>
                  <div className="text-sm text-gray-500">{user.email}</div>
                </div>
              </div>
              <div className="text-sm text-gray-500">
                Currency: <span className="font-medium text-gray-700">{user.preferredCurrency}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(user)} className="text-sm text-blue-600 hover:text-blue-800 font-medium">Edit</button>
                <button onClick={() => handleDelete(user.id)} className="text-sm text-red-600 hover:text-red-800 font-medium">Delete</button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Currency</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-xs font-bold text-gray-600">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      {user.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.preferredCurrency}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    <button onClick={() => handleEdit(user)} className="text-blue-600 hover:text-blue-800">Edit</button>
                    <button onClick={() => handleDelete(user.id)} className="text-red-600 hover:text-red-800">Delete</button>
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
              <h3 className="text-lg font-bold">{editingUser ? 'Edit User' : 'New User'}</h3>
              <button onClick={() => { setShowForm(false); setEditingUser(null); setFormData(emptyForm); }} className="text-gray-400 hover:text-gray-600 p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Preferred Currency</label>
                <select value={formData.preferredCurrency} onChange={e => setFormData({...formData, preferredCurrency: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm bg-white">
                  {['USD','EUR','ARS','GBP','JPY','CAD','AUD','CHF','CNY','INR'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowForm(false); setEditingUser(null); setFormData(emptyForm); }} className="flex-1 sm:flex-none px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 sm:flex-none px-4 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700">{editingUser ? 'Update' : 'Add'} User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
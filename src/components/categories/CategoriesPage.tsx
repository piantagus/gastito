import React, { useState, useEffect } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../api/mock';
import { getUsers } from '../../api/mock';

const emptyForm = { name: '', icon: '📌', color: '#6B7280', createdBy: '', isGlobal: false };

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
    const data = { ...formData, createdBy: formData.createdBy || (users[0]?.id || 'system') };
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
    setFormData({ name: cat.name, icon: cat.icon, color: cat.color, createdBy: cat.createdBy, isGlobal: cat.isGlobal });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this category?')) {
      deleteCategory(id);
      loadCategories();
    }
  };

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-8 max-w-6xl mx-auto space-y-4 sm:space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <h2 className="text-xl sm:text-2xl font-bold">Categories</h2>
          <button onClick={() => setShowForm(true)} className="w-full sm:w-auto text-center bg-indigo-600 text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors text-sm sm:text-base font-medium">+ Add Category</button>
        </div>

        {/* Mobile card grid */}
        <div className="sm:hidden grid grid-cols-2 gap-3 p-4">
          {categories.map(cat => (
            <div key={cat.id} className="border border-gray-200 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{cat.icon}</span>
                <span className="font-medium text-sm">{cat.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color }} />
                <span className="text-xs text-gray-500">{cat.isGlobal ? 'Global' : 'Personal'}</span>
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={() => handleEdit(cat)} className="text-xs text-blue-600 font-medium">Edit</button>
                <button onClick={() => handleDelete(cat.id)} className="text-xs text-red-600 font-medium">Delete</button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Icon</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Color</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {categories.map(cat => (
                <tr key={cat.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{cat.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-lg">{cat.icon}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="w-5 h-5 rounded-full inline-block align-middle mr-2" style={{ backgroundColor: cat.color }} />
                    {cat.color}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{cat.isGlobal ? 'Global' : 'Personal'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    <button onClick={() => handleEdit(cat)} className="text-blue-600 hover:text-blue-800">Edit</button>
                    <button onClick={() => handleDelete(cat.id)} className="text-red-600 hover:text-red-800">Delete</button>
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
              <h3 className="text-lg font-bold">{editing ? 'Edit Category' : 'New Category'}</h3>
              <button onClick={() => { setShowForm(false); setEditing(null); setFormData(emptyForm); }} className="text-gray-400 hover:text-gray-600 p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Icon</label>
                  <input type="text" value={formData.icon} onChange={e => setFormData({...formData, icon: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" maxLength={2} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Color</label>
                <input type="color" value={formData.color} onChange={e => setFormData({...formData, color: e.target.value})} className="w-full h-10 p-1 border border-gray-300 rounded-lg cursor-pointer" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Created By</label>
                <select value={formData.createdBy} onChange={e => setFormData({...formData, createdBy: e.target.value})} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm bg-white">
                  <option value="">Select User</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 cursor-pointer text-sm">
                <input type="checkbox" checked={formData.isGlobal} onChange={e => setFormData({...formData, isGlobal: e.target.checked})} className="rounded" />
                Global category (available to all users)
              </label>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowForm(false); setEditing(null); setFormData(emptyForm); }} className="flex-1 sm:flex-none px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 sm:flex-none px-4 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">{editing ? 'Update' : 'Add'} Category</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
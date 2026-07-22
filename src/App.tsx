import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Dashboard } from './components/dashboard/Dashboard';
import { Expenses } from './components/expenses/Expenses';
import { Users } from './components/users/UsersPage';
import { Categories } from './components/categories/CategoriesPage';
import { Settings } from './components/settings/SettingsPage';
import { Navigation } from './components/layout/Navigation';
import { Container } from './components/layout/Container';

const queryClient = new QueryClient();

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-100">
        <Navigation />
        <Container>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/users" element={<Users />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Container>
      </div>
    </QueryClientProvider>
  );
};

export default App;
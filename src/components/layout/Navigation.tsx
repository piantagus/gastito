import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'CALC', title: 'Calculator' },
  { path: '/expenses', label: 'LIST', title: 'All Expenses' },
  { path: '/users', label: 'USERS', title: 'Manage Users' },
  { path: '/categories', label: 'CATS', title: 'Categories' },
  { path: '/settings', label: 'SET', title: 'Settings' },
];

export const Navigation: React.FC = () => {
  const location = useLocation();

  return (
    <div className="nav-row">
      {navItems.map(item => (
        <Link
          key={item.path}
          to={item.path}
          title={item.title}
          className={`nav-btn ${location.pathname === item.path ? 'current' : ''}`}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
};
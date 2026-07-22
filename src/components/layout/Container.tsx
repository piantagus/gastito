import React from 'react';

export const Container: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <main className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto">
        {children}
      </div>
    </main>
  );
};
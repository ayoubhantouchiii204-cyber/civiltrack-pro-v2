import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { SettingsProvider } from '../contexts/SettingsContext';

export function AuthLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Chargement...</div>;
  }

  // If already authenticated and trying to access auth pages, redirect to dashboard
  if (isAuthenticated) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return (
    <SettingsProvider>
      <div className="min-h-screen bg-slate-50 dark:bg-dark-bg flex flex-col justify-center py-12 sm:px-6 lg:px-8 transition-colors duration-200">
        <div className="absolute top-4 right-4">
          {/* Optional: Add language/theme toggles here if needed, but keeping it clean for now */}
        </div>
        <Outlet />
      </div>
    </SettingsProvider>
  );
}

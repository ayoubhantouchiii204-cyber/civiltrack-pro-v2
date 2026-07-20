import React from 'react';
import { Logo } from './Logo';
import { BRANDING } from '../config/branding';

export const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 bg-slate-50 dark:bg-dark-bg flex flex-col items-center justify-center z-50">
      <div className="animate-pulse flex flex-col items-center">
        <Logo className="w-24 h-24 mb-8" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary uppercase tracking-wider mb-2">{BRANDING.appName}</h1>
        <p className="text-slate-500 dark:text-dark-text-disabled font-medium animate-bounce">Loading Project Management Platform...</p>
      </div>
    </div>
  );
};

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../../components/Logo';
import { BRANDING } from '../../config/branding';

export function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
      <Logo className="w-20 h-20 mx-auto mb-6 text-blue-600" />
      <h2 className="text-4xl font-extrabold text-slate-900 dark:text-dark-text-primary uppercase tracking-wider mb-2">
        {BRANDING.appName}
      </h2>
      <p className="text-lg text-slate-600 dark:text-dark-text-disabled font-medium mb-10">
        Bienvenue sur la plateforme de gestion de projets
      </p>

      <div className="space-y-4">
        <button
          onClick={() => navigate('/auth/login')}
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors"
        >
          Se connecter
        </button>
        <button
          onClick={() => navigate('/auth/register')}
          className="w-full flex justify-center py-3 px-4 border border-slate-300 dark:border-dark-border rounded-lg text-sm font-medium text-slate-700 dark:text-dark-text-primary bg-white dark:bg-dark-surface hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm transition-colors"
        >
          Créer un compte
        </button>
      </div>
    </div>
  );
}

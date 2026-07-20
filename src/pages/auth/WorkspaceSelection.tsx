import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../../components/Logo';
import { useAuth } from '../../contexts/AuthContext';
import { Building2, Plus, ArrowRight } from 'lucide-react';

export function WorkspaceSelection() {
  const navigate = useNavigate();
  const { setWorkspace, user } = useAuth();
  
  // Dummy workspaces
  const workspaces = [
    { id: '1', name: 'Espace Personnel' },
    { id: '2', name: 'Entreprise ABC' },
  ];

  const handleSelectWorkspace = (id: string) => {
    setWorkspace(id);
    navigate('/app/dashboard');
  };

  return (
    <>
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Logo className="w-16 h-16 mx-auto mb-4 text-blue-600" />
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-dark-text-primary uppercase tracking-wider">
          Choisissez un espace
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-dark-text-disabled font-medium">
          Bonjour {user?.name}, où souhaitez-vous travailler aujourd'hui ?
        </p>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-dark-surface py-8 px-4 shadow sm:rounded-lg sm:px-10 border-[1.5px] border-slate-200 dark:border-dark-border">
          <div className="space-y-4">
            {workspaces.map((workspace) => (
              <button
                key={workspace.id}
                onClick={() => handleSelectWorkspace(workspace.id)}
                className="w-full flex items-center justify-between p-4 border border-slate-200 dark:border-dark-border rounded-lg hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors text-left"
              >
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mr-4 text-slate-500 dark:text-slate-400">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">{workspace.name}</p>
                    <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Espace de travail</p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400" />
              </button>
            ))}

            <button
              onClick={() => {
                // Navigate to a create workspace flow (for now just use personal)
                handleSelectWorkspace('new');
              }}
              className="w-full flex items-center justify-center p-4 border border-dashed border-slate-300 dark:border-dark-border rounded-lg hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors text-slate-600 dark:text-dark-text-secondary"
            >
              <Plus className="w-5 h-5 mr-2" />
              <span className="text-sm font-medium">Créer un nouvel espace</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

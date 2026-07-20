import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useBlocker } from 'react-router-dom';
import { useSettings } from './SettingsContext';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface AutoSaveContextType {
  status: SaveStatus;
  lastSavedAt: string | null;
  registerAutoSave: (isDirty: boolean, onSave: () => Promise<void> | void) => void;
  markSaved: () => void;
  markError: () => void;
  markSaving: () => void;
}

export const AutoSaveContext = createContext<AutoSaveContextType | null>(null);

export function AutoSaveProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<SaveStatus>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // We keep track of the current dirty state and save function
  const saveFnRef = useRef<(() => Promise<void> | void) | null>(null);
  const isDirtyRef = useRef<boolean>(false);
  
  // React Router Navigation Protection
  const [isDirtyState, setIsDirtyState] = useState(false);
  
  const { autoBackupEnabled, autoBackupInterval, t } = useSettings();

  const registerAutoSave = (isDirty: boolean, onSave: () => Promise<void> | void) => {
    isDirtyRef.current = isDirty;
    if (isDirtyState !== isDirty) setIsDirtyState(isDirty);
    saveFnRef.current = onSave;
  };

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirtyState && currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (blocker.state === "blocked") {
      if (window.confirm("Vous avez des modifications non enregistrées. Êtes-vous sûr de vouloir quitter ?")) {
        blocker.proceed();
      } else {
        blocker.reset();
      }
    }
  }, [blocker]);

  const markSaved = () => {
    setStatus('saved');
    setLastSavedAt(new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    setTimeout(() => {
      setStatus('idle');
    }, 3000);
  };

  const markError = () => {
    setStatus('error');
    setTimeout(() => {
      setStatus('idle');
    }, 3000);
  };
  
  const markSaving = () => setStatus('saving');

  useEffect(() => {
    const intervalMs = autoBackupInterval * 60 * 1000;
    const interval = setInterval(async () => {
      if (autoBackupEnabled && isDirtyRef.current && saveFnRef.current) {
        setStatus('saving');
        try {
          await saveFnRef.current();
          isDirtyRef.current = false;
          markSaved();
        } catch (error) {
          markError();
        }
      }
    }, intervalMs);

    return () => clearInterval(interval);
  }, [autoBackupEnabled, autoBackupInterval]);

  // Unsaved changes protection
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirtyRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  return (
    <AutoSaveContext.Provider value={{ status, lastSavedAt, registerAutoSave, markSaved, markError, markSaving }}>
      {children}
    </AutoSaveContext.Provider>
  );
}

export const useAutoSave = () => {
  const context = useContext(AutoSaveContext);
  if (!context) {
    // Return a dummy context if not wrapped (for safety)
    return {
      status: 'idle',
      lastSavedAt: null,
      registerAutoSave: () => {},
      markSaved: () => {},
      markError: () => {},
      markSaving: () => {}
    } as AutoSaveContextType;
  }
  return context;
};

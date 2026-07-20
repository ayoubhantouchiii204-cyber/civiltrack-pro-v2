import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { User, LogOut, Plus, Check } from 'lucide-react';
import { cn } from '../../lib/utils';

export function UserAccountMenu() {
  const { user, accounts, switchAccount, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowLogoutConfirm(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  const handleLogoutConfirm = () => {
    logout();
    navigate('/auth/login');
  };

  const handleAddAccount = () => {
    setIsOpen(false);
    navigate('/auth/login'); // Or a specific add-account route
  };

  const getInitials = (name?: string) => name ? name.substring(0, 2).toUpperCase() : "AD";

  return (
    <div className="relative" ref={menuRef}>
      {/* Trigger Avatar */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="focus:outline-none flex items-center"
      >
        <Avatar className="h-9 w-9 cursor-pointer ring-2 ring-transparent hover:ring-blue-200 transition-all border border-slate-200 dark:border-dark-border">
          <AvatarImage src={user.photoURL || "https://i.pravatar.cc/150?u=a042581f4e29026024d"} alt={user.name} />
          <AvatarFallback className="bg-blue-600 text-white font-bold text-xs">{getInitials(user.name)}</AvatarFallback>
        </Avatar>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-dark-surface rounded-2xl shadow-xl border border-slate-200 dark:border-dark-border overflow-hidden z-50 transform origin-top-right transition-all duration-200 animate-in fade-in zoom-in-95">
          
          {/* Header */}
          <div className="p-4 border-b border-slate-100 dark:border-dark-border bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 border-2 border-white dark:border-dark-surface shadow-sm">
                <AvatarImage src={user.photoURL || "https://i.pravatar.cc/150?u=a042581f4e29026024d"} alt={user.name} />
                <AvatarFallback className="bg-blue-600 text-white font-bold text-sm">{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-semibold text-slate-900 dark:text-dark-text-primary truncate">{user.name}</span>
                <span className="text-xs text-slate-500 dark:text-dark-text-disabled truncate">{user.email}</span>
              </div>
            </div>
          </div>

          {!showLogoutConfirm ? (
            <div className="p-2 space-y-1">
              {/* Profile Option */}
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/app/profile');
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-700 dark:text-dark-text-secondary rounded-lg hover:bg-slate-100 dark:hover:bg-dark-bg transition-colors"
              >
                <User className="w-4 h-4 text-slate-500 dark:text-dark-text-placeholder" />
                Mon Profil
              </button>

              <div className="h-px bg-slate-100 dark:bg-dark-border my-2 mx-2"></div>

              {/* Other Accounts */}
              {accounts.length > 1 && (
                <div className="px-3 py-2">
                  <span className="text-xs font-semibold text-slate-400 dark:text-dark-text-disabled uppercase tracking-wider">Comptes</span>
                  <div className="mt-2 space-y-1">
                    {accounts.map(acc => (
                      <button
                        key={acc.id}
                        onClick={() => {
                          if (acc.id !== user.id) {
                            switchAccount(acc.id);
                            setIsOpen(false);
                          }
                        }}
                        className={cn(
                          "w-full flex items-center justify-between px-2 py-1.5 text-sm rounded-md transition-colors",
                          acc.id === user.id 
                            ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-medium" 
                            : "text-slate-600 dark:text-dark-text-disabled hover:bg-slate-50 dark:hover:bg-dark-bg"
                        )}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <Avatar className="h-5 w-5">
                            <AvatarImage src={acc.photoURL || `https://i.pravatar.cc/150?u=${acc.id}`} />
                            <AvatarFallback className="bg-slate-300 text-slate-700 text-[10px]">{getInitials(acc.name)}</AvatarFallback>
                          </Avatar>
                          <span className="truncate">{acc.name}</span>
                        </div>
                        {acc.id === user.id && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Add Account Option */}
              <button
                onClick={handleAddAccount}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-700 dark:text-dark-text-secondary rounded-lg hover:bg-slate-100 dark:hover:bg-dark-bg transition-colors"
              >
                <Plus className="w-4 h-4 text-slate-500 dark:text-dark-text-placeholder" />
                Ajouter un compte
              </button>

              <div className="h-px bg-slate-100 dark:bg-dark-border my-2 mx-2"></div>

              {/* Logout Option */}
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 dark:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <LogOut className="w-4 h-4 text-red-500" />
                Déconnexion
              </button>
            </div>
          ) : (
            <div className="p-4 bg-red-50 dark:bg-red-900/10">
              <p className="text-sm font-medium text-red-800 dark:text-red-300 mb-4 text-center">
                Êtes-vous sûr de vouloir vous déconnecter ?
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 px-3 py-1.5 text-sm font-medium text-slate-600 dark:text-dark-text-secondary bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-lg hover:bg-slate-50 dark:hover:bg-dark-bg transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleLogoutConfirm}
                  className="flex-1 px-3 py-1.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors shadow-sm"
                >
                  Déconnexion
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

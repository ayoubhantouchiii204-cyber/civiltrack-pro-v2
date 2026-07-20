import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import { useNotificationsData } from '../hooks/useNotificationsData';
import { useAutoSave } from '../contexts/AutoSaveContext';
import { useSettings } from '../contexts/SettingsContext';
import { Logo } from './Logo';
import { BRANDING } from '../config/branding';
import { 
  LayoutDashboard, 
  Briefcase, 
  Calculator, 
  CalendarDays, 
  ClipboardList, 
  PieChart, 
  FileText, 
  Camera, 
  Bell, 
  Users, 
  Sparkles, 
  FolderOpen, 
  Settings,
  Info,
  Menu,
  Search,
  LogOut
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

import { UserAccountMenu } from './auth/UserAccountMenu';

const getNavItems = (t: any) => [
  { name: t('nav.dashboard'), path: '/app/dashboard', icon: LayoutDashboard },
  { name: t('nav.projects'), path: '/app/projects', icon: Briefcase },
  { name: t('nav.boq'), path: '/app/boq', icon: Calculator },
  { name: t('nav.schedule'), path: '/app/schedule', icon: CalendarDays },
  { name: t('nav.progress'), path: '/app/progress', icon: ClipboardList },
  { name: t('nav.analytics'), path: '/app/analytics', icon: PieChart },
  { name: t('nav.reports'), path: '/app/reports', icon: FileText },
  { name: t('nav.photos'), path: '/app/photos', icon: Camera },
  { name: t('nav.notifications'), path: '/app/notifications', icon: Bell },
  { name: t('nav.stakeholders'), path: '/app/stakeholders', icon: Users },
  { name: t('nav.ai'), path: '/app/ai', icon: Sparkles },
  { name: t('nav.files'), path: '/app/files', icon: FolderOpen },
  { name: t('nav.settings'), path: '/app/settings', icon: Settings },
  { name: t('nav.about'), path: '/app/about', icon: Info },
];

export function Layout() {
  const { notifications } = useNotificationsData();
  const unreadCount = notifications.filter(n => !n.isRead).length;
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const { status, lastSavedAt } = useAutoSave();
  const { user, logout } = useAuth();
  const { t } = useSettings();
  const navItems = getNavItems(t);

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-dark-bg text-slate-900 dark:text-dark-text-primary font-sans">
      {/* Sidebar */}
      <aside 
        className={cn(
          "bg-white dark:bg-dark-sidebar border-r border-slate-200 dark:border-dark-border transition-all duration-300 flex flex-col",
          sidebarOpen ? "w-64" : "w-20"
        )}
      >
        <div className="flex h-20 items-center px-4 border-b border-slate-200 dark:border-dark-border">
          {sidebarOpen ? (
            <div className="flex flex-col gap-1 w-full text-slate-800 dark:text-dark-text-secondary">
              <div className="flex items-center gap-2 font-bold text-blue-800 dark:text-blue-400">
                <Logo className="w-8 h-8" />
                <span className="text-xl tracking-tight uppercase">{BRANDING.appName}</span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-dark-text-disabled font-medium leading-tight">{BRANDING.tagline}</p>
            </div>
          ) : (
            <div className="mx-auto flex flex-col items-center">
               <Logo className="w-8 h-8" />
            </div>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-hide">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isAi = item.path === '/ai';
            const isActive = location.pathname === item.path || (item.path === '/projects' && location.pathname.startsWith('/projects/'));
            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={!sidebarOpen ? item.name : undefined}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  isActive 
                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 " 
                    : "text-slate-600 dark:text-dark-text-disabled hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 hover:text-slate-900 dark:hover:text-dark-text-primary",
                  isAi && !isActive && "bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 dark:text-indigo-400 hover:from-indigo-100 hover:to-purple-100",
                  isAi && isActive && "bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-800 dark:text-indigo-300 ",
                  !sidebarOpen && "justify-center px-0"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-blue-600 dark:text-blue-500" : "text-slate-400 dark:text-dark-text-placeholder", isAi && "text-indigo-500")} />
                {sidebarOpen && <span>{item.name}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-dark-border">
          <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-dark-text-disabled hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 hover:text-red-600 dark:text-red-500 transition-all">
            <LogOut className="w-5 h-5 text-slate-400 dark:text-dark-text-placeholder" />
            {sidebarOpen && <span>{t('nav.logout') || 'Déconnexion'}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden print:overflow-visible bg-slate-50/50 dark:bg-dark-surface/50 print:bg-white dark:bg-dark-bg">
        {/* Top Header */}
        <header className="h-16 bg-white dark:bg-dark-topbar border-b border-slate-200 dark:border-dark-border flex items-center justify-between px-6 shrink-0 print:hidden">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 -ml-2 text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex flex-col ml-2 hidden md:block">
              <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-dark-text-placeholder font-medium uppercase tracking-wider">
                <span>{BRANDING.appName}</span>
                <span className="text-slate-300 dark:text-dark-text-disabled">/</span>
                <span className="text-blue-600 dark:text-blue-500">{user?.workspaceId === "1" ? "Espace Personnel" : (user?.workspaceId === "2" ? "Entreprise ABC" : "Espace de travail")}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative w-64 hidden lg:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-text-placeholder" />
              <input 
                type="text" 
                placeholder="Rechercher..." 
                className="w-full pl-9 pr-4 py-1.5 bg-slate-100 dark:bg-dark-input border-none rounded-full text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            
            <div className="flex items-center gap-2 rounded-full border-[1.5px] border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-dark-bg px-4 py-1.5 text-sm font-medium hidden md:flex">
              {status === 'saving' && <><div className="h-2 w-2 rounded-full bg-yellow-50 dark:bg-yellow-900/200 shadow-[0_0_8px_#eab308]"></div><span className="text-slate-600 dark:text-dark-text-disabled">Sauvegarde...</span></>}
              {status === 'saved' && <><div className="h-2 w-2 rounded-full bg-emerald-50 dark:bg-emerald-900/300 shadow-[0_0_8px_#10b981]"></div><span className="text-slate-600 dark:text-dark-text-disabled">Modifications enregistrées</span></>}
              {status === 'error' && <><div className="h-2 w-2 rounded-full bg-red-50 dark:bg-red-900/300 shadow-[0_0_8px_#ef4444]"></div><span className="text-slate-600 dark:text-dark-text-disabled">Échec de sauvegarde</span></>}
              {status === 'idle' && lastSavedAt && <><div className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-600"></div><span className="text-slate-500 dark:text-dark-text-disabled text-xs">Dernière sauvegarde: {lastSavedAt}</span></>}
              {status === 'idle' && !lastSavedAt && <><div className="h-2 w-2 rounded-full bg-emerald-50 dark:bg-emerald-900/300 shadow-[0_0_8px_#10b981]"></div><span className="text-slate-600 dark:text-dark-text-disabled">En direct</span></>}
            </div>
            
            <Link to="/app/notifications" className="relative p-2 text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface rounded-full transition-colors">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-red-50 dark:bg-red-900/300 rounded-full border-2 border-white flex items-center justify-center text-[9px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
            
            <div className="h-8 w-px bg-slate-200 dark:bg-dark-border mx-2 hidden sm:block"></div>
            
            <UserAccountMenu />
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-4 md:p-8 print:p-0 print:overflow-visible">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

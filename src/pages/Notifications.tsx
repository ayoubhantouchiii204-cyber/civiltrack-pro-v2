import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotificationsData, AppNotification } from '../hooks/useNotificationsData';
import { BRANDING } from '../config/branding';
import { 
  Bell, Calendar, 
  Activity, ShieldAlert, 
  Filter, ChevronDown, Trash2, 
  Archive, CheckSquare, Square, 
  AlertTriangle, AlertCircle, Info, LayoutDashboard, Briefcase, ExternalLink, MailOpen, Mail
} from 'lucide-react';

export function Notifications() {
  const navigate = useNavigate();
  const { notifications, isLoading, markAsRead, markAsUnread, archive, deleteNotifs } = useNotificationsData();

  const [projects, setProjects] = useState<any[]>([]);
  useEffect(() => {
    const raw = localStorage.getItem('civiltrack_projects');
    if (raw) setProjects(JSON.parse(raw));
  }, []);

  // Filters
  const [selectedProject, setSelectedProject] = useState<string | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read'>('all');
  
  // Multi-select

  const filteredAndSorted = useMemo(() => {
     let result = notifications.filter(n => !n.isArchived); // default view hides archived

     if (statusFilter === 'unread') result = result.filter(n => !n.isRead);
     if (statusFilter === 'read') result = result.filter(n => n.isRead);
     
     if (selectedProject !== 'all') result = result.filter(n => String(n.projectId) === String(selectedProject));

     // Already sorted by date descending in the hook
     return result;
  }, [notifications, statusFilter, selectedProject]);

  const handleNotificationClick = (n: AppNotification) => {
      markAsRead([n.id]);
      navigate(n.linkTo);
  };

  const getPriorityColor = (p: string) => {
      if (p === 'Critical') return 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-500 border-red-200 dark:border-red-800';
      if (p === 'Important') return 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800';
      if (p === 'Medium') return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800';
      return 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-500 border-blue-200 dark:border-blue-800';
  };

  const getPriorityIcon = (p: string) => {
      if (p === 'Critical') return <AlertTriangle className="w-5 h-5" />;
      if (p === 'Important') return <AlertCircle className="w-5 h-5" />;
      if (p === 'Medium') return <Info className="w-5 h-5" />;
      return <Info className="w-5 h-5" />;
  };

  const currentProjectName = selectedProject === 'all' 
    ? 'Tous les Projets' 
    : projects.find(p => String(p.id) === String(selectedProject))?.name || 'Projet Inconnu';

  const getModuleName = (category: string) => {
    switch(category) {
      case 'Planning': return 'Planning';
      case 'BOQ': return 'Bill of Quantities';
      case 'DailySiteReports': return 'Daily Site Reports';
      case 'Reports': return 'Reports';
      case 'Analytics': return 'Analytics';
      case 'Contract': return 'Projects';
      case 'Incident': return 'Daily Site Reports';
      default: return 'Projects';
    }
  }

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-6 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight flex items-center gap-2">
            <Bell className="w-6 h-6 text-slate-900 dark:text-dark-text-primary" />
            Notifications
          </h1>
        </div>
        
        <div className="flex flex-col sm:flex-row sm:flex-wrap md:flex-nowrap items-center gap-3 w-full">
          <div className="flex items-center gap-2 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg p-1 w-full sm:w-auto h-10">
            <Briefcase className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder ml-2" />
            <select 
              value={selectedProject} 
              onChange={(e) => setSelectedProject(e.target.value)}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 text-slate-700 dark:text-dark-text-secondary py-1 cursor-pointer outline-none w-full sm:w-40"
            >
              <option value="all">Tous les Projets</option>
              {projects.map(p => (
                <option key={p.id} value={String(p.id)}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg p-1 w-full sm:w-auto h-10">
            <Filter className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder ml-2" />
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 text-slate-700 dark:text-dark-text-secondary py-1 cursor-pointer outline-none w-full sm:w-auto"
            >
              <option value="all">Tous (Lus/Non lus)</option>
              <option value="unread">Non lus uniquement</option>
              <option value="read">Lus uniquement</option>
            </select>
          </div>
          <button 
            onClick={() => {
              const unreadIds = filteredAndSorted.filter(n => !n.isRead).map(n => n.id);
              if (unreadIds.length) markAsRead(unreadIds);
            }} 
            className="flex items-center justify-center gap-2 px-4 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border text-slate-700 dark:text-dark-text-secondary rounded-lg text-sm font-medium hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors w-full sm:w-auto h-10 shrink-0"
          >
            <MailOpen className="w-4 h-4" />
            Tout marquer comme lu
          </button>
          <button 
            onClick={() => {
              const readIds = filteredAndSorted.filter(n => n.isRead).map(n => n.id);
              if (readIds.length) deleteNotifs(readIds);
            }} 
            className="flex items-center justify-center gap-2 px-4 bg-red-50 text-red-600 border-[1.5px] border-red-100 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors dark:bg-red-900/20 dark:border-red-900/30 dark:text-red-400 dark:hover:bg-red-900/30 w-full sm:w-auto h-10 shrink-0 md:ml-auto"
          >
            <Trash2 className="w-4 h-4" />
            Supprimer les notifications lues
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div id="notifications-report-content" className="bg-transparent">

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500 dark:text-dark-text-disabled print:hidden">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900 dark:border-white mb-4"></div>
            <p>Loading notifications...</p>
          </div>
        ) : filteredAndSorted.length === 0 ? (
          <div className="theme-card p-12 text-center flex flex-col items-center justify-center">
             <div className="w-16 h-16 bg-slate-50 dark:bg-dark-bg rounded-full flex items-center justify-center mb-4">
                <CheckSquare className="w-8 h-8 text-slate-400 dark:text-dark-text-placeholder" />
             </div>
             <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mb-2">Aucune notification</h3>
             <p className="text-slate-500 dark:text-dark-text-disabled max-w-md mx-auto text-sm">
               Vous êtes à jour ! Aucune notification ne correspond à vos filtres.
             </p>
          </div>
        ) : (
          <div className="space-y-4">
             {filteredAndSorted.map(n => (
               <div key={n.id} className={`bg-white dark:bg-dark-surface border ${n.isRead ? 'border-slate-200 dark:border-dark-border' : 'border-slate-300 dark:border-dark-border '} rounded-xl overflow-hidden group print:break-inside-avoid print:border-slate-200 dark:border-dark-border`}>
                 <div className="flex flex-col sm:flex-row items-start p-5 gap-4">
                   {/* Priority Icon */}
                   <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${getPriorityColor(n.priority)}`}>
                     {n.icon ? <span className="text-xl">{n.icon}</span> : getPriorityIcon(n.priority)}
                   </div>

                   {/* Content */}
                   <div className="flex-1 min-w-0">
                     <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                       <div className="flex items-center gap-2">
                           <h3 className={`text-base tracking-tight ${!n.isRead ? 'font-bold text-slate-900 dark:text-dark-text-primary' : 'font-semibold text-slate-700 dark:text-dark-text-secondary'}`}>
                             {n.title}
                           </h3>
                           {n.isResolved && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400 border border-green-200 dark:border-green-800">
                                RÉSOLU
                              </span>
                           )}
                       </div>
                       <span className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled whitespace-nowrap">
                         {new Date(n.date).toLocaleDateString('fr-FR')}
                       </span>
                     </div>
                     
                     <div className="space-y-1.5 mb-4">
                       <p className="text-sm text-slate-600 dark:text-dark-text-disabled">
                         <span className="font-medium text-slate-900 dark:text-dark-text-primary">Projet :</span> {n.projectName}
                       </p>
                       {n.details && n.details.map((detail, idx) => (
                         <p key={idx} className="text-sm text-slate-600 dark:text-dark-text-disabled">
                           <span className="font-medium text-slate-900 dark:text-dark-text-primary">{detail.label}:</span> {detail.value}
                         </p>
                       ))}
                       <p className="text-sm text-slate-600 dark:text-dark-text-disabled mt-2 whitespace-pre-wrap">
                         {n.description}
                       </p>
                     </div>

                     {/* Actions */}
                     <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 dark:border-dark-border print:hidden">
                       <button 
                         onClick={() => handleNotificationClick(n)}
                         className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 dark:bg-dark-secondary text-white dark:text-dark-text-primary rounded-md text-sm font-medium hover:bg-slate-800 dark:hover:bg-dark-border dark:bg-dark-secondary transition-colors"
                       >
                         <ExternalLink className="w-4 h-4" />
                         Open {getModuleName(n.category)}
                       </button>

                       <button 
                         onClick={() => n.isRead ? markAsUnread([n.id]) : markAsRead([n.id])}
                         className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-dark-surface text-slate-600 dark:text-dark-text-disabled border-[1.5px] border-slate-200 dark:border-dark-border rounded-md text-sm font-medium hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors"
                       >
                         {n.isRead ? <Mail className="w-4 h-4" /> : <MailOpen className="w-4 h-4" />}
                         {n.isRead ? 'Marquer comme non lu' : 'Marquer comme lu'}
                       </button>

                       <button 
                         onClick={() => archive([n.id])}
                         className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-dark-surface text-slate-600 dark:text-dark-text-disabled border-[1.5px] border-slate-200 dark:border-dark-border rounded-md text-sm font-medium hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors ml-auto sm:ml-0"
                       >
                         <Archive className="w-4 h-4" /> Archive
                       </button>

                       <button 
                         onClick={() => deleteNotifs([n.id])}
                         className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-dark-surface text-red-600 dark:text-red-500 border border-red-200 dark:border-red-800 rounded-md text-sm font-medium hover:bg-red-50 dark:bg-red-900/30 transition-colors"
                       >
                         <Trash2 className="w-4 h-4" /> Supprimer
                       </button>
                     </div>
                   </div>
                 </div>
               </div>
             ))}
          </div>
        )}
      </div>


    </div>
  );
}

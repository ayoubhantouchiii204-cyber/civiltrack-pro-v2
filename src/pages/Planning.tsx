import { useSettings } from '../contexts/SettingsContext';
import React, { useState, useEffect } from 'react';
import { useAutoSave } from '../contexts/AutoSaveContext';
import { Card, CardContent } from '../components/ui/card';
import { Progress as UIProgress } from '../components/ui/progress';
import { CalendarDays, Filter, Plus, Search, ArrowLeft, Save, X, Edit, Trash2, LayoutList, Calendar, CheckCircle2, AlertTriangle, Clock, Printer, Download } from 'lucide-react';
import { Gantt, Task as GanttTask, ViewMode } from 'gantt-task-react';
import "gantt-task-react/dist/index.css";
import { generatePlanningPDF } from '../utils/printPlanning';

// Helper for numbers
const parseNum = (val: any) => {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  const str = String(val).replace(/\s/g, '').replace(',', '.');
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
};

const sortAndRenumberTasks = (tasksList: AppTask[]): AppTask[] => {
  return [...tasksList].sort((a, b) => {
    const aStart = new Date(a.startDate || 0).getTime() || 0;
    const bStart = new Date(b.startDate || 0).getTime() || 0;
    if (aStart !== bStart) return aStart - bStart;

    const aEnd = new Date(a.endDate || 0).getTime() || 0;
    const bEnd = new Date(b.endDate || 0).getTime() || 0;
    if (aEnd !== bEnd) return aEnd - bEnd;

    return (a.name || '').localeCompare(b.name || '');
  }).map((task, index) => ({
    ...task,
    displayNumber: index + 1
  }));
};

export interface AppTask {
  id: string;
  boqId?: string;
  displayNumber?: number;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  duration: number;
  status: string;
  progress: number;
  remarks: string;
  responsible: string;
  priority: string;
  dependencies?: string[];
  contractQuantity?: number;
  executedQuantity?: number;
}

export function Planning({ projectId }: { projectId?: number }) {
  const { t } = useSettings();
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [tasks, setTasks] = useState<AppTask[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Day);
  const [showGantt, setShowGantt] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<AppTask | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<AppTask | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printOptions, setPrintOptions] = useState({ taskList: true, ganttChart: true });
  const [toastMessage, setToastMessage] = useState('');
  const { registerAutoSave, markSaved } = useAutoSave();
  const [isDirty, setIsDirty] = useState(false);
  const [pendingTasks, setPendingTasks] = useState<any[]>([]);
  
  // Load projects
  
  
  useEffect(() => {
    const loadProjects = () => {
      const savedProjects = localStorage.getItem('civiltrack_projects');
      if (savedProjects) {
        const parsed = JSON.parse(savedProjects);
        setProjects(parsed);
        
        // Use functional state update to access the latest selectedProject without adding it to dependencies
        setSelectedProject(currentSelected => {
          const targetId = projectId || currentSelected?.id;
          if (targetId) {
            const found = parsed.find((p: any) => String(p.id) === String(targetId));
            if (found) {
              // We can't call handleSelectProject directly here because it updates state.
              // Instead, we just trigger the sync logic inline or via another effect.
              return found;
            }
          }
          return currentSelected;
        });
      }
    };

    loadProjects();
    
    const handleUpdate = () => {
      loadProjects();
    };
    
    window.addEventListener('projectsUpdated', handleUpdate);
    return () => window.removeEventListener('projectsUpdated', handleUpdate);
  }, [projectId]);

  // Synchronize when selectedProject changes
  useEffect(() => {
    if (selectedProject) {
      syncBoqToPlanning(selectedProject, projects);
    }
  }, [selectedProject?.boqFile, selectedProject?.id]); // depend on boqFile to re-sync when BOQ changes



  const handleSelectProject = (project: any, allProjects: any[] = projects) => {
    setSelectedProject(project);
    syncBoqToPlanning(project, allProjects);
  };

  const syncBoqToPlanning = (project: any, allProjects: any[]) => {
            let currentTasks: AppTask[] = project.planningTasks || [];
    const boqData = project.boqFile?.parsedData || [];
    const deletedBoqIds = project.deletedBoqTasks || [];
    let hasChanges = false;

    // 1. Remove deleted BOQ tasks
    const boqIds = boqData.map((b: any) => b.id);
    const initialLen = currentTasks.length;
    currentTasks = currentTasks.filter(t => {
      if (t.boqId && !boqIds.includes(t.boqId)) {
        return false;
      }
      return true;
    });
    if (currentTasks.length !== initialLen) hasChanges = true;

    // 2. Add or Update BOQ tasks
    boqData.forEach((boqItem: any) => {
      
      
      const qty = parseNum(boqItem.qty);
      const execQty = parseNum(boqItem.execQty);
      const progress = qty > 0 ? (execQty / qty) * 100 : 0;
      const taskName = boqItem.desc || boqItem.name || boqItem.id || 'Tâche BOQ';
      
      let existingTask = currentTasks.find(t => t.boqId === String(boqItem.id));
      if (!existingTask) {
        // Attempt to repair by name or id format
        existingTask = currentTasks.find(t => !t.boqId && (t.id === 'task_' + boqItem.id || t.name === taskName));
        if (existingTask) {
          existingTask.boqId = String(boqItem.id);
          hasChanges = true;
        }
      }
      if (!existingTask) {
        let startDate = project.rawStartDate;
        if (!startDate || isNaN(new Date(startDate).getTime())) {
          startDate = new Date().toISOString().split('T')[0];
        }
        const endDate = new Date(new Date(startDate).getTime() + 7*24*60*60*1000).toISOString().split('T')[0];
        
        currentTasks.push({
          id: 'task_' + boqItem.id,
          boqId: boqItem.id,
          name: taskName,
          description: '',
          startDate: startDate,
          endDate: endDate,
          duration: 7,
          status: progress >= 100 ? 'Terminé' : (progress > 0 ? 'En cours' : 'Planifié'),
          progress: progress,
          contractQuantity: qty,
          executedQuantity: execQty,
          remarks: '',
          responsible: '',
          priority: 'Moyenne'
        });
        hasChanges = true;
      } else {
        if (existingTask.name !== taskName || existingTask.progress !== progress || existingTask.contractQuantity !== qty || existingTask.executedQuantity !== execQty) {
          existingTask.name = taskName;
          existingTask.progress = progress;
          existingTask.contractQuantity = qty;
          existingTask.executedQuantity = execQty;
          existingTask.status = progress >= 100 ? 'Terminé' : (progress > 0 && existingTask.status !== 'En retard' ? 'En cours' : existingTask.status);
          hasChanges = true;
        }
      }
    });

    const sortedTasks = sortAndRenumberTasks(currentTasks);
    setTasks(sortedTasks);
    
  };

  const saveTasksToProject = (project: any, tasksToSave: AppTask[], allProjects: any[] = projects, deletedBoqIds?: string[]) => {
    markSaved();
    const updatedProjects = allProjects.map(p => {
      if (p.id === project.id) {
        return { 
          ...p, 
          planningTasks: tasksToSave,
          ...(deletedBoqIds ? { deletedBoqTasks: deletedBoqIds } : {})
        };
      }
      return p;
    });
    try { localStorage.setItem('civiltrack_projects', JSON.stringify(updatedProjects)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde. Veuillez vérifier la taille des données.'); return; }
    window.dispatchEvent(new Event('projectsUpdated'));
    setProjects(updatedProjects);
    
    const updatedSelected = updatedProjects.find(p => p.id === project.id);
    if (updatedSelected) setSelectedProject(updatedSelected);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    
    // Check if new or edit
    const isNew = !tasks.find(t => t.id === editingTask.id);
    const newTasks = isNew ? [...tasks, editingTask] : tasks.map(t => t.id === editingTask.id ? editingTask : t);
    const sortedTasks = sortAndRenumberTasks(newTasks);
    
    setTasks(sortedTasks);
    saveTasksToProject(selectedProject, sortedTasks);
    setShowTaskModal(false);
    setToastMessage('Modifications enregistrées avec succès.');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  
  const handleDeleteTask = (task: AppTask) => {
    setTaskToDelete(task);
  };

  const confirmDeleteTask = () => {
    if (!taskToDelete) return;
    
    if (taskToDelete.boqId) {
      const newTasks = tasks.filter(t => t.id !== taskToDelete.id);
      const sortedTasks = sortAndRenumberTasks(newTasks);
      const newDeletedIds = [...(selectedProject.deletedBoqTasks || []), taskToDelete.boqId];
      setTasks(sortedTasks);
      saveTasksToProject(selectedProject, sortedTasks, projects, newDeletedIds);
    } else {
      const newTasks = tasks.filter(t => t.id !== taskToDelete.id);
      const sortedTasks = sortAndRenumberTasks(newTasks);
      setTasks(sortedTasks);
      saveTasksToProject(selectedProject, sortedTasks);
    }
    setTaskToDelete(null);
    setToastMessage('Tâche supprimée avec succès.');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };


  // Sort tasks BEFORE ANY RENDERING as per requirements
  const sortedAppTasks = sortAndRenumberTasks(tasks);

  // Convert to Gantt format using sorted list
  const ganttTasks: GanttTask[] = sortedAppTasks.map(t => {
    let start = new Date(t.startDate);
    if (isNaN(start.getTime())) start = new Date();
    let end = new Date(t.endDate);
    if (isNaN(end.getTime())) {
      end = new Date(start);
      end.setDate(start.getDate() + (t.duration || 1));
    }
    return {
      id: t.id,
      name: t.displayNumber ? `${t.displayNumber} ${t.name}` : t.name,
      start,
      end,
      dependencies: t.dependencies,
      progress: t.progress,
      type: 'task',
      isDisabled: false,
      styles: {
        progressColor: t.progress >= 100 ? '#22c55e' : '#3b82f6',
        progressSelectedColor: t.progress >= 100 ? '#16a34a' : '#2563eb',
      }
    };
  });

  if (!selectedProject && !projectId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">{t('nav.schedule')}</h1>
          <p className="text-slate-500 dark:text-dark-text-disabled text-sm mt-1">Sélectionnez un projet pour gérer son planning et ses tâches.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(project => (
            <Card key={project.id} className="hover: transition-all border-slate-200 dark:border-dark-border cursor-pointer group" onClick={() => handleSelectProject(project)}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-500 rounded-xl">
                    <CalendarDays className="w-6 h-6" />
                  </div>
                  <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                    project.progress >= 100 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                    project.progress > 0 ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400' :
                    'bg-slate-100 dark:bg-dark-surface text-slate-700 dark:text-dark-text-secondary'
                  }`}>
                    {project.progress >= 100 ? 'Terminé' : project.progress > 0 ? 'En cours' : 'Planifié'}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-dark-text-primary text-lg mb-1">{project.name}</h3>
                <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-4 line-clamp-2">{project.subject || project.description || "Aucune description"}</p>
                <div className="flex items-center gap-2">
                  <UIProgress value={project.progress} className="h-2 flex-1" />
                  <span className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">{project.progress}%</span>
                </div>
              </CardContent>
            </Card>
          ))}
          {projects.length === 0 && (
            <div className="col-span-full py-12 text-center bg-slate-50 dark:bg-dark-bg rounded-xl border-[1.5px] border-slate-200 dark:border-dark-border border-dashed">
              <CalendarDays className="w-12 h-12 text-slate-400 dark:text-dark-text-placeholder mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-dark-text-primary mb-2">Aucun projet trouvé</h3>
              <p className="text-slate-500 dark:text-dark-text-disabled max-w-sm mx-auto">Créez d'abord un projet pour accéder à la planification.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!selectedProject) return null; // loading state if projectId passed but not yet found

  const filteredTasks = sortedAppTasks.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (t.boqId && t.boqId.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Stats
  const completedTasks = sortedAppTasks.filter(t => t.progress >= 100).length;
  const remainingTasks = sortedAppTasks.length - completedTasks;
  const delayedTasks = sortedAppTasks.filter(t => t.status === 'En retard').length;
  const avgProgress = sortedAppTasks.length > 0 ? sortedAppTasks.reduce((sum, t) => sum + t.progress, 0) / sortedAppTasks.length : 0;
  
  const rawStart = selectedProject.rawStartDate ? new Date(selectedProject.rawStartDate) : new Date();
  const rawDuration = parseFloat(selectedProject.duration) || 0;
  const today = new Date();
  const elapsedDays = Math.max(0, Math.floor((today.getTime() - rawStart.getTime()) / (1000 * 3600 * 24)));
  const remainingDays = Math.max(0, rawDuration - elapsedDays);

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* Toast */}
      {showToast && (
        <div className="fixed top-4 right-4 z-50 bg-white dark:bg-dark-surface border border-green-200 dark:border-green-800 shadow-lg rounded-lg p-4 flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-green-500" />
          <p className="text-sm font-medium text-slate-800 dark:text-dark-text-secondary">{toastMessage}</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div className="flex items-center gap-3">
          {!projectId && (
            <button onClick={() => setSelectedProject(null)} className="p-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface rounded-lg text-slate-500 dark:text-dark-text-disabled transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">Planning : {selectedProject.name}</h1>
            <p className="text-slate-500 dark:text-dark-text-disabled text-sm mt-1">N° Marché: {selectedProject.contractNumber || 'N/A'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowPrintModal(true)}
            className="bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border text-slate-700 dark:text-dark-text-secondary hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors "
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Imprimer Planning</span>
          </button>
          <button onClick={() => {
              setEditingTask({
                id: 'manual_' + Date.now(),
                name: '',
                description: '',
                startDate: new Date().toISOString().split('T')[0],
                endDate: new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0],
                duration: 7,
                status: 'Planifié',
                progress: 0,
                remarks: '',
                responsible: '',
                priority: 'Moyenne'
              });
              setShowTaskModal(true);
            }} 
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
            <Plus className="w-4 h-4" />
            Nouvelle Tâche
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 shrink-0">
        <Card className="col-span-2">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled">Progrès Projet</p>
              <CheckCircle2 className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">{parseFloat(selectedProject.progress || 0).toFixed(2)} %</h3>
          </CardContent>
        </Card>
        <Card className="col-span-2">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled">Progrès Planning</p>
              <Calendar className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">{avgProgress.toFixed(2)} %</h3>
          </CardContent>
        </Card>
        <Card className="col-span-2">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled">Tâches (Term/Rest)</p>
              <CheckCircle2 className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">{completedTasks} / {remainingTasks}</h3>
          </CardContent>
        </Card>
        <Card className="col-span-2">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled">Durée (Écoulé/Rest)</p>
              <Clock className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">{elapsedDays}j / {remainingDays}j</h3>
          </CardContent>
        </Card>
      </div>

      <Card className="flex-1 overflow-hidden flex flex-col border-slate-200 dark:border-dark-border ">
        <div className="p-4 border-b border-slate-200 dark:border-dark-border bg-slate-50/50 dark:bg-dark-surface/50 flex flex-col sm:flex-row gap-4 justify-between items-center shrink-0">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-text-placeholder" />
            <input 
              type="text" 
              placeholder="Rechercher une tâche..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 theme-input"
            />
          </div>
          <div className="flex items-center gap-4">
            {showGantt && (
              <select 
                value={viewMode}
                onChange={e => setViewMode(e.target.value as ViewMode)}
                className="bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg text-sm px-3 py-1.5 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={ViewMode.Day}>Jour</option>
                <option value={ViewMode.Week}>Semaine</option>
                <option value={ViewMode.Month}>Mois</option>
              </select>
            )}
            <div className="flex bg-slate-100 dark:bg-dark-surface p-1 rounded-lg">
              <button 
                onClick={() => setShowGantt(false)}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${!showGantt ? 'bg-white dark:bg-dark-surface  text-slate-800 dark:text-dark-text-secondary' : 'text-slate-500 dark:text-dark-text-disabled hover:text-slate-800 dark:text-slate-300 dark:hover:text-dark-text-secondary'}`}>
                <LayoutList className="w-4 h-4 inline-block mr-1"/> Liste
              </button>
              <button 
                onClick={() => setShowGantt(true)}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${showGantt ? 'bg-white dark:bg-dark-surface  text-slate-800 dark:text-dark-text-secondary' : 'text-slate-500 dark:text-dark-text-disabled hover:text-slate-800 dark:text-slate-300 dark:hover:text-dark-text-secondary'}`}>
                <Calendar className="w-4 h-4 inline-block mr-1"/> Gantt
              </button>
            </div>
          </div>
        </div>
        
        <div className="overflow-auto flex-1 bg-white dark:bg-dark-surface">
          {!showGantt ? (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 dark:text-dark-text-disabled bg-slate-50 dark:bg-dark-bg uppercase sticky top-0 z-10 ">
                <tr>
                  <th className="px-4 py-3 font-semibold">Tâche</th>
                  <th className="px-4 py-3 font-semibold">Réf. BOQ</th>
                  <th className="px-4 py-3 font-semibold">Début</th>
                  <th className="px-4 py-3 font-semibold">Fin</th>
                  <th className="px-4 py-3 font-semibold">Durée</th>
                  <th className="px-4 py-3 font-semibold w-32">Avancement</th>
                  <th className="px-4 py-3 font-semibold">Statut</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-dark-border">
                {filteredTasks.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-dark-text-primary">{row.displayNumber ? `${row.displayNumber} ${row.name}` : row.name}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-dark-text-disabled">{row.boqId || '-'}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-dark-text-secondary">{row.startDate}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-dark-text-secondary">{row.endDate}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-dark-text-secondary">{row.duration} j</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <UIProgress value={row.progress} className="h-2 flex-1" indicatorClassName={row.progress >= 100 ? 'bg-green-50 dark:bg-green-900/200' : 'bg-blue-50 dark:bg-blue-900/300'} />
                        <span className="text-xs font-medium w-8 text-right">{row.progress.toFixed(2)} %</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium
                        ${row.status === 'Terminé' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 
                           row.status === 'En cours' ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400' : 
                           row.status === 'En retard' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 
                           'bg-slate-100 dark:bg-dark-surface text-slate-600 dark:text-dark-text-disabled'}`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => { setEditingTask({...row}); setShowTaskModal(true); }} className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-blue-600 dark:text-blue-500 rounded transition-colors" title="Modifier">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteTask(row)} className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-red-600 dark:text-red-500 rounded transition-colors" title="Supprimer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredTasks.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500 dark:text-dark-text-disabled">Aucune tâche trouvée.</td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <div id="gantt-chart-container" className="p-4 min-w-full bg-white dark:bg-dark-surface">
              {ganttTasks.length > 0 ? (
                <Gantt 
                  tasks={ganttTasks} 
                  viewMode={viewMode}
                  locale="fr"
                  listCellWidth="155px"
                  columnWidth={viewMode === ViewMode.Month ? 150 : 60}
                  onDateChange={(task, children) => {
                    // Update task dates
                    const updatedTasks = tasks.map(t => {
                      if (t.id === task.id) {
                        return {
                          ...t,
                          startDate: task.start.toISOString().split('T')[0],
                          endDate: task.end.toISOString().split('T')[0],
                          duration: Math.ceil((task.end.getTime() - task.start.getTime()) / (1000 * 3600 * 24))
                        };
                      }
                      return t;
                    });
                    const sortedTasks = sortAndRenumberTasks(updatedTasks);
                    setTasks(sortedTasks);
                    saveTasksToProject(selectedProject, sortedTasks);
                  }}
                  onProgressChange={(task, children) => {
                    // Only allow manual progress change for non-boq tasks
                    const origTask = tasks.find(t => t.id === task.id);
                    if (origTask && origTask.boqId) {
                      // Do not allow progress change
                      return;
                    }
                    const updatedTasks = tasks.map(t => {
                      if (t.id === task.id) {
                        return {
                          ...t,
                          progress: task.progress,
                          status: task.progress >= 100 ? 'Terminé' : (task.progress > 0 ? 'En cours' : 'Planifié')
                        };
                      }
                      return t;
                    });
                    const sortedTasks = sortAndRenumberTasks(updatedTasks);
                    setTasks(sortedTasks);
                    saveTasksToProject(selectedProject, sortedTasks);
                  }}
                />
              ) : (
                <div className="py-12 text-center text-slate-500 dark:text-dark-text-disabled">Aucune tâche à afficher dans le Gantt.</div>
              )}
            </div>
          )}
        </div>
      </Card>

      {/* Task Edit Modal */}
      
      {showPrintModal && (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-dark-bg/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="theme-dialog w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-dark-border flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-dark-text-secondary">Options d'impression</h2>
              <button onClick={() => setShowPrintModal(false)} className="text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <label className="flex items-center gap-3 p-3 border rounded-lg hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 cursor-pointer transition-colors">
                <input 
                  type="checkbox" 
                  checked={printOptions.taskList} 
                  onChange={(e) => setPrintOptions(prev => ({...prev, taskList: e.target.checked}))}
                  className="w-4 h-4 text-blue-600 dark:text-blue-500 rounded border-slate-300 dark:border-dark-border"
                />
                <span className="font-medium text-slate-700 dark:text-dark-text-secondary">Liste des tâches</span>
              </label>
              
              <label className="flex items-center gap-3 p-3 border rounded-lg hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 cursor-pointer transition-colors">
                <input 
                  type="checkbox" 
                  checked={printOptions.ganttChart} 
                  onChange={(e) => setPrintOptions(prev => ({...prev, ganttChart: e.target.checked}))}
                  className="w-4 h-4 text-blue-600 dark:text-blue-500 rounded border-slate-300 dark:border-dark-border"
                />
                <span className="font-medium text-slate-700 dark:text-dark-text-secondary">Diagramme de Gantt</span>
              </label>

              <div className="bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400 text-sm p-3 rounded-lg flex gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>Si vous choisissez d'imprimer le diagramme de Gantt, assurez-vous qu'il est visible à l'écran (onglet Gantt actif).</p>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 dark:bg-dark-bg border-t border-slate-100 dark:border-dark-border flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowPrintModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-dark-text-secondary hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface rounded-lg transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  generatePlanningPDF(selectedProject, sortedAppTasks, printOptions, 'print');
                  setShowPrintModal(false);
                }}
                disabled={!printOptions.taskList && !printOptions.ganttChart}
                className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Imprimer
              </button>
              <button
                onClick={() => {
                  generatePlanningPDF(selectedProject, sortedAppTasks, printOptions, 'download');
                  setShowPrintModal(false);
                }}
                disabled={!printOptions.taskList && !printOptions.ganttChart}
                className="px-4 py-2 text-sm font-medium bg-slate-800 dark:bg-dark-secondary hover:bg-slate-900 dark:bg-dark-secondary dark:hover:bg-dark-border disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {showTaskModal && editingTask && (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-dark-bg/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="theme-dialog w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-dark-border">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-dark-text-primary">
                {tasks.find(t => t.id === editingTask.id) ? 'Modifier la tâche' : 'Nouvelle tâche manuelle'}
              </h2>
              <button onClick={() => setShowTaskModal(false)} className="text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <form id="task-form" onSubmit={handleSaveTask} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Nom de la tâche</label>
                  <input 
                    type="text" 
                    value={editingTask.name} 
                    onChange={e => setEditingTask({...editingTask, name: e.target.value})}
                    className="w-full px-3 py-2 border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Description</label>
                  <textarea 
                    value={editingTask.description} 
                    onChange={e => setEditingTask({...editingTask, description: e.target.value})}
                    className="w-full px-3 py-2 border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Date de début</label>
                    <input 
                      type="date" 
                      value={editingTask.startDate} 
                      onChange={e => {
                        const start = e.target.value;
                        let end = editingTask.endDate;
                        if (start) {
                          const time = new Date(start).getTime();
                          if (!isNaN(time)) {
                            end = new Date(time + editingTask.duration * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                          }
                        }
                        setEditingTask({...editingTask, startDate: start, endDate: end});
                      }}
                      className="w-full px-3 py-2 border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Durée (jours)</label>
                    <input 
                      type="number" 
                      value={editingTask.duration} 
                      onChange={e => {
                        const dur = parseInt(e.target.value) || 0;
                        let end = editingTask.endDate;
                        if (editingTask.startDate) {
                          const time = new Date(editingTask.startDate).getTime();
                          if (!isNaN(time)) {
                            end = new Date(time + dur * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                          }
                        }
                        setEditingTask({...editingTask, duration: dur, endDate: end});
                      }}
                      className="w-full px-3 py-2 border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                      required min="1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Responsable</label>
                    <input 
                      type="text" 
                      value={editingTask.responsible} 
                      onChange={e => setEditingTask({...editingTask, responsible: e.target.value})}
                      className="w-full px-3 py-2 border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Priorité</label>
                    <select 
                      value={editingTask.priority} 
                      onChange={e => setEditingTask({...editingTask, priority: e.target.value})}
                      className="w-full px-3 py-2 border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-dark-surface"
                    >
                      <option value="Basse">Basse</option>
                      <option value="Moyenne">Moyenne</option>
                      <option value="Haute">Haute</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1 flex justify-between">
                      Statut
                    </label>
                    <select 
                      value={editingTask.status} 
                      onChange={e => setEditingTask({...editingTask, status: e.target.value})}
                      className="w-full px-3 py-2 border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-dark-surface"
                    >
                      <option value="Planifié">Planifié</option>
                      <option value="En cours">En cours</option>
                      <option value="Terminé">Terminé</option>
                      <option value="En retard">En retard</option>
                    </select>
                  </div>
                  {editingTask.boqId && (
                    <div className="col-span-2 grid grid-cols-2 gap-4 p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800/50 rounded-lg mb-2">
                      <div>
                        <label className="block text-xs font-medium text-blue-700 dark:text-blue-400 mb-1">Qté Contrat (BOQ)</label>
                        <div className="text-sm font-semibold text-slate-900 dark:text-dark-text-primary">{editingTask.contractQuantity || 0}</div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-blue-700 dark:text-blue-400 mb-1">Qté Exécutée (BOQ)</label>
                        <div className="text-sm font-semibold text-slate-900 dark:text-dark-text-primary">{editingTask.executedQuantity || 0}</div>
                      </div>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1 flex justify-between">
                      Avancement (%)
                      {editingTask.boqId && <span className="text-xs text-blue-600 dark:text-blue-500">(Auto-calculé via BOQ)</span>}
                    </label>
                    <input 
                      type="number" 
                      value={editingTask.progress} 
                      onChange={e => setEditingTask({...editingTask, progress: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 dark:bg-dark-bg disabled:text-slate-500 dark:text-dark-text-disabled"
                      min="0" max="100"
                      disabled={!!editingTask.boqId}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Remarques</label>
                  <textarea 
                    value={editingTask.remarks} 
                    onChange={e => setEditingTask({...editingTask, remarks: e.target.value})}
                    className="w-full px-3 py-2 border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 h-20 resize-none"
                  />
                </div>
              </form>
            </div>
            
            <div className="p-4 border-t border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-dark-bg flex justify-end gap-3 shrink-0">
              <button 
                type="button" 
                onClick={() => setShowTaskModal(false)}
                className="px-4 py-2 text-slate-700 dark:text-dark-text-secondary bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 rounded-lg text-sm font-medium transition-colors"
              >
                Annuler
              </button>
              <button 
                type="submit" 
                form="task-form"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Delete Confirmation Modal */}
      {taskToDelete && (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-dark-bg/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="theme-dialog w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-dark-border bg-red-50/50">
              <h2 className="text-lg font-semibold text-red-600 dark:text-red-500 flex items-center gap-2">
                <Trash2 className="w-5 h-5" />
                Supprimer la tâche
              </h2>
              <button onClick={() => setTaskToDelete(null)} className="text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              {taskToDelete.boqId ? (
                <div className="space-y-3">
                  <p className="text-slate-700 dark:text-dark-text-secondary"><strong>Êtes-vous sûr de vouloir supprimer cette tâche ?</strong></p>
                  <p className="text-sm text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-900/30 p-3 rounded-lg border border-amber-200 dark:border-amber-800">
                    Cette tâche est liée au Bordereau des Prix (BOQ). Sa suppression la retirera uniquement du Planning. L'article BOQ restera inchangé.
                  </p>
                </div>
              ) : (
                <p className="text-slate-700 dark:text-dark-text-secondary">Voulez-vous vraiment supprimer cette tâche manuelle ? Cette action est irréversible.</p>
              )}
            </div>
            
            <div className="p-4 border-t border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-dark-bg flex justify-end gap-3">
              <button 
                onClick={() => setTaskToDelete(null)} 
                className="px-4 py-2 text-slate-600 dark:text-dark-text-disabled hover:bg-slate-200 dark:bg-dark-border rounded-lg transition-colors font-medium">
                Annuler
              </button>
              <button 
                onClick={confirmDeleteTask} 
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium">
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
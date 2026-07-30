import { triggerNotification } from '../hooks/useNotificationsData';
import { useSearchParams } from 'react-router-dom';
import { useSettings } from '../contexts/SettingsContext';
import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Plus, Search, Calendar, HardHat, FileText, UploadCloud, ArrowLeft, Trash2, Edit, Printer, CheckCircle2, FileImage, File, AlertTriangle, Save, X, Eye, Download } from 'lucide-react';
import { generateDailyReportPDF } from '../utils/printDailyReport';
import { useAutoSave } from '../contexts/AutoSaveContext';

const parseNum = (val: any) => {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  const str = String(val).replace(/\s/g, '').replace(',', '.');
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
};

const syncProjectData = (project: any, newBoqData: any[]) => {
  const totalAmount = newBoqData.reduce((sum: number, item: any) => sum + parseNum(item.amount), 0);
  const executedAmount = newBoqData.reduce((sum: number, item: any) => sum + parseNum(item.execAmt), 0);
  const overallProgress = totalAmount > 0 ? (executedAmount / totalAmount) * 100 : 0;

  let currentTasks = project.planningTasks || [];
  const boqIds = newBoqData.map((b: any) => String(b.id));

  // Sync Planning tasks with new BOQ data
  currentTasks = currentTasks.filter((t: any) => {
    if (t.boqId && !boqIds.includes(String(t.boqId))) {
      return false;
    }
    return true;
  });

  currentTasks.forEach((task: any) => {
    if (task.boqId) {
      const boqRow = newBoqData.find((b: any) => String(b.id) === String(task.boqId));
      if (boqRow) {
        const qty = parseNum(boqRow.qty);
        const execQty = parseNum(boqRow.execQty);
        const progress = qty > 0 ? (execQty / qty) * 100 : 0;
        if (task.progress !== progress || task.contractQuantity !== qty || task.executedQuantity !== execQty) {
          task.progress = progress;
          task.contractQuantity = qty;
          task.executedQuantity = execQty;
          task.status = progress >= 100 ? 'Terminé' : (progress > 0 && task.status !== 'En retard' ? 'En cours' : task.status);
        }
      }
    }
  });

  return {
    ...project,
    progress: parseFloat(overallProgress.toFixed(1)),
    boqFile: project.boqFile ? { ...project.boqFile, parsedData: newBoqData } : null,
    planningTasks: currentTasks,
  };
};

export function DailyProgress() {
  const { t } = useSettings();
  const [searchParams] = useSearchParams();
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | string | null>(searchParams.get('projectId') || null);
  
  // Views: 'history', 'edit', 'view'
  const [currentView, setCurrentView] = useState<'history' | 'edit' | 'view'>('history');
  const [editingReport, setEditingReport] = useState<any | null>(null);
  const [viewingReport, setViewingReport] = useState<any | null>(null);
  const [reportToDelete, setReportToDelete] = useState<any | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const { registerAutoSave, markSaved, markSaving, markError } = useAutoSave();

  useEffect(() => {
    loadProjects();
    window.addEventListener('projectsUpdated', loadProjects);
    return () => window.removeEventListener('projectsUpdated', loadProjects);
  }, []);

  const loadProjects = () => {
    const savedProjects = localStorage.getItem('civiltrack_projects');
    if (savedProjects) {
      setProjects(JSON.parse(savedProjects));
    }
  };

  const getSelectedProject = () => {
    return projects.find((p: any) => String(p.id) === String(selectedProjectId));
  };

  const selectedProject = getSelectedProject();
  
  // Combine all daily reports from all projects for the history view
  const allReports = projects.flatMap(p => 
    (p.dailyReports || []).map((r: any) => ({ ...r, projectName: p.name, projectId: p.id }))
  );

  const filteredReports = allReports.filter(r => {
    const matchesSearch = r.reportNumber?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          r.projectName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          r.weather?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProject = selectedProjectId ? r.projectId === Number(selectedProjectId) || r.projectId === selectedProjectId : true;
    
    let matchesMonth = true;
    let matchesYear = true;
    if (r.date) {
      const d = new Date(r.date);
      if (filterMonth) matchesMonth = (d.getMonth() + 1).toString() === filterMonth;
      if (filterYear) matchesYear = d.getFullYear().toString() === filterYear;
    }

    return matchesSearch && matchesProject && matchesMonth && matchesYear;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());


  const requestedDate = searchParams.get('date');
  
  useEffect(() => {
    if (searchParams.get('new') === 'true' && selectedProjectId) {
       handleNewReport();
    }
  }, [searchParams.get('new')]);

  const handleNewReport = () => {
    if (!selectedProjectId) {
      setToastMessage("Veuillez sélectionner un projet d'abord.");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      return;
    }
    setEditingReport(requestedDate ? { date: requestedDate } : null);
    setCurrentView('edit');
  };

  const handleEditReport = (report: any) => {
    setSelectedProjectId(report.projectId);
    setEditingReport(report);
    setCurrentView('edit');
  };

  const handleViewReport = (report: any) => {
    setSelectedProjectId(report.projectId);
    setViewingReport(report);
    setCurrentView('view');
  };

  const handleDeleteReport = (report: any) => {
    setReportToDelete(report);
  };

  const confirmDelete = () => {
    if (reportToDelete) {
      const proj = projects.find(p => String(p.id) === String(reportToDelete.projectId));
      if (proj) {
        // Rollback quantities in BOQ
        const newBoqData = [...(proj.boqFile?.parsedData || [])];
        reportToDelete.progress.forEach((rp: any) => {
          const boqRow = newBoqData.find((r: any) => String(r.id) === String(rp.boqId));
          if (boqRow && rp.todayQty > 0) {
            boqRow.execQty = Math.max(0, parseNum(boqRow.execQty) - rp.todayQty);
            const price = parseNum(boqRow.price);
            boqRow.execAmt = boqRow.execQty * price;
            
            const qty = parseNum(boqRow.qty);
            boqRow.remQty = Math.max(0, qty - boqRow.execQty);
            boqRow.remAmt = boqRow.remQty * price;
            boqRow.progress = qty > 0 ? (boqRow.execQty / qty) * 100 : 0;
          }
        });

        const newDailyReports = (proj.dailyReports || []).filter((r: any) => r.id !== reportToDelete.id);
        const updatedProjectData = syncProjectData(proj, newBoqData);
        const newProj = { ...updatedProjectData, dailyReports: newDailyReports };
        
        const newProjects = projects.map(p => p.id === newProj.id ? newProj : p);
        setProjects(newProjects);
        try { localStorage.setItem('civiltrack_projects', JSON.stringify(newProjects)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde. Veuillez vérifier la taille des données.'); return; }
        window.dispatchEvent(new Event('projectsUpdated'));
        
        setToastMessage("Daily Report deleted successfully.");
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
      setReportToDelete(null);
    }
  };


  // --- Render History View ---
  if (currentView === 'history') {
    return (
      <div className="space-y-6 pb-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">{t('nav.progress')}</h1>
            <p className="text-slate-500 dark:text-dark-text-disabled text-sm mt-1">Gérez les rapports journaliers et l'avancement.</p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <select 
              className="bg-white dark:bg-dark-input border-[1.5px] border-slate-200 dark:border-dark-border-input text-sm rounded-lg px-3 py-2 flex-1 sm:w-48 outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedProjectId || ''}
              onChange={(e) => setSelectedProjectId(e.target.value)}
            >
              <option value="">Tous les projets</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <button 
              onClick={handleNewReport}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors justify-center whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Nouveau Rapport
            </button>
          </div>
        </div>

        <Card>
          <CardHeader className="bg-slate-50 dark:bg-dark-bg border-b border-slate-100 dark:border-dark-border flex flex-col sm:flex-row justify-between gap-4 p-4">
            <CardTitle className="text-sm font-semibold text-slate-800 dark:text-dark-text-secondary flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-500" />
              Historique des Rapports
            </CardTitle>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-text-placeholder" />
                <input 
                  type="text" 
                  placeholder="Rechercher..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-1.5 theme-input w-full sm:w-48"
                />
              </div>
              <select className="border-[1.5px] border-slate-200 dark:border-dark-border-input rounded-md px-2 py-1.5 text-sm bg-white dark:bg-dark-input" value={filterMonth} onChange={e => setFilterMonth(e.target.value)}>
                <option value="">Mois</option>
                {[...Array(12)].map((_, i) => (
                  <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('fr-FR', { month: 'long' })}</option>
                ))}
              </select>
              <select className="border-[1.5px] border-slate-200 dark:border-dark-border-input rounded-md px-2 py-1.5 text-sm bg-white dark:bg-dark-input" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
                <option value="">Année</option>
                {[2023, 2024, 2025, 2026, 2027].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-dark-bg text-slate-600 dark:text-dark-text-disabled font-medium border-b border-slate-200 dark:border-dark-border">
                  <tr>
                    <th className="px-4 py-3">N° Rapport</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Projet</th>
                    <th className="px-4 py-3">Météo</th>
                    <th className="px-4 py-3">Chef de Chantier</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-dark-border">
                  {filteredReports.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-500 dark:text-dark-text-disabled">
                        Aucun rapport trouvé.
                      </td>
                    </tr>
                  ) : (
                    filteredReports.map((report) => (
                      <tr key={report.id} className="hover:bg-slate-50/50 dark:bg-dark-surface/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-dark-text-primary">{report.reportNumber}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-dark-text-disabled">{new Date(report.date).toLocaleDateString('fr-FR')}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-dark-text-disabled font-medium">{report.projectName}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-dark-text-disabled">{report.weather}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-dark-text-disabled">{report.siteSupervisor}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => handleViewReport(report)} className="p-1 text-slate-400 dark:text-dark-text-placeholder hover:text-blue-600 dark:text-blue-500 rounded" title="Voir">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button onClick={() => {
                              generateDailyReportPDF(report, projects.find(p => String(p.id) === String(report.projectId)), 'print');
                            }} className="p-1 text-slate-400 dark:text-dark-text-placeholder hover:text-indigo-600 dark:text-indigo-400 rounded" title="Imprimer">
                              <Printer className="w-4 h-4" />
                            </button>
                            <button onClick={() => {
                              generateDailyReportPDF(report, projects.find(p => String(p.id) === String(report.projectId)), 'download');
                            }} className="p-1 text-slate-400 dark:text-dark-text-placeholder hover:text-emerald-600 dark:text-emerald-500 rounded" title="Télécharger PDF">
                              <Download className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleEditReport(report)} className="p-1 text-slate-400 dark:text-dark-text-placeholder hover:text-amber-600 dark:text-amber-500 rounded" title="Modifier">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteReport(report)} className="p-1 text-slate-400 dark:text-dark-text-placeholder hover:text-red-600 dark:text-red-500 rounded" title="Supprimer">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        
        {/* Delete Confirmation Modal */}
        {reportToDelete && (
          <div className="fixed inset-0 bg-slate-900/50 dark:bg-dark-bg/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="theme-dialog w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
                    <Trash2 className="w-5 h-5 text-red-600 dark:text-red-500" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">Supprimer le rapport journalier</h3>
                </div>
                <p className="text-slate-600 dark:text-dark-text-disabled mb-6">
                  Êtes-vous sûr de vouloir supprimer ce rapport journalier ? Les documents qui y sont attachés seront également supprimés de la bibliothèque des documents.
                </p>
                <div className="flex items-center justify-end gap-3">
                  <button 
                    onClick={() => setReportToDelete(null)}
                    className="px-4 py-2 text-slate-600 dark:text-dark-text-disabled font-medium hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={confirmDelete}
                    className="px-4 py-2 bg-red-600 text-white dark:text-dark-text-primary font-medium hover:bg-red-700 rounded-lg transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Toast */}
        {showToast && (
          <div className="fixed bottom-4 right-4 bg-slate-900 dark:bg-dark-secondary text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 z-50">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <p className="font-medium">{toastMessage}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <DailyReportForm 
      project={selectedProject} 
      projects={projects}
      setProjects={setProjects}
      existingReport={editingReport} 
      viewingReport={viewingReport}
      onClose={() => {
        setCurrentView('history');
        setEditingReport(null);
        setViewingReport(null);
      }} 
      registerAutoSave={registerAutoSave}
      markSaved={markSaved}
    />
  );
}

// Separate component for the form to manage its own complex state
function DailyReportForm({ project, projects, setProjects, existingReport, viewingReport, onClose, registerAutoSave, markSaved }: any) {
  
  const isReadOnly = !!viewingReport;
  const initialData = existingReport || viewingReport;

  const [isDirty, setIsDirty] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // General Info
  const [reportNumber, setReportNumber] = useState(initialData?.reportNumber || `RJ-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`);
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [weather, setWeather] = useState(initialData?.weather || 'Ensoleillé');
  const [temperature, setTemperature] = useState(initialData?.temperature || '');
  const [siteSupervisor, setSiteSupervisor] = useState(initialData?.siteSupervisor || '');
  const [preparedBy, setPreparedBy] = useState(initialData?.preparedBy || '');

  // Progress (BOQ Items)
  const [progressItems, setProgressItems] = useState<any[]>([]);

  // Tables
  const [labor, setLabor] = useState<any[]>(initialData?.labor || []);
  const [equipment, setEquipment] = useState<any[]>(initialData?.equipment || []);
  const [materials, setMaterials] = useState<any[]>(initialData?.materials || []);

  // Media
  const [photos, setPhotos] = useState<any[]>(initialData?.photos || []);
  const [documents, setDocuments] = useState<any[]>(initialData?.documents || []);

  // Observations
  const [observations, setObservations] = useState(initialData?.observations || '');

  // Signatures
  const [signatures, setSignatures] = useState(initialData?.signatures || {
    siteSupervisor: '',
    contractorRep: '',
    controlOfficeRep: ''
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  // Initialize progress items from BOQ
  useEffect(() => {
    if (project && project.boqFile?.parsedData) {
      const boqItems = project.boqFile?.parsedData.filter((r: any) => !r.isTitle && !r.isSubTitle);
      
      const initializedItems = boqItems.map((boqRow: any) => {
        const existingProgress = initialData?.progress?.find((p: any) => String(p.boqId) === String(boqRow.id));
        const todayQty = existingProgress ? parseNum(existingProgress.todayQty) : 0;
        
        let previousQty = 0;
        
        if (existingProgress && existingProgress.previousQty !== undefined) {
            // If editing an existing report, preserve its historical previous quantity
            previousQty = parseNum(existingProgress.previousQty);
        } else {
            // New report: find the most recent report's total quantity for this item
            const pastReports = (project.dailyReports || [])
                .filter((r: any) => !existingReport || r.id !== existingReport.id)
                .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
            
            const lastReportWithItem = pastReports.find((r: any) => r.progress?.some((p: any) => String(p.boqId) === String(boqRow.id)));
            if (lastReportWithItem) {
                const itemProg = lastReportWithItem.progress.find((p: any) => String(p.boqId) === String(boqRow.id));
                previousQty = itemProg ? parseNum(itemProg.totalQty) : 0;
            } else {
                previousQty = 0;
            }
        }

        const contractQty = parseNum(boqRow.qty);

        return {
          boqId: String(boqRow.id),
          itemNumber: boqRow.id,
          description: boqRow.desc,
          unit: boqRow.unit,
          contractQty: contractQty,
          previousQty: previousQty,
          todayQty: todayQty,
          totalQty: previousQty + todayQty,
          remainingQty: contractQty - (previousQty + todayQty),
          progressPercentage: contractQty > 0 ? ((previousQty + todayQty) / contractQty) * 100 : 0
        };
      });
      
      setProgressItems(initializedItems);
    }
  }, [project, initialData]);

  // Handle Auto-Save
  useEffect(() => {
    if (!isReadOnly && !existingReport) { // Auto-save mainly useful when creating/editing, but let's just use manual save to be safe due to DB transaction nature
       // For a module like Daily Report where a single save commits quantities, auto-save might be tricky if it commits multiple times and messes up quantities.
       // We'll disable automatic auto-save for this form, or only let it mark dirty.
    }
  }, [isDirty]);

  const handleProgressChange = (boqId: string, val: string) => {
    if (isReadOnly) return;
    setIsDirty(true);
    const numVal = val === '' ? 0 : parseNum(val);
    
    setProgressItems(items => items.map(item => {
      if (item.boqId === boqId) {
        const total = item.previousQty + numVal;
        return {
          ...item,
          todayQty: numVal,
          totalQty: total,
          remainingQty: item.contractQty - total,
          progressPercentage: item.contractQty > 0 ? (total / item.contractQty) * 100 : 0
        };
      }
      return item;
    }));
  };

  const handleSave = () => {
    if (isReadOnly) return;
    
    // Check for duplicates if it's a new report
    if (!existingReport) {
      const duplicate = (project.dailyReports || []).find((r: any) => r.date === date);
      if (duplicate) {
        if (!window.confirm(`Un rapport existe déjà pour la date ${new Date(date).toLocaleDateString('fr-FR')}. Voulez-vous continuer et créer un autre ?`)) {
          return;
        }
      }
    }

    const reportData = {
      id: existingReport ? existingReport.id : Date.now().toString(),
      projectId: project.id,
      reportNumber,
      date,
      createdAt: existingReport ? existingReport.createdAt : new Date().toISOString(),
      weather,
      temperature,
      siteSupervisor,
      preparedBy,
      progress: progressItems.filter(p => p.todayQty > 0 || (existingReport && initialData?.progress?.find((ip:any) => ip.boqId === p.boqId))), // Save ones with todayQty or previously had todayQty
      labor,
      equipment,
      materials,
      photos,
      documents,
      observations,
      signatures
    };

    // Update Project BOQ Quantities
    // This requires calculating the difference between the NEW todayQty and the OLD todayQty
    let newBoqData = [...(project.boqFile?.parsedData || [])];
    
    progressItems.forEach(pi => {
      const oldItem = existingReport?.progress?.find((p: any) => p.boqId === pi.boqId);
      const oldQty = oldItem ? oldItem.todayQty : 0;
      const diffQty = pi.todayQty - oldQty;

      if (diffQty !== 0) {
        const boqRow = newBoqData.find(r => String(r.id) === pi.boqId);
        if (boqRow) {
          boqRow.execQty = parseNum(boqRow.execQty) + diffQty;
          const price = parseNum(boqRow.price);
          boqRow.execAmt = boqRow.execQty * price;
          
          const qty = parseNum(boqRow.qty);
          boqRow.remQty = Math.max(0, qty - boqRow.execQty);
          boqRow.remAmt = boqRow.remQty * price;
          boqRow.progress = qty > 0 ? (boqRow.execQty / qty) * 100 : 0;
        }
      }
    });

    // Update Daily Reports List
    let newDailyReports = [...(project.dailyReports || [])];
    if (existingReport && existingReport.id) {
      newDailyReports = newDailyReports.map(r => r.id === reportData.id ? reportData : r);
    } else {
      newDailyReports.push(reportData);
    }

    const updatedProjectData = syncProjectData(project, newBoqData);
    const updatedProject = {
      ...updatedProjectData,
      dailyReports: newDailyReports
    };

    const updatedProjects = projects.map((p: any) => p.id === updatedProject.id ? updatedProject : p);
    
    setProjects(updatedProjects);
    try { localStorage.setItem('civiltrack_projects', JSON.stringify(updatedProjects)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde. Veuillez vérifier la taille des données.'); return; }
    
    // Trigger notification
    const formattedDate = new Date(reportData.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    triggerNotification({
        projectId: project.id,
        projectName: project.name,
        contractNumber: project.contractNumber || '',
        category: 'DailySiteReports',
        priority: 'Information',
        icon: '📝',
        title: 'Rapport journalier ajouté',
        description: `Le rapport journalier du ${formattedDate} a été ajouté avec succès.`,
        details: [],
        date: new Date().toISOString(),
        linkTo: `/app/progress?projectId=${project.id}`
    });

    window.dispatchEvent(new Event('projectsUpdated'));
    
    setIsDirty(false);
    markSaved();
    
    if (documents && documents.length > 0) {
      setToastMessage("Rapport enregistré avec succès. Les documents ont été automatiquement ajoutés à la bibliothèque des documents.");
    } else {
      setToastMessage("Rapport enregistré avec succès et BOQ mis à jour.");
    }
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
      onClose();
    }, 2000);
  };

  // File Handlers
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly || !e.target.files) return;
    setIsDirty(true);
    Array.from(e.target.files as FileList).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPhotos(prev => [...prev, { id: Date.now().toString() + Math.random(), name: file.name, type: file.type, data: ev.target?.result }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly || !e.target.files) return;
    setIsDirty(true);
    Array.from(e.target.files as FileList).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setDocuments(prev => [...prev, { id: Date.now().toString() + Math.random(), name: file.name, type: file.type, data: ev.target?.result }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (id: string) => {
    if (isReadOnly) return;
    setIsDirty(true);
    setPhotos(photos.filter(p => p.id !== id));
  };
  const removeDoc = (id: string) => {
    if (isReadOnly) return;
    setIsDirty(true);
    setDocuments(documents.filter(d => d.id !== id));
  };

  // Add Row Helpers
  const addLabor = () => { if(!isReadOnly) { setIsDirty(true); setLabor([...labor, { id: Date.now().toString(), jobTitle: '', company: '', workers: 1 }]); }};
  const updateLabor = (id: string, field: string, value: any) => {
    if (isReadOnly) return;
    setIsDirty(true);
    setLabor(labor.map(l => l.id === id ? { ...l, [field]: value } : l));
  };
  const removeLabor = (id: string) => { if(!isReadOnly) { setIsDirty(true); setLabor(labor.filter(l => l.id !== id)); }};

  const addEquip = () => { if(!isReadOnly) { setIsDirty(true); setEquipment([...equipment, { id: Date.now().toString(), equipment: '', qty: 1, status: 'En service' }]); }};
  const updateEquip = (id: string, field: string, value: any) => {
    if (isReadOnly) return;
    setIsDirty(true);
    setEquipment(equipment.map(e => e.id === id ? { ...e, [field]: value } : e));
  };
  const removeEquip = (id: string) => { if(!isReadOnly) { setIsDirty(true); setEquipment(equipment.filter(e => e.id !== id)); }};

  const addMat = () => { if(!isReadOnly) { setIsDirty(true); setMaterials([...materials, { id: Date.now().toString(), material: '', qty: 1, unit: 'U' }]); }};
  const updateMat = (id: string, field: string, value: any) => {
    if (isReadOnly) return;
    setIsDirty(true);
    setMaterials(materials.map(m => m.id === id ? { ...m, [field]: value } : m));
  };
  const removeMat = (id: string) => { if(!isReadOnly) { setIsDirty(true); setMaterials(materials.filter(m => m.id !== id)); }};

  const totalWorkers = labor.reduce((sum, l) => sum + (parseNum(l.workers) || 0), 0);
  const itemsWithProgress = progressItems.filter(p => p.todayQty > 0).length;

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      <div className="flex justify-between items-center bg-white dark:bg-dark-card p-4 rounded-xl  border-[1.5px] border-slate-200 dark:border-dark-border sticky top-4 z-40">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface rounded-lg text-slate-500 dark:text-dark-text-disabled transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">
              {isReadOnly ? 'Détails du Rapport' : existingReport ? 'Modifier le Rapport' : 'Nouveau Rapport Journalier'}
            </h1>
            <p className="text-slate-500 dark:text-dark-text-disabled text-sm">{project?.name}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {(isReadOnly || existingReport) && (
             <button onClick={() => generateDailyReportPDF(initialData, project, 'download')} className="bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:bg-dark-border text-slate-700 dark:text-dark-text-secondary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
               <Download className="w-4 h-4" /> PDF
             </button>
          )}
          {!isReadOnly && (
            <button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
              <Save className="w-4 h-4" />
              Enregistrer
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="bg-slate-50 dark:bg-dark-bg border-b border-slate-100 dark:border-dark-border pb-4">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">1. Informations Générales</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">N° de Rapport</label>
                <input type="text" readOnly={isReadOnly} value={reportNumber} onChange={e => { setIsDirty(true); setReportNumber(e.target.value); }} className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm bg-slate-50 dark:bg-dark-bg" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Date du Rapport</label>
                <input type="date" readOnly={isReadOnly} value={date} onChange={e => { setIsDirty(true); setDate(e.target.value); }} className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Météo</label>
                <select disabled={isReadOnly} value={weather} onChange={e => { setIsDirty(true); setWeather(e.target.value); }} className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm">
                  <option value="Ensoleillé">Ensoleillé</option>
                  <option value="Nuageux">Nuageux</option>
                  <option value="Pluvieux">Pluvieux</option>
                  <option value="Venteux">Venteux</option>
                  <option value="Orage">Orage</option>
                  <option value="Neige">Neige</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Température (°C)</label>
                <input type="text" readOnly={isReadOnly} value={temperature} onChange={e => { setIsDirty(true); setTemperature(e.target.value); }} className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm" placeholder="ex: 25" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Chef de Chantier</label>
                <input type="text" readOnly={isReadOnly} value={siteSupervisor} onChange={e => { setIsDirty(true); setSiteSupervisor(e.target.value); }} className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Préparé par</label>
                <input type="text" readOnly={isReadOnly} value={preparedBy} onChange={e => { setIsDirty(true); setPreparedBy(e.target.value); }} className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="bg-slate-50 dark:bg-dark-bg border-b border-slate-100 dark:border-dark-border pb-4">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">Résumé du Jour</CardTitle>
          </CardHeader>
          <CardContent className="p-4 flex flex-col justify-center h-full space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-dark-border">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-500 rounded-lg"><HardHat className="w-5 h-5" /></div>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">Effectif Total</p>
                  <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Ouvriers sur site</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{totalWorkers}</span>
            </div>
            
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-dark-border">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-500 rounded-lg"><CheckCircle2 className="w-5 h-5" /></div>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">Articles Traités</p>
                  <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Tâches avec avancement</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{itemsWithProgress}</span>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-500 rounded-lg"><FileImage className="w-5 h-5" /></div>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">Pièces Jointes</p>
                  <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Photos et documents</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{photos.length + documents.length}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="bg-slate-50 dark:bg-dark-bg border-b border-slate-100 dark:border-dark-border pb-4 flex flex-row justify-between items-center">
          <div>
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">2. Avancement des Travaux (BOQ)</CardTitle>
            <p className="text-xs text-slate-500 dark:text-dark-text-disabled mt-1">Saisissez les quantités exécutées ce jour uniquement. Les totaux se calculent automatiquement.</p>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-dark-bg text-slate-600 dark:text-dark-text-disabled font-medium border-b border-slate-200 dark:border-dark-border">
              <tr>
                <th className="px-4 py-3">N°</th>
                <th className="px-4 py-3 min-w-[200px]">Désignation</th>
                <th className="px-4 py-3">U</th>
                <th className="px-4 py-3 text-right">Qté Marché</th>
                <th className="px-4 py-3 text-right">Qté Précédente</th>
                <th className="px-4 py-3 text-right bg-blue-50/50 w-32">Qté du Jour</th>
                <th className="px-4 py-3 text-right">Qté Totale</th>
                <th className="px-4 py-3 text-right">Reste</th>
                <th className="px-4 py-3 text-right">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-dark-border">
              {progressItems.length === 0 ? (
                <tr><td colSpan={9} className="p-8 text-center text-slate-500 dark:text-dark-text-disabled">Aucun article BOQ trouvé. Veuillez importer un BOQ dans la page Projet.</td></tr>
              ) : progressItems.map((item) => (
                <tr key={item.boqId} className={`hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors ${item.todayQty > 0 ? 'bg-blue-50/30' : ''}`}>
                  <td className="px-4 py-2 font-medium text-slate-900 dark:text-dark-text-primary">{item.itemNumber}</td>
                  <td className="px-4 py-2 text-slate-700 dark:text-dark-text-secondary truncate max-w-[250px]" title={item.description}>{item.description}</td>
                  <td className="px-4 py-2 text-slate-500 dark:text-dark-text-disabled">{item.unit}</td>
                  <td className="px-4 py-2 text-right font-medium">{item.contractQty.toLocaleString('fr-FR')}</td>
                  <td className="px-4 py-2 text-right text-slate-600 dark:text-dark-text-disabled">{item.previousQty.toLocaleString('fr-FR')}</td>
                  <td className="px-4 py-2 text-right bg-blue-50/50">
                    <input 
                      type="number" 
                      readOnly={isReadOnly}
                      className="w-full text-right border border-slate-300 dark:border-dark-border-input rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none text-blue-700 dark:text-blue-400 font-bold bg-white dark:bg-dark-input"
                      value={item.todayQty || ''}
                      onChange={(e) => handleProgressChange(item.boqId, e.target.value)}
                      placeholder="0"
                      min="0"
                      step="any"
                    />
                  </td>
                  <td className="px-4 py-2 text-right font-medium text-emerald-600 dark:text-emerald-500">{item.totalQty.toLocaleString('fr-FR')}</td>
                  <td className="px-4 py-2 text-right text-slate-500 dark:text-dark-text-disabled">{item.remainingQty.toLocaleString('fr-FR')}</td>
                  <td className="px-4 py-2 text-right">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${item.progressPercentage >= 100 ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-slate-100 dark:bg-dark-surface text-slate-700 dark:text-dark-text-secondary'}`}>
                      {item.progressPercentage.toFixed(2)} %
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="bg-slate-50 dark:bg-dark-bg border-b border-slate-100 dark:border-dark-border pb-3 flex flex-row justify-between items-center">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">3. Effectif (Personnel)</CardTitle>
            {!isReadOnly && <button onClick={addLabor} className="text-blue-600 dark:text-blue-500 hover:text-blue-800 dark:text-blue-400 text-xs font-medium flex items-center gap-1"><Plus className="w-3 h-3"/> Ajouter</button>}
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-dark-bg text-slate-600 dark:text-dark-text-disabled border-b border-slate-200 dark:border-dark-border">
                <tr><th className="px-3 py-2 text-left">Poste</th><th className="px-3 py-2 text-left">Entreprise</th><th className="px-3 py-2 w-20 text-center">Nbre</th>{!isReadOnly && <th className="px-3 py-2 w-10"></th>}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-dark-border">
                {labor.map((l) => (
                  <tr key={l.id}>
                    <td className="p-2"><input type="text" readOnly={isReadOnly} value={l.jobTitle} onChange={e => updateLabor(l.id, 'jobTitle', e.target.value)} className="w-full border-none bg-transparent outline-none px-2 py-1" placeholder="ex: Maçons" /></td>
                    <td className="p-2"><input type="text" readOnly={isReadOnly} value={l.company} onChange={e => updateLabor(l.id, 'company', e.target.value)} className="w-full border-none bg-transparent outline-none px-2 py-1" placeholder="Entreprise" /></td>
                    <td className="p-2"><input type="number" readOnly={isReadOnly} value={l.workers} onChange={e => updateLabor(l.id, 'workers', e.target.value)} className="w-full border-slate-200 dark:border-dark-border rounded px-2 py-1 text-center outline-none focus:ring-1 focus:ring-blue-500" min="0" /></td>
                    {!isReadOnly && <td className="p-2 text-center"><button onClick={() => removeLabor(l.id)} className="text-red-400 hover:text-red-600 dark:text-red-500"><Trash2 className="w-4 h-4" /></button></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="bg-slate-50 dark:bg-dark-bg border-b border-slate-100 dark:border-dark-border pb-3 flex flex-row justify-between items-center">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">4. Matériel</CardTitle>
            {!isReadOnly && <button onClick={addEquip} className="text-blue-600 dark:text-blue-500 hover:text-blue-800 dark:text-blue-400 text-xs font-medium flex items-center gap-1"><Plus className="w-3 h-3"/> Ajouter</button>}
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-dark-bg text-slate-600 dark:text-dark-text-disabled border-b border-slate-200 dark:border-dark-border">
                <tr><th className="px-3 py-2 text-left">Engin / Matériel</th><th className="px-3 py-2 w-20 text-center">Qté</th><th className="px-3 py-2 text-left">Statut</th>{!isReadOnly && <th className="px-3 py-2 w-10"></th>}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-dark-border">
                {equipment.map((e) => (
                  <tr key={e.id}>
                    <td className="p-2"><input type="text" readOnly={isReadOnly} value={e.equipment} onChange={ev => updateEquip(e.id, 'equipment', ev.target.value)} className="w-full border-none bg-transparent outline-none px-2 py-1" placeholder="ex: Pelle mécanique" /></td>
                    <td className="p-2"><input type="number" readOnly={isReadOnly} value={e.qty} onChange={ev => updateEquip(e.id, 'qty', ev.target.value)} className="w-full border-slate-200 dark:border-dark-border rounded px-2 py-1 text-center outline-none focus:ring-1 focus:ring-blue-500" min="0" /></td>
                    <td className="p-2">
                      <select disabled={isReadOnly} value={e.status} onChange={ev => updateEquip(e.id, 'status', ev.target.value)} className="w-full border-none bg-transparent outline-none px-2 py-1">
                        <option>En service</option><option>En panne</option><option>En maintenance</option>
                      </select>
                    </td>
                    {!isReadOnly && <td className="p-2 text-center"><button onClick={() => removeEquip(e.id)} className="text-red-400 hover:text-red-600 dark:text-red-500"><Trash2 className="w-4 h-4" /></button></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="bg-slate-50 dark:bg-dark-bg border-b border-slate-100 dark:border-dark-border pb-3 flex flex-row justify-between items-center">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">5. Matériaux et Fournitures</CardTitle>
            {!isReadOnly && <button onClick={addMat} className="text-blue-600 dark:text-blue-500 hover:text-blue-800 dark:text-blue-400 text-xs font-medium flex items-center gap-1"><Plus className="w-3 h-3"/> Ajouter</button>}
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-dark-bg text-slate-600 dark:text-dark-text-disabled border-b border-slate-200 dark:border-dark-border">
                <tr><th className="px-3 py-2 text-left">Matériau</th><th className="px-3 py-2 w-20 text-center">Qté</th><th className="px-3 py-2 w-20 text-center">Unité</th>{!isReadOnly && <th className="px-3 py-2 w-10"></th>}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-dark-border">
                {materials.map((m) => (
                  <tr key={m.id}>
                    <td className="p-2"><input type="text" readOnly={isReadOnly} value={m.material} onChange={e => updateMat(m.id, 'material', e.target.value)} className="w-full border-none bg-transparent outline-none px-2 py-1" placeholder="ex: Ciment" /></td>
                    <td className="p-2"><input type="number" readOnly={isReadOnly} value={m.qty} onChange={e => updateMat(m.id, 'qty', e.target.value)} className="w-full border-slate-200 dark:border-dark-border rounded px-2 py-1 text-center outline-none focus:ring-1 focus:ring-blue-500" min="0" step="any" /></td>
                    <td className="p-2">
                      <select disabled={isReadOnly} value={m.unit} onChange={e => updateMat(m.id, 'unit', e.target.value)} className="w-full border-none bg-transparent outline-none px-2 py-1 text-center">
                        <option value="U">U</option>
                        <option value="kg">kg</option>
                        <option value="m³">m³</option>
                        <option value="m²">m²</option>
                        <option value="ml">ml</option>
                        <option value="Forfait">Forfait</option>
                        <option value="t">t</option>
                      </select>
                    </td>
                    {!isReadOnly && <td className="p-2 text-center"><button onClick={() => removeMat(m.id)} className="text-red-400 hover:text-red-600 dark:text-red-500"><Trash2 className="w-4 h-4" /></button></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="bg-slate-50 dark:bg-dark-bg border-b border-slate-100 dark:border-dark-border pb-3 flex flex-row justify-between items-center">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">6. Pièces Jointes</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div className="flex gap-4">
              <input type="file" ref={fileInputRef} accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" />
              <input type="file" ref={docInputRef} accept=".pdf,.doc,.docx,.xls,.xlsx" multiple onChange={handleDocUpload} className="hidden" />
              
              {!isReadOnly && (
                <>
                  <button onClick={() => fileInputRef.current?.click()} className="flex-1 bg-slate-50 dark:bg-dark-bg border-[1.5px] border-slate-200 dark:border-dark-border border-dashed hover:border-blue-400 hover:bg-blue-50 dark:bg-blue-900/30 text-slate-600 dark:text-dark-text-disabled rounded-lg p-4 flex flex-col items-center justify-center gap-2 transition-colors">
                    <FileImage className="w-6 h-6 text-slate-400 dark:text-dark-text-placeholder" />
                    <span className="text-sm font-medium">Ajouter Photos</span>
                  </button>
                  <button onClick={() => docInputRef.current?.click()} className="flex-1 bg-slate-50 dark:bg-dark-bg border-[1.5px] border-slate-200 dark:border-dark-border border-dashed hover:border-indigo-400 hover:bg-indigo-50 dark:bg-indigo-900/30 text-slate-600 dark:text-dark-text-disabled rounded-lg p-4 flex flex-col items-center justify-center gap-2 transition-colors">
                    <File className="w-6 h-6 text-slate-400 dark:text-dark-text-placeholder" />
                    <span className="text-sm font-medium">Ajouter Documents</span>
                  </button>
                </>
              )}
            </div>
            
            {(photos.length > 0 || documents.length > 0) && (
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase">Fichiers ({photos.length + documents.length})</h4>
                <div className="flex flex-wrap gap-3">
                  {photos.map(p => (
                    <div key={p.id} className="relative group rounded-lg overflow-hidden border-[1.5px] border-slate-200 dark:border-dark-border w-24 h-24">
                      <img src={p.data || undefined} alt={p.name} className="w-full h-full object-cover" />
                      {!isReadOnly && (
                        <button onClick={() => removePhoto(p.id)} className="absolute top-1 right-1 bg-red-50 dark:bg-red-900/300 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                  {documents.map(d => (
                    <div key={d.id} className="relative group flex items-center gap-2 bg-slate-50 dark:bg-dark-bg border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg p-2 pr-8 max-w-[200px]">
                      <FileText className="w-6 h-6 text-blue-500 shrink-0" />
                      <span className="text-xs truncate text-slate-700 dark:text-dark-text-secondary" title={d.name}>{d.name}</span>
                      {!isReadOnly && (
                        <button onClick={() => removeDoc(d.id)} className="absolute top-1/2 -translate-y-1/2 right-2 text-slate-400 dark:text-dark-text-placeholder hover:text-red-500">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="bg-slate-50 dark:bg-dark-bg border-b border-slate-100 dark:border-dark-border pb-4">
          <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">7. Observations & Remarques</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <textarea
            readOnly={isReadOnly}
            value={observations}
            onChange={e => { setIsDirty(true); setObservations(e.target.value); }}
            className="w-full min-h-[120px] p-3 border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-dark-surface resize-y"
            placeholder="Événements marquants, retards, instructions reçues, problèmes rencontrés..."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="bg-slate-50 dark:bg-dark-bg border-b border-slate-100 dark:border-dark-border pb-4">
          <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">8. Signatures</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled text-center">Chef de Chantier</label>
              <input type="text" readOnly={isReadOnly} value={signatures.siteSupervisor} onChange={e => { setIsDirty(true); setSignatures({...signatures, siteSupervisor: e.target.value}); }} className="w-full border-b border-slate-300 dark:border-dark-border bg-transparent text-center px-2 py-1 outline-none focus:border-blue-500 font-medium" placeholder="Nom complet" />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled text-center">Représentant de l'Entreprise</label>
              <input type="text" readOnly={isReadOnly} value={signatures.contractorRep} onChange={e => { setIsDirty(true); setSignatures({...signatures, contractorRep: e.target.value}); }} className="w-full border-b border-slate-300 dark:border-dark-border bg-transparent text-center px-2 py-1 outline-none focus:border-blue-500 font-medium" placeholder="Nom complet" />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled text-center">Bureau de Contrôle / Maître d'Œuvre</label>
              <input type="text" readOnly={isReadOnly} value={signatures.controlOfficeRep} onChange={e => { setIsDirty(true); setSignatures({...signatures, controlOfficeRep: e.target.value}); }} className="w-full border-b border-slate-300 dark:border-dark-border bg-transparent text-center px-2 py-1 outline-none focus:border-blue-500 font-medium" placeholder="Nom complet" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-4 right-4 bg-slate-900 dark:bg-dark-secondary text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 z-50">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <p className="font-medium">{toastMessage}</p>
        </div>
      )}
    </div>
  );
}

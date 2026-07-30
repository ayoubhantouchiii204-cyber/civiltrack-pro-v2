import { useSettings } from '../contexts/SettingsContext';
import React, { useState, useEffect, useRef } from 'react';
import { triggerNotification } from '../hooks/useNotificationsData';
import { useAutoSave } from '../contexts/AutoSaveContext';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { UploadCloud, ArrowLeft, MapPin, Calendar, DollarSign, Building2, User, Phone, Mail, FileText, Download, Eye, Trash2, Upload, Plus, Pencil, CheckCircle2, Image as ImageIcon, Activity, FileSpreadsheet, Map, X, Save, Printer } from 'lucide-react';
import { Boq } from './Boq';
import { MapPickerModal } from '../components/MapPickerModal';
import { Planning } from './Planning';
import { generateProjectPDF } from '../utils/printProject';
import { calculateRemainingDays } from '../utils/dateUtils';

export function ProjectDetails() {
  const { t } = useSettings();
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('general');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showMapModal, setShowMapModal] = useState(false);
  
  // State for Stakeholders modal
  const [showStakeholderModal, setShowStakeholderModal] = useState(false);
  const { markSaved } = useAutoSave();
  const [editingStakeholder, setEditingStakeholder] = useState<any>(null);
  const [stakeholderForm, setStakeholderForm] = useState<any>({ organizationType: '', customOrganizationType: '', companyName: '', contactPerson: '', position: '', email: '', phone: '', address: '', logo: '', notes: '' });
  const [stakeholderToDelete, setStakeholderToDelete] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedProjects = localStorage.getItem('civiltrack_projects');
    if (savedProjects) {
      const parsed = JSON.parse(savedProjects);
      setProjects(parsed);
      const found = parsed.find((p: any) => String(p.id) === String(id));
      if (found) {
        setProject(found);
      } else {
        navigate('/app/projects');
      }
    }
  }, [id, navigate, activeTab]);

  if (!project) return null;

  // Initialize stakeholders and documents if not present
  const stakeholders = (project.stakeholders || []).map((s: any) => ({ ...s, logo: typeof s.logo === "string" ? s.logo : "" }));
  const documents = project.documents || [];

  // Calculate statistics
  let totalContractAmount = 0;
  let totalExecutedAmount = 0;
  let boqItemsCount = 0;

  if (project.boqFile && project.boqFile.parsedData) {
    const data = project.boqFile.parsedData;
    boqItemsCount = data.length;
    
    totalContractAmount = data.reduce((sum: number, item: any) => {
      const val = typeof item.amount === 'number' ? item.amount : parseFloat(String(item.amount).replace(/[^0-9.-]+/g, ''));
      return sum + (isNaN(val) ? 0 : val);
    }, 0);
    
    totalExecutedAmount = data.reduce((sum: number, item: any) => {
      const val = typeof item.execAmt === 'number' ? item.execAmt : parseFloat(String(item.execAmt).replace(/[^0-9.-]+/g, ''));
      return sum + (isNaN(val) ? 0 : val);
    }, 0);
  }

  const financialProgress = totalContractAmount > 0 ? (totalExecutedAmount / totalContractAmount) * 100 : 0;
  // Fallbacks if not computed yet
  const physicalProgress = project.progress || financialProgress;
  const timeProgress = project.timeProgress || 0; // Mock or calculate based on dates
  const dailyReportsCount = project.reports ? project.reports.length : 0;
  const photosCount = project.photos ? project.photos.length : 0;
  const currencyStr = project.currency === 'USD' ? '$' : project.currency === 'EUR' ? '€' : 'MAD';

  const updateProject = (updatedProject: any) => {
    const updatedProjects = projects.map(p => String(p.id) === String(project.id) ? updatedProject : p);
    setProjects(updatedProjects);
    setProject(updatedProject);
    try { localStorage.setItem('civiltrack_projects', JSON.stringify(updatedProjects)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde. Veuillez vérifier la taille des fichiers.'); return; }
    
    // Trigger notification
    triggerNotification({
        projectId: updatedProject.id,
        projectName: updatedProject.name,
        contractNumber: updatedProject.contractNumber || '',
        category: 'Planning',
        priority: 'Information',
        icon: '✏️',
        title: 'Projet modifié',
        description: `Le projet "${updatedProject.name}" a été modifié avec succès.`,
        details: [],
        date: new Date().toISOString(),
        linkTo: `/app/projects/${updatedProject.id}`
    });

    window.dispatchEvent(new Event('projectsUpdated'));
  };

  const handleSaveStakeholder = () => {
    let updatedStakeholders = [...stakeholders];
    if (editingStakeholder) {
      updatedStakeholders = updatedStakeholders.map(s => s.id === editingStakeholder.id ? { ...stakeholderForm, id: s.id } : s);
      setToastMessage("Intervenant modifié avec succès");
    } else {
      updatedStakeholders.push({ ...stakeholderForm, id: Date.now() });
      setToastMessage("Intervenant ajouté avec succès");
    }
    
    updateProject({ ...project, stakeholders: updatedStakeholders });
    setShowStakeholderModal(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleDeleteStakeholder = (id: number) => {
    setStakeholderToDelete(id);
    setDeleteError(null);
  };

  const confirmDeleteStakeholder = () => {
    if (stakeholderToDelete === null) return;
    
    try {
      const stakeholder = stakeholders.find((s: any) => s.id === stakeholderToDelete);
      if (!stakeholder) {
        throw new Error("Stakeholder not found.");
      }

      // Check if it's the last stakeholder
      if (stakeholders.length <= 1) {
        throw new Error("Cannot remove the last stakeholder. A project must have at least one stakeholder.");
      }

      // If it's the only Maître d'Ouvrage, maybe warn? We'll just allow it unless it breaks.
      const updatedStakeholders = stakeholders.filter((s: any) => s.id !== stakeholderToDelete);
      
      const updatedProject = { ...project, stakeholders: updatedStakeholders };
      updateProject(updatedProject);
      
      // Dispatch events to synchronize other modules
      window.dispatchEvent(new Event('projectsUpdated'));
      window.dispatchEvent(new CustomEvent('projectUpdated', { detail: { projectId: project.id } }));
      
      setToastMessage("Intervenant supprimé");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      setStakeholderToDelete(null);
    } catch (error: any) {
      setDeleteError(error.message || "An unexpected error occurred while deleting the stakeholder.");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newDoc = {
        id: Date.now(),
        name: file.name,
        type: file.type || 'Document',
        size: (file.size / 1024).toFixed(2) + ' KB',
        date: new Date().toLocaleDateString()
      };
      updateProject({ ...project, documents: [...documents, newDoc] });
      setToastMessage("Document ajouté avec succès");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDeleteDocument = (id: number) => {
    if (confirm("Supprimer ce document ?")) {
      const updatedDocs = documents.filter((d: any) => d.id !== id);
      updateProject({ ...project, documents: updatedDocs });
      setToastMessage("Document supprimé");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 relative">
      {stakeholderToDelete !== null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-dark-surface rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="p-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mb-2">Remove this stakeholder?</h3>
              <p className="text-slate-500 dark:text-dark-text-disabled text-sm">
                This action cannot be undone.
              </p>
              {deleteError && (
                <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400">
                  {deleteError}
                </div>
              )}
            </div>
            <div className="bg-slate-50 dark:bg-dark-bg p-4 flex justify-end gap-3">
              <button 
                onClick={() => {
                  setStakeholderToDelete(null);
                  setDeleteError(null);
                }}
                className="px-4 py-2 border-[1.5px] border-slate-200 dark:border-dark-border text-slate-600 dark:text-dark-text-secondary rounded-lg font-medium hover:bg-slate-100 dark:hover:bg-dark-surface/50 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDeleteStakeholder}
                className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      <MapPickerModal
        isOpen={showMapModal}
        onClose={() => setShowMapModal(false)}
        initialCoordinates={project?.coordinates || undefined}
        readOnly={true}
      />
      {showToast && (
        <div className="fixed top-4 right-4 z-50 bg-white dark:bg-dark-surface border border-green-200 dark:border-green-800 shadow-lg rounded-lg p-4 flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-green-500" />
          <p className="text-sm font-medium text-slate-800 dark:text-dark-text-secondary">{toastMessage}</p>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate('/app/projects')}
          className="p-2 bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:bg-dark-border text-slate-600 dark:text-dark-text-disabled rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">{project.name}</h1>
            <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-semibold rounded-full border border-blue-100 dark:border-blue-800/50">
              {project.status}
            </span>
          </div>
          <p className="text-slate-500 dark:text-dark-text-disabled">Marché N° : {project.contractNumber || 'Non défini'}</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => generateProjectPDF(project, 'print')}
            className="theme-input flex items-center gap-2 font-medium cursor-pointer"
            title="Imprimer"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Imprimer</span>
          </button>
          <button 
            onClick={() => generateProjectPDF(project, 'download')}
            className="theme-input flex items-center gap-2 font-medium cursor-pointer"
            title="Exporter en PDF"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">PDF</span>
          </button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border p-1 w-full justify-start overflow-x-auto h-auto rounded-lg mb-6 sticky top-0 z-10 flex-nowrap">
          <TabsTrigger value="general" className="data-[state=active]:bg-blue-50 dark:bg-blue-900/30 data-[state=active]:text-blue-700 dark:text-blue-400 data-[state=active]: text-slate-600 dark:text-dark-text-disabled">Informations Générales</TabsTrigger>
          <TabsTrigger value="boq" className="data-[state=active]:bg-blue-50 dark:bg-blue-900/30 data-[state=active]:text-blue-700 dark:text-blue-400 data-[state=active]: text-slate-600 dark:text-dark-text-disabled">Bordereau des Prix</TabsTrigger>
          <TabsTrigger value="planning" className="data-[state=active]:bg-blue-50 dark:bg-blue-900/30 data-[state=active]:text-blue-700 dark:text-blue-400 data-[state=active]: text-slate-600 dark:text-dark-text-disabled">Planning</TabsTrigger>
          <TabsTrigger value="daily" className="data-[state=active]:bg-blue-50 dark:bg-blue-900/30 data-[state=active]:text-blue-700 dark:text-blue-400 data-[state=active]: text-slate-600 dark:text-dark-text-disabled">{t('nav.progress')}</TabsTrigger>
          <TabsTrigger value="documents" className="data-[state=active]:bg-blue-50 dark:bg-blue-900/30 data-[state=active]:text-blue-700 dark:text-blue-400 data-[state=active]: text-slate-600 dark:text-dark-text-disabled">{t('nav.files')}</TabsTrigger>
          <TabsTrigger value="photos" className="data-[state=active]:bg-blue-50 dark:bg-blue-900/30 data-[state=active]:text-blue-700 dark:text-blue-400 data-[state=active]: text-slate-600 dark:text-dark-text-disabled">Photos</TabsTrigger>
          <TabsTrigger value="reports" className="data-[state=active]:bg-blue-50 dark:bg-blue-900/30 data-[state=active]:text-blue-700 dark:text-blue-400 data-[state=active]: text-slate-600 dark:text-dark-text-disabled">Rapports</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-0 space-y-6 outline-none">
          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            <Card className="col-span-2">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled">Montant du Marché</p>
                  <DollarSign className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">{totalContractAmount.toLocaleString('fr-FR', {minimumFractionDigits:2})} {currencyStr}</h3>
              </CardContent>
            </Card>
            <Card className="col-span-2">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled">Montant Exécuté</p>
                  <Activity className="w-4 h-4 text-green-500" />
                </div>
                <h3 className="text-xl font-bold text-green-600 dark:text-green-400">{totalExecutedAmount.toLocaleString('fr-FR', {minimumFractionDigits:2})} {currencyStr}</h3>
              </CardContent>
            </Card>
            <Card className="col-span-1">
              <CardContent className="p-4 flex flex-col justify-center items-center text-center">
                <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Avanc. Physique</p>
                <h3 className="text-lg font-bold text-blue-600 dark:text-blue-500">{physicalProgress.toFixed(2)} %</h3>
              </CardContent>
            </Card>
            <Card className="col-span-1">
              <CardContent className="p-4 flex flex-col justify-center items-center text-center">
                <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Avanc. Financier</p>
                <h3 className="text-lg font-bold text-amber-600 dark:text-amber-500">{financialProgress.toFixed(2)} %</h3>
              </CardContent>
            </Card>
            <Card className="col-span-1">
              <CardContent className="p-4 flex flex-col justify-center items-center text-center">
                <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Articles BPU</p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary">{boqItemsCount}</h3>
              </CardContent>
            </Card>
            <Card className="col-span-1">
              <CardContent className="p-4 flex flex-col justify-center items-center text-center">
                <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Rapports</p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary">{dailyReportsCount}</h3>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-dark-border">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-500" />
                Informations Générales
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Titre du projet</p>
                  <p className="font-medium text-slate-900 dark:text-dark-text-primary">{project.name}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Numéro du marché</p>
                  <p className="font-medium text-slate-900 dark:text-dark-text-primary">{project.contractNumber || 'Non défini'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Objet du marché</p>
                  <p className="font-medium text-slate-900 dark:text-dark-text-primary">{project.subject || 'Non défini'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Client (Maître d'Ouvrage)</p>
                  <p className="font-medium text-slate-900 dark:text-dark-text-primary">{project.client || 'Non défini'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Montant du marché</p>
                  <p className="font-medium text-slate-900 dark:text-dark-text-primary">{project.budget ? new Intl.NumberFormat('fr-FR', { style: 'currency', currency: project.currency || 'MAD' }).format(project.budget) : 'Non défini'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Date de démarrage (OS)</p>
                  <p className="font-medium text-slate-900 dark:text-dark-text-primary">{project.startDate || 'Non défini'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Délai d'exécution</p>
                  <p className="font-medium text-slate-900 dark:text-dark-text-primary">{project.duration ? `${project.duration} jours` : 'Non défini'}</p>
                  {(() => {
                    const { remainingDays: rd, isOverdue, hasStarted, overdueDays, isSuspended, suspensionDays } = calculateRemainingDays(project);
                    if (!hasStarted) {
                      return <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bold mt-1 bg-slate-100 dark:bg-slate-800 inline-block px-1.5 py-0.5 rounded-sm">Projet non démarré</p>;
                    }
                    if (isSuspended) {
                      return <p className="text-[11px] text-orange-600 dark:text-orange-400 font-bold mt-1 bg-orange-50 dark:bg-orange-900/30 inline-block px-1.5 py-0.5 rounded-sm">Projet suspendu ({suspensionDays}j)</p>;
                    }
                    if (isOverdue) {
                      return <p className="text-[11px] text-red-600 dark:text-red-400 font-bold mt-1 bg-red-50 dark:bg-red-900/30 inline-block px-1.5 py-0.5 rounded-sm">Projet en retard (+{overdueDays} jours)</p>;
                    }
                    return (
                      <p className="text-[11px] text-blue-600 dark:text-blue-400 font-bold mt-1 bg-blue-50 dark:bg-blue-900/30 inline-block px-1.5 py-0.5 rounded-sm">{rd} jours restants</p>
                    );
                  })()}
                </div>
                <div>
                  <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Date d'achèvement prévue</p>
                  <p className="font-medium text-slate-900 dark:text-dark-text-primary">{project.endDate || 'Non défini'}</p>
                </div>
                {project.coordinates && (
                  <div>
                    <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Coordonnées Géographiques</p>
                    <p className="font-medium text-slate-900 dark:text-dark-text-primary mb-2">{project.coordinates}</p>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setShowMapModal(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:hover:bg-dark-border text-slate-700 dark:text-slate-300 rounded-md transition-colors"
                      >
                        <span>🗺</span> View on Map
                      </button>
                      <a 
                        href={`https://www.google.com/maps?q=${project.coordinates.replace(' ', '')}`}
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-400 rounded-md transition-colors"
                      >
                        <MapPin className="w-3 h-3" /> Google Maps
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Custom Stakeholders */}
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-dark-border flex flex-row justify-between items-center">
              <CardTitle className="text-lg flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-500" />
                Intervenants (Stakeholders)
              </CardTitle>
              <button 
                onClick={() => {
                  setEditingStakeholder(null);
                  setStakeholderForm({ organizationType: '', customOrganizationType: '', companyName: '', contactPerson: '', position: '', email: '', phone: '', address: '', logo: '', notes: '' });
                  setShowStakeholderModal(true);
                }}
                className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-500 hover:bg-blue-100 dark:bg-blue-900/50 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Ajouter
              </button>
            </CardHeader>
            <CardContent className="p-6">
              {stakeholders.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {stakeholders.map((s: any) => (
                    <div key={s.id} className="border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg p-4 relative group hover:border-blue-200 dark:border-blue-800 transition-colors">
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                        <button onClick={() => {
                          setEditingStakeholder(s);
                          setStakeholderForm(s);
                          setShowStakeholderModal(true);
                        }} className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-blue-600 dark:text-blue-500 bg-white dark:bg-dark-surface rounded-md border-[1.5px] border-slate-200 dark:border-dark-border"><Pencil className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDeleteStakeholder(s.id)} className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-red-600 dark:text-red-500 bg-white dark:bg-dark-surface rounded-md border-[1.5px] border-slate-200 dark:border-dark-border"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-slate-100 dark:bg-dark-surface rounded-lg flex items-center justify-center text-slate-400 dark:text-dark-text-placeholder font-bold text-lg">
                          {(s.logo && typeof s.logo === "string") ? <img src={s.logo} alt="" className="w-full h-full object-cover rounded-lg" /> : (s.companyName ? s.companyName.charAt(0) : '?')}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-dark-text-primary">{s.companyName}</h4>
                          <p className="text-xs text-blue-600 dark:text-blue-500 font-medium">{s.organizationType === "Autre" ? s.customOrganizationType : s.organizationType} - {s.position}</p>
                        </div>
                      </div>
                      <div className="space-y-1.5 mt-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-dark-text-disabled">
                          <User className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
                          <span>{s.contactPerson}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-dark-text-disabled">
                          <Phone className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
                          <span>{s.phone}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-dark-text-disabled">
                          <Mail className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
                          <span className="truncate">{s.email}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500 dark:text-dark-text-disabled">
                  Aucun intervenant n'a été ajouté pour le moment.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="boq" className="mt-0 outline-none h-[800px]">
          <Boq projectId={project.id} />
        </TabsContent>

        <TabsContent value="documents" className="mt-0 outline-none">
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-dark-border flex flex-row justify-between items-center">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-500" />
                Documents du Projet
              </CardTitle>
              <div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  className="hidden" 
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-500 hover:bg-blue-100 dark:bg-blue-900/50 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Ajouter un document
                </button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {documents.length > 0 ? (
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 dark:bg-dark-bg text-slate-500 dark:text-dark-text-disabled border-b border-slate-200 dark:border-dark-border">
                    <tr>
                      <th className="px-6 py-3 font-medium">Nom du fichier</th>
                      <th className="px-6 py-3 font-medium">Type</th>
                      <th className="px-6 py-3 font-medium">Date d'ajout</th>
                      <th className="px-6 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-dark-border">
                    {documents.map((doc: any) => (
                      <tr key={doc.id} className="hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50">
                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-dark-text-primary flex items-center gap-3">
                          <FileText className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" />
                          {doc.name}
                        </td>
                        <td className="px-6 py-4 text-slate-500 dark:text-dark-text-disabled">{doc.type}</td>
                        <td className="px-6 py-4 text-slate-500 dark:text-dark-text-disabled">{doc.date}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-blue-600 dark:text-blue-500 rounded" title="Aperçu"><Eye className="w-4 h-4" /></button>
                            <button className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-blue-600 dark:text-blue-500 rounded" title="Télécharger"><Download className="w-4 h-4" /></button>
                            <button onClick={() => handleDeleteDocument(doc.id)} className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-red-600 dark:text-red-500 rounded" title="Supprimer"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-12 text-slate-500 dark:text-dark-text-disabled flex flex-col items-center">
                  <div className="w-16 h-16 bg-slate-50 dark:bg-dark-bg rounded-full flex items-center justify-center mb-4">
                    <FileText className="w-8 h-8 text-slate-400 dark:text-dark-text-placeholder" />
                  </div>
                  <p>Aucun document pour ce projet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="planning" className="mt-0 outline-none h-[calc(100vh-140px)]"><Planning projectId={project.id} /></TabsContent>

        <TabsContent value="daily" className="mt-0 outline-none">
          <div className="flex items-center justify-center h-64 bg-slate-50 dark:bg-dark-bg rounded-xl border-[1.5px] border-slate-200 dark:border-dark-border border-dashed">
            <div className="text-center">
              <Activity className="w-8 h-8 text-slate-400 dark:text-dark-text-placeholder mx-auto mb-3" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-dark-text-primary mb-1">{t('nav.progress')}</h3>
              <p className="text-slate-500 dark:text-dark-text-disabled">Rapports d'avancement journaliers à venir.</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="photos" className="mt-0 outline-none">
          <div className="flex items-center justify-center h-64 bg-slate-50 dark:bg-dark-bg rounded-xl border-[1.5px] border-slate-200 dark:border-dark-border border-dashed">
            <div className="text-center">
              <ImageIcon className="w-8 h-8 text-slate-400 dark:text-dark-text-placeholder mx-auto mb-3" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-dark-text-primary mb-1">{t('nav.photos')}</h3>
              <p className="text-slate-500 dark:text-dark-text-disabled">Chronologie visuelle du projet à venir.</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="mt-0 outline-none">
          <div className="flex items-center justify-center h-64 bg-slate-50 dark:bg-dark-bg rounded-xl border-[1.5px] border-slate-200 dark:border-dark-border border-dashed">
            <div className="text-center">
              <FileSpreadsheet className="w-8 h-8 text-slate-400 dark:text-dark-text-placeholder mx-auto mb-3" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-dark-text-primary mb-1">Rapports</h3>
              <p className="text-slate-500 dark:text-dark-text-disabled">Génération de rapports personnalisés à venir.</p>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Stakeholder Modal */}
      {showStakeholderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="theme-dialog w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-dark-border">
              <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary">
                {editingStakeholder ? 'Modifier l\'intervenant' : 'Ajouter un intervenant'}
              </h3>
              <button onClick={() => setShowStakeholderModal(false)} className="text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Type d'intervenant <span className="text-red-500">*</span></label>
                <select 
                  value={stakeholderForm.organizationType || ''} 
                  onChange={e => setStakeholderForm({...stakeholderForm, organizationType: e.target.value})}
                  className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-surface dark:text-dark-text-primary"
                >
                  <option value="">Sélectionner...</option>
                  <option value="Maître d'Ouvrage">Maître d'Ouvrage</option>
                  <option value="Entreprise">Entreprise</option>
                  <option value="Bureau d'Études">Bureau d'Études</option>
                  <option value="Bureau de Contrôle">Bureau de Contrôle</option>
                  <option value="Laboratoire">Laboratoire</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>

              {stakeholderForm.organizationType === 'Autre' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Préciser le type d'intervenant <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    value={stakeholderForm.customOrganizationType || ''}
                    onChange={e => setStakeholderForm({...stakeholderForm, customOrganizationType: e.target.value})}
                    className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                    placeholder="Ex: Municipalité"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Nom de l'entreprise *</label>
                <input 
                  type="text" 
                  value={stakeholderForm.companyName || ''}
                  onChange={e => setStakeholderForm({...stakeholderForm, companyName: e.target.value})}
                  className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  placeholder="Ex: BET Structure, Bureau de Contrôle..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Logo</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-dark-surface rounded-lg flex items-center justify-center text-slate-400 dark:text-dark-text-placeholder font-bold text-xl overflow-hidden border-[1.5px] border-slate-200 dark:border-dark-border shrink-0">
                    {(stakeholderForm.logo && typeof stakeholderForm.logo === "string") ? (
                      <img src={stakeholderForm.logo || undefined} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-slate-300 dark:text-dark-text-disabled" />
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <label 
                        className="px-3 py-1.5 bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border text-slate-700 dark:text-dark-text-secondary rounded-lg text-sm font-medium cursor-pointer hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors"
                      >
                        Choisir une image
                        <input 
                          type="file" 
                          accept=".png, .jpg, .jpeg"
                          className="hidden" 
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                setStakeholderForm({...stakeholderForm, logo: reader.result});
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                      {stakeholderForm.logo && (
                        <button 
                          type="button"
                          onClick={() => setStakeholderForm({...stakeholderForm, logo: ''})}
                          className="px-3 py-1.5 bg-white dark:bg-dark-surface border border-red-200 dark:border-red-800 text-red-600 dark:text-red-500 rounded-lg text-sm font-medium hover:bg-red-50 dark:bg-red-900/30 transition-colors"
                        >
                          Supprimer
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-dark-text-disabled">PNG, JPG ou JPEG acceptés</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Personne de contact</label>
                <input 
                  type="text" 
                  value={stakeholderForm.contactPerson || ''}
                  onChange={e => setStakeholderForm({...stakeholderForm, contactPerson: e.target.value})}
                  className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  placeholder="Nom et prénom"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Fonction</label>
                <input 
                  type="text" 
                  value={stakeholderForm.position || ''}
                  onChange={e => setStakeholderForm({...stakeholderForm, position: e.target.value})}
                  className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  placeholder="Ex: Maître d'Ouvrage Délégué"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Téléphone</label>
                  <input 
                    type="text" 
                    value={stakeholderForm.phone || ''}
                    onChange={e => setStakeholderForm({...stakeholderForm, phone: e.target.value})}
                    className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Email</label>
                  <input 
                    type="email" 
                    value={stakeholderForm.email || ''}
                    onChange={e => setStakeholderForm({...stakeholderForm, email: e.target.value})}
                    className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Adresse</label>
                <input 
                  type="text" 
                  value={stakeholderForm.address || ''}
                  onChange={e => setStakeholderForm({...stakeholderForm, address: e.target.value})}
                  className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  placeholder="Adresse complète"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Notes</label>
                <textarea 
                  value={stakeholderForm.notes || ''}
                  onChange={e => setStakeholderForm({...stakeholderForm, notes: e.target.value})}
                  rows={2}
                  className="w-full border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-dark-bg dark:text-dark-text-primary"
                  placeholder="Informations complémentaires..."
                ></textarea>
              </div>

            </div>
            <div className="p-4 bg-slate-50 dark:bg-dark-bg border-t border-slate-100 dark:border-dark-border flex justify-end gap-3">
              <button 
                onClick={() => setShowStakeholderModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-dark-text-disabled hover:bg-slate-200 dark:bg-dark-border rounded-lg transition-colors"
              >
                Annuler
              </button>
              <button 
                onClick={handleSaveStakeholder}
                disabled={!stakeholderForm.organizationType}
                className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

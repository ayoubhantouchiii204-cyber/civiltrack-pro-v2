import { useSettings } from '../contexts/SettingsContext';
import React, { useState, useEffect } from 'react';
import { useAutoSave } from '../contexts/AutoSaveContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { useNavigate, useParams } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { ArrowLeft, Save, Trash2, Plus, UploadCloud, CheckCircle2, Image as ImageIcon, AlertTriangle } from 'lucide-react';

export function NewProject() {
  const { t } = useSettings();
  const navigate = useNavigate();

  
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;

  const [stakeholders, setStakeholders] = useState([
    { id: 1, organizationType: '', customOrganizationType: '', companyName: '', contactPerson: '', position: '', email: '', phone: '', address: '', logo: '', notes: '' }
  ]);
  
  const [formData, setFormData] = useState({
    status: 'Actif',
    contractAmount: '',
    title: '',
    contractNumber: '',
    subject: '',
    client: '',
    company: '',
    controlBureau: '',
    designOffice: '',
    laboratory: '',
    location: '',
    gps: '',
    serviceOrderDate: '',
    budget: '',
    currency: 'MAD',
  });
  const [duration, setDuration] = useState('');
  const [endDate, setEndDate] = useState('');
  const { registerAutoSave, markSaved, markSaving, markError } = useAutoSave();
  const [isDirty, setIsDirty] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [projectImage, setProjectImage] = useState<string | null>(null);
  const [contractFile, setContractFile] = useState<any>(null);
  const [boqFile, setBoqFile] = useState<any>(null);

  useEffect(() => {
    registerAutoSave(isDirty, () => {
      // Auto-save logic
      if (!formData.title) return; // Prevent saving if title is empty
      
      const savedProjects = localStorage.getItem('civiltrack_projects');
      let projects = savedProjects ? JSON.parse(savedProjects) : [];
      let updatedProject;
      if (isEditMode && id) {
        projects = projects.map((p: any) => {
          if (String(p.id) === String(id)) {
            updatedProject = { 
              ...p, 
              name: formData.title,
              contractNumber: formData.contractNumber,
              subject: formData.subject,
              client: formData.client,
              company: formData.company,
              controlBureau: formData.controlBureau,
              designOffice: formData.designOffice,
              status: formData.status, 
              contractAmount: formData.contractAmount ? parseFloat(formData.contractAmount) : 0, 
              rawStartDate: formData.serviceOrderDate, 
              durationDays: duration ? parseInt(duration) : 0, 
              endDate: endDate || 'N/A' 
            };
            return updatedProject;
          }
          return p;
        });
      } else {
        return;
      }
      try { console.log('saving projects to localStorage:', projects);
      // Clean up old duplicated data to save quota
      const cleanedProjects = projects.map((p: any) => {
        const cleaned = { ...p };
        if (cleaned.contractFile && cleaned.contractFile.content) {
          delete cleaned.contractFile.content;
        }
        if (cleaned.boqFile && cleaned.boqFile.content) {
          delete cleaned.boqFile.content;
        }
        return cleaned;
      });
      localStorage.setItem('civiltrack_projects', JSON.stringify(cleanedProjects)); window.dispatchEvent(new Event('projectsUpdated')); setIsDirty(false); } catch (e) { console.error('LocalStorage quota exceeded:', e); alert('Erreur : Espace de stockage insuffisant pour sauvegarder le document (limite de 5 Mo dépassée).'); }
    });
  }, [isDirty, formData, duration, endDate, isEditMode, id]);


  useEffect(() => {
    if (isEditMode) {
      const savedProjects = localStorage.getItem('civiltrack_projects');
      if (savedProjects) {
        const projects = JSON.parse(savedProjects);
        const project = projects.find((p: any) => String(p.id) === String(id));
        if (project) {
          setFormData({
            status: project.status || 'Actif',
            contractAmount: project.contractAmount ? project.contractAmount.toString() : '',
            title: project.name || '',
            contractNumber: project.contractNumber || '',
            subject: project.subject || '',
            client: project.client || '',
            company: project.company || '',
            controlBureau: project.controlBureau || '',
            designOffice: project.designOffice || '',
            laboratory: project.laboratory || '',
            location: project.location || '',
            gps: project.gps || '',
            serviceOrderDate: project.serviceOrderDate || '',
            budget: project.rawBudget || '',
            currency: project.currency || 'MAD',
          });
          
          setDuration(project.duration || '');
          if (project.image && project.image !== 'https://images.unsplash.com/photo-1541888081628-912b7f300c3b?w=800&auto=format&fit=crop&q=60') {
            setProjectImage(project.image);
          }
          if (project.boqFile) { setBoqFile(project.boqFile); }
          if (project.contractFile) { setContractFile(project.contractFile); }
          if (project.stakeholders && project.stakeholders.length > 0) {
            setStakeholders((project.stakeholders || []).map((s: any) => ({ ...s, logo: typeof s.logo === "string" ? s.logo : "" })));
          }
        }
      }
    }
  }, [id, isEditMode]);

  useEffect(() => {
    if (formData.serviceOrderDate && duration) {
      const start = new Date(formData.serviceOrderDate);
      const days = parseInt(duration, 10);
      if (!isNaN(days)) {
        start.setDate(start.getDate() + days);
        // Format to YYYY-MM-DD for input type="date"
        setEndDate(start.toISOString().split('T')[0]);
      }
    } else {
      setEndDate('');
    }
  }, [formData.serviceOrderDate, duration]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setIsDirty(true);
  };

  const addStakeholder = () => {
    setStakeholders([...stakeholders, { id: Date.now(), organizationType: '', customOrganizationType: '', companyName: '', contactPerson: '', position: '', email: '', phone: '', address: '', logo: '', notes: '' }]);
    setIsDirty(true);
  };

  const [stakeholderToDelete, setStakeholderToDelete] = useState<number | null>(null);

  const removeStakeholder = (id: number) => {
    setStakeholderToDelete(id);
  };

  const [deleteError, setDeleteError] = useState<string | null>(null);

  const confirmDeleteStakeholder = () => {
    if (stakeholderToDelete === null) return;
    
    try {
      if (stakeholders.length <= 1) {
        throw new Error("Cannot remove the last stakeholder. A project must have at least one stakeholder.");
      }

      const newStakeholders = stakeholders.filter(s => s.id !== stakeholderToDelete);
      setStakeholders(newStakeholders);
      setIsDirty(true);
      setStakeholderToDelete(null);
      setDeleteError(null);

      if (isEditMode) {
        const savedProjects = localStorage.getItem('civiltrack_projects');
        if (savedProjects) {
          let projects = JSON.parse(savedProjects);
          projects = projects.map((p: any) => {
            if (String(p.id) === String(id)) {
              return { ...p, stakeholders: newStakeholders };
            }
            return p;
          });
          try { try { localStorage.setItem('civiltrack_projects', JSON.stringify(projects)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde du projet. Veuillez vérifier la taille des fichiers attachés.'); return; } } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde du projet. Veuillez vérifier la taille des fichiers ou logos attachés.'); return; }
          window.dispatchEvent(new Event('projectsUpdated'));
          window.dispatchEvent(new CustomEvent('projectUpdated', { detail: { projectId: id } }));
        }
      }
    } catch (error: any) {
      setDeleteError(error.message || "An unexpected error occurred.");
    }
  };

  const updateStakeholder = (id: number, field: string, value: string) => {
    setStakeholders(stakeholders.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProjectImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleContractUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        setContractFile({ name: file.name, content: evt.target?.result as string, size: file.size, date: new Date().toISOString() });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBoqUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const parsedData = XLSX.utils.sheet_to_json(ws);
          
          let importedData = [];
          if (parsedData.length > 0) {
            importedData = parsedData.map((row: any, index: number) => ({
              id: row['N° Article'] || row['id'] || `Imp-${index + 1}`,
              desc: row['Désignation'] || row['desc'] || 'Article Inconnu',
              unit: row['Unité'] || row['unit'] || '-',
              qty: row['Qté Marché'] || row['qty'] || '-',
              price: row['Prix Unitaire ($)'] || row['Prix Unitaire'] || row['price'] || '-',
              amount: row['Montant ($)'] || row['Montant'] || row['amount'] || '-',
              execQty: row['Qté Exécutée'] || row['execQty'] || '-',
              execAmt: row['Montant Exécuté ($)'] || row['Montant Exécuté'] || row['execAmt'] || '-',
              progress: row['Avancement %'] || row['progress'] || 0,
            }));
          }

          const dataUrlReader = new FileReader();
          dataUrlReader.onload = (dEvt) => {
              setBoqFile({ name: file.name, content: dEvt.target?.result as string, size: file.size, date: new Date().toISOString(), parsedData: importedData.length > 0 ? importedData : undefined });
          };
          dataUrlReader.readAsDataURL(file);
        } catch (error) {
          console.error("Error parsing Excel file", error);
          const dataUrlReader = new FileReader();
          dataUrlReader.onload = (dEvt) => {
              setBoqFile({ name: file.name, content: dEvt.target?.result as string, size: file.size, date: new Date().toISOString() });
          };
          dataUrlReader.readAsDataURL(file);
        }
      };
      reader.readAsBinaryString(file);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("handleSubmit called with formData:", formData, "id:", id, "isEditMode:", isEditMode);
    try {
      // Formatting the end date for display
      let formattedStartDate = 'N/A';
      if (formData.serviceOrderDate) {
        const date = new Date(formData.serviceOrderDate);
        if (!isNaN(date.getTime())) {
          const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
          formattedStartDate = `${months[date.getMonth()]} ${date.getFullYear()}`;
        }
      }

      let formattedEndDate = 'N/A';
      if (endDate) {
        const date = new Date(endDate);
        if (!isNaN(date.getTime())) {
          const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
          formattedEndDate = `${months[date.getMonth()]} ${date.getFullYear()}`;
        }
      }

      const budgetValue = parseFloat(formData.budget);
      let formattedBudget = 'N/A';
      if (!isNaN(budgetValue)) {
        if (budgetValue >= 1000000) {
          formattedBudget = `${(budgetValue / 1000000).toLocaleString('fr-FR', {maximumFractionDigits: 1})} M ${formData.currency === 'USD' ? '$' : formData.currency === 'EUR' ? '€' : 'DH'}`;
        } else {
          formattedBudget = `${budgetValue.toLocaleString('fr-FR')} ${formData.currency === 'USD' ? '$' : formData.currency === 'EUR' ? '€' : 'DH'}`;
        }
      }

      const savedProjects = localStorage.getItem('civiltrack_projects');
      let projects = savedProjects ? JSON.parse(savedProjects) : [];
      if (!Array.isArray(projects)) {
        projects = [];
      }

      let finalProjectData: any = {};
      const currentId = isEditMode && id ? id : Date.now();

      if (isEditMode) {
        const existingProject = projects.find((p: any) => String(p.id) === String(currentId));
        if (existingProject) {
          finalProjectData = { ...existingProject };
        }
      } else {
        finalProjectData.status = 'Planification';
        finalProjectData.progress = 0;
        finalProjectData.documents = [];
      }

      // Update fields with non-undefined values
      if (!isEditMode) {
        finalProjectData.id = currentId;
      }
      if (formData.title !== undefined) finalProjectData.name = formData.title;
      if (formData.client !== undefined) finalProjectData.client = formData.client;
      finalProjectData.budget = formattedBudget;
      if (formData.budget !== undefined) finalProjectData.rawBudget = formData.budget;
      if (formData.currency !== undefined) finalProjectData.currency = formData.currency;
      if (formData.location !== undefined) finalProjectData.location = formData.location;
      finalProjectData.startDate = formattedStartDate;
      finalProjectData.endDate = formattedEndDate;
      if (formData.serviceOrderDate !== undefined) finalProjectData.rawStartDate = formData.serviceOrderDate;
      if (duration !== undefined) finalProjectData.duration = duration;
      if (projectImage !== undefined) finalProjectData.image = projectImage || 'https://images.unsplash.com/photo-1541888081628-912b7f300c3b?w=800&auto=format&fit=crop&q=60';
      let oldContractName = isEditMode ? projects.find((p: any) => String(p.id) === String(currentId))?.contractFile?.name : null;
      let oldBoqName = isEditMode ? projects.find((p: any) => String(p.id) === String(currentId))?.boqFile?.name : null;

      if (boqFile !== undefined) finalProjectData.boqFile = boqFile ? { name: boqFile.name, size: boqFile.size, date: boqFile.date, parsedData: boqFile.parsedData, columns: boqFile.columns } : null;
      if (contractFile !== undefined) finalProjectData.contractFile = contractFile ? { name: contractFile.name, size: contractFile.size, date: contractFile.date } : null;
      if (formData.contractNumber !== undefined) finalProjectData.contractNumber = formData.contractNumber;
      if (formData.subject !== undefined) finalProjectData.subject = formData.subject;
      if (formData.company !== undefined) finalProjectData.company = formData.company;
      if (formData.controlBureau !== undefined) finalProjectData.controlBureau = formData.controlBureau;
      if (formData.designOffice !== undefined) finalProjectData.designOffice = formData.designOffice;
      if (formData.laboratory !== undefined) finalProjectData.laboratory = formData.laboratory;
      if (formData.gps !== undefined) finalProjectData.gps = formData.gps;
      if (formData.serviceOrderDate !== undefined) finalProjectData.serviceOrderDate = formData.serviceOrderDate;
      if (stakeholders !== undefined) finalProjectData.stakeholders = stakeholders;
      if (formData.status !== undefined) finalProjectData.status = formData.status;
      finalProjectData.contractAmount = formData.contractAmount ? parseFloat(formData.contractAmount) : (finalProjectData.contractAmount || 0);
      finalProjectData.durationDays = duration ? parseInt(duration) : (finalProjectData.durationDays || 0);

      // Handle documents for edit mode
      let newDocs = Array.isArray(finalProjectData.documents) ? [...finalProjectData.documents] : [];
      
      if (contractFile && contractFile.name) {
         const isNewContract = !oldContractName || contractFile.name !== oldContractName;
         if (isNewContract) {
             const existingContractIdx = newDocs.findIndex(d => d && d.documentType === 'contract');
             if (existingContractIdx !== -1) {
                const existingContract = { ...newDocs[existingContractIdx] };
                const history = Array.isArray(existingContract.history) ? [...existingContract.history] : [];
                history.push({
                   version: existingContract.version || 1,
                   uploadDate: existingContract.date,
                   uploadedBy: 'Système',
                   size: existingContract.size,
                   // removed dataUrl from history to save space
                });
                newDocs[existingContractIdx] = {
                  ...existingContract,
                  history,
                  name: contractFile.name,
                  date: contractFile.date || new Date().toISOString(),
                  size: contractFile.size || 0,
                  data: contractFile.content,
                  version: (existingContract.version || 1) + 1
                };
             } else {
                newDocs.push({
                  id: `contract-${Date.now()}`,
                  name: contractFile.name,
                  type: 'pdf',
                  date: contractFile.date || new Date().toISOString(),
                  size: contractFile.size || 0,
                  data: contractFile.content,
                  documentType: 'contract',
                  version: 1,
                  history: []
                });
             }
         }
      }
      
      if (boqFile && boqFile.name) {
         const isNewBoq = !oldBoqName || boqFile.name !== oldBoqName;
         if (isNewBoq) {
             const existingBoqIdx = newDocs.findIndex(d => d && d.documentType === 'boq');
             if (existingBoqIdx !== -1) {
                const existingBoq = { ...newDocs[existingBoqIdx] };
                const history = Array.isArray(existingBoq.history) ? [...existingBoq.history] : [];
                history.push({
                   version: existingBoq.version || 1,
                   uploadDate: existingBoq.date,
                   uploadedBy: 'Système',
                   size: existingBoq.size,
                   // removed dataUrl from history to save space
                });
                newDocs[existingBoqIdx] = {
                  ...existingBoq,
                  history,
                  name: boqFile.name,
                  date: boqFile.date || new Date().toISOString(),
                  size: boqFile.size || 0,
                  data: boqFile.content,
                  version: (existingBoq.version || 1) + 1
                };
             } else {
                newDocs.push({
                  id: `boq-${Date.now()}`,
                  name: boqFile.name,
                  type: 'excel',
                  date: boqFile.date || new Date().toISOString(),
                  size: boqFile.size || 0,                  
                  data: boqFile.content,
                  documentType: 'boq',
                  version: 1,
                  history: []
                });
             }
         }
      }

      finalProjectData.documents = newDocs;

      if (isEditMode) {
        projects = projects.map((p: any) => String(p.id) === String(finalProjectData.id) ? finalProjectData : p);
      } else {
        projects = [finalProjectData, ...projects];
      }

      localStorage.setItem('civiltrack_projects', JSON.stringify(projects));
      
      try {
        window.dispatchEvent(new Event('projectsUpdated'));
        window.dispatchEvent(new CustomEvent('projectUpdated', { detail: { projectId: finalProjectData.id } }));
      } catch (evtErr) {
        console.warn("Event dispatch failed", evtErr);
      }
      
      setShowToast(true);
      
      setIsDirty(false); // Reset dirty state since we saved
      
      if (!isEditMode) {
        setTimeout(() => {
          navigate('/app/projects');
        }, 1500);
      } else {
        setTimeout(() => {
          setShowToast(false);
        }, 3000);
      }
    } catch (e) {
      console.error('Error saving project:', e);
      if (e instanceof DOMException && e.name === 'QuotaExceededError') {
         alert('Erreur : Espace de stockage insuffisant pour sauvegarder le projet avec ses documents (limite de 5 Mo dépassée). Veuillez réduire la taille de vos fichiers.');
      } else {
         alert('Une erreur inattendue est survenue lors de la sauvegarde : ' + (e instanceof Error ? e.message : 'Erreur inconnue'));
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 relative">
      {stakeholderToDelete !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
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
                type="button"
                onClick={() => {
                  setStakeholderToDelete(null);
                  setDeleteError(null);
                }}
                className="px-4 py-2 border-[1.5px] border-slate-200 dark:border-dark-border text-slate-600 dark:text-dark-text-secondary rounded-lg font-medium hover:bg-slate-100 dark:hover:bg-dark-surface/50 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={confirmDeleteStakeholder}
                className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      {showToast && (
        <div className="fixed top-4 right-4 z-50 bg-white dark:bg-dark-surface border border-green-200 dark:border-green-800 shadow-lg rounded-lg p-4 flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-green-500" />
          <p className="text-sm font-medium text-slate-800 dark:text-dark-text-secondary">{isEditMode ? 'Projet mis à jour avec succès.' : 'Projet créé avec succès.'}</p>
        </div>
      )}

      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate('/app/projects')}
          className="p-2 text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">{isEditMode ? 'Modifier le projet' : 'Ajouter un projet'}</h1>
          <p className="text-slate-500 dark:text-dark-text-disabled text-sm mt-1">{isEditMode ? 'Modifiez les informations du projet existant.' : 'Créez un nouveau projet et configurez ses informations de base.'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Informations Générales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="w-full md:w-1/3 flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-200 dark:border-dark-border rounded-xl bg-slate-50 dark:bg-dark-bg hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface transition-colors relative cursor-pointer group">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                />
                {projectImage ? (
                  <img src={projectImage || undefined} alt="Project preview" className="w-full h-full object-cover rounded-lg absolute inset-0 z-0" />
                ) : (
                  <>
                    <div className="p-3 bg-white dark:bg-dark-card rounded-full  mb-3">
                      <ImageIcon className="w-6 h-6 text-blue-600 dark:text-blue-500" />
                    </div>
                    <p className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Image du projet</p>
                    <p className="text-xs text-slate-500 dark:text-dark-text-disabled mt-1 text-center">Cliquez pour télécharger ou glissez-déposez</p>
                  </>
                )}
                {projectImage && (
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity z-0 rounded-xl flex items-center justify-center">
                    <p className="text-white text-sm font-medium">Changer l'image</p>
                  </div>
                )}
              </div>
              <div className="w-full md:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Titre du projet <span className="text-red-500">*</span></label>
                  <input name="title" value={formData.title} onChange={handleChange} required type="text" className="w-full theme-input" placeholder="Ex: Construction du Pont Nord" />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Numéro du marché <span className="text-red-500">*</span></label>
                  <input name="contractNumber" value={formData.contractNumber} onChange={handleChange} required type="text" className="w-full theme-input" placeholder="Ex: M/2025/45" />
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Objet du marché</label>
                <input name="subject" value={formData.subject} onChange={handleChange} type="text" className="w-full theme-input" placeholder="Description courte de l'objet" />
              </div>
              
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Client (Maître d'Ouvrage) <span className="text-red-500">*</span></label>
                <input name="client" value={formData.client} onChange={handleChange} required type="text" className="w-full theme-input" placeholder="Client" />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Montant du marché <span className="text-red-500">*</span></label>
                <input name="budget" value={formData.budget} onChange={handleChange} required type="number" step="0.01" min="0" className="w-full theme-input" placeholder="Ex: 1500000" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Devise <span className="text-red-500">*</span></label>
                <select name="currency" value={formData.currency} onChange={handleChange} required className="w-full theme-input">
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="MAD">MAD (DH)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Date de l'ordre de service (OS) <span className="text-red-500">*</span></label>
                <input name="serviceOrderDate" required value={formData.serviceOrderDate} onChange={handleChange} type="date" className="w-full theme-input" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Délai d'exécution (jours) <span className="text-red-500">*</span></label>
                <input 
                  name="duration"
                  required 
                  type="number" 
                  min="1" 
                  value={duration}
                  onChange={(e) => { setDuration(e.target.value); setIsDirty(true); }}
                  className="w-full px-3 py-2 theme-input" 
                  placeholder="Ex: 365" 
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Date de fin prévue</label>
                <input 
                  type="date" 
                  value={endDate}
                  disabled 
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-dark-input border-[1.5px] border-slate-200 dark:border-dark-border-input rounded-lg text-sm text-slate-500 dark:text-dark-text-disabled outline-none cursor-not-allowed" 
                />
                <p className="text-[10px] text-slate-400 dark:text-dark-text-placeholder">Calculée automatiquement</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('nav.files')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
              <div className="border-2 border-dashed border-slate-200 dark:border-dark-border rounded-xl p-6 flex flex-col items-center justify-center text-center hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors relative group cursor-pointer">
                {contractFile ? (
                  <div className="w-full flex flex-col items-center">
                    <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mb-3">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary truncate w-full px-2" title={contractFile.name}>{contractFile.name}</p>
                    <button 
                      type="button" 
                      onClick={(e) => { e.preventDefault(); setContractFile(null); }} 
                      className="text-xs text-red-500 mt-2 flex items-center gap-1 hover:text-red-600 dark:text-red-500 relative z-20"
                    >
                      <Trash2 className="w-3 h-3" />
                      Supprimer
                    </button>
                  </div>
                ) : (
                  <>
                    <input 
                      type="file" 
                      accept=".pdf" 
                      onChange={handleContractUpload} 
                      onClick={(e) => { (e.target as HTMLInputElement).value = ''; }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                    />
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-500 rounded-full flex items-center justify-center mb-3">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Contrat PDF</p>
                    <p className="text-xs text-slate-400 dark:text-dark-text-placeholder mt-1">Glissez-déposez ou cliquez pour importer le contrat.</p>
                  </>
                )}
              </div>
              
              <div className="border-2 border-dashed border-slate-200 dark:border-dark-border rounded-xl p-6 flex flex-col items-center justify-center text-center hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors relative group">
                {boqFile ? (
                  <div className="w-full flex flex-col items-center">
                    <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mb-3">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary truncate w-full px-2" title={boqFile.name}>{boqFile.name}</p>
                    <button 
                      type="button" 
                      onClick={(e) => { e.preventDefault(); setBoqFile(null); }} 
                      className="text-xs text-red-500 mt-2 flex items-center gap-1 hover:text-red-600 dark:text-red-500 relative z-20"
                    >
                      <Trash2 className="w-3 h-3" />
                      Supprimer
                    </button>
                  </div>
                ) : (
                  <>
                    <input 
                      type="file" 
                      accept=".xlsx, .xls, .csv" 
                      onChange={handleBoqUpload} 
                      onClick={(e) => { (e.target as HTMLInputElement).value = ''; }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                    />
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-500 rounded-full flex items-center justify-center mb-3">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary">Bordereau des Prix</p>
                    <p className="text-xs text-slate-400 dark:text-dark-text-placeholder mt-1">Glissez-déposez ou cliquez pour importer le Bordereau des Prix.</p>
                    <p className="text-[10px] text-slate-400 dark:text-dark-text-placeholder mt-2">Importez votre fichier Excel ou CSV contenant le Bordereau des Prix du projet.</p>
                  </>
                )}
              </div>

              
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Intervenants</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {stakeholders.map((s, index) => (
              <div key={s.id} className="p-4 border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg relative bg-slate-50/50 dark:bg-dark-surface/50">
                <div className="absolute -top-3 left-3 bg-white dark:bg-dark-surface px-2 text-xs font-semibold text-slate-500 dark:text-dark-text-disabled">
                  Intervenant {index + 1}
                </div>
                {stakeholders.length > 1 && (
                  <button type="button" onClick={() => removeStakeholder(s.id)} className="absolute top-4 right-4 text-slate-400 dark:text-dark-text-placeholder hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Type d'organisation <span className="text-red-500">*</span></label>
                    <select value={s.organizationType || ''} onChange={(e) => updateStakeholder(s.id, 'organizationType', e.target.value)} className="w-full px-3 py-1.5 theme-input">
                      <option value="">Sélectionner...</option>
                      <option value="Maître d'Ouvrage">Maître d'Ouvrage</option>
                      <option value="Entreprise">Entreprise</option>
                      <option value="Bureau d'Études">Bureau d'Études</option>
                      <option value="Bureau de Contrôle">Bureau de Contrôle</option>
                      <option value="Laboratoire">Laboratoire</option>
                      <option value="Autre">Autre</option>
                    </select>
                  </div>
                  
                  {s.organizationType === 'Autre' && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Préciser le type d'organisation <span className="text-red-500">*</span></label>
                      <input type="text" value={s.customOrganizationType || ''} onChange={(e) => updateStakeholder(s.id, 'customOrganizationType', e.target.value)} required className="w-full px-3 py-1.5 theme-input" placeholder="Ex: Municipalité" />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Nom de l'entreprise</label>
                    <input type="text" value={s.companyName || ''} onChange={(e) => updateStakeholder(s.id, 'companyName', e.target.value)} className="w-full px-3 py-1.5 theme-input" placeholder="Entreprise / Organisme" />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Logo</label>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="w-12 h-12 bg-slate-100 dark:bg-dark-surface rounded-md flex items-center justify-center text-slate-400 dark:text-dark-text-placeholder font-bold border-[1.5px] border-slate-200 dark:border-dark-border overflow-hidden shrink-0">
                        {(s.logo && typeof s.logo === "string") ? <img src={s.logo} alt="Logo" className="w-full h-full object-cover" /> : <ImageIcon className="w-5 h-5 text-slate-300 dark:text-dark-text-disabled" />}
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <label className="px-3 py-1.5 bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border text-slate-700 dark:text-dark-text-secondary rounded-md text-xs font-medium cursor-pointer hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors">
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
                                    updateStakeholder(s.id, 'logo', reader.result as string);
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }} 
                            />
                          </label>
                          {s.logo && (
                            <button type="button" onClick={() => updateStakeholder(s.id, 'logo', '')} className="px-3 py-1.5 bg-white dark:bg-dark-surface border border-red-200 dark:border-red-800 text-red-600 dark:text-red-500 rounded-md text-xs font-medium hover:bg-red-50 dark:bg-red-900/30 transition-colors">
                              Supprimer
                            </button>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 dark:text-dark-text-placeholder">PNG, JPG ou JPEG acceptés</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Personne à contacter</label>
                    <input type="text" value={s.contactPerson || ''} onChange={(e) => updateStakeholder(s.id, 'contactPerson', e.target.value)} className="w-full px-3 py-1.5 theme-input" placeholder="Nom complet" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Fonction / Poste</label>
                    <input type="text" value={s.position || ''} onChange={(e) => updateStakeholder(s.id, 'position', e.target.value)} className="w-full px-3 py-1.5 theme-input" placeholder="Ex: Directeur de projet" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Email</label>
                    <input type="email" value={s.email || ''} onChange={(e) => updateStakeholder(s.id, 'email', e.target.value)} className="w-full px-3 py-1.5 theme-input" placeholder="email@exemple.com" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Téléphone</label>
                    <input type="tel" value={s.phone || ''} onChange={(e) => updateStakeholder(s.id, 'phone', e.target.value)} className="w-full px-3 py-1.5 theme-input" placeholder="+33 6 12 34 56 78" />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Adresse</label>
                    <input type="text" value={s.address || ''} onChange={(e) => updateStakeholder(s.id, 'address', e.target.value)} className="w-full px-3 py-1.5 theme-input" placeholder="Adresse complète" />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-medium text-slate-700 dark:text-dark-text-secondary">Notes additionnelles</label>
                    <textarea value={s.notes || ''} onChange={(e) => updateStakeholder(s.id, 'notes', e.target.value)} rows={2} className="w-full px-3 py-1.5 theme-input" placeholder="Informations complémentaires..."></textarea>
                  </div>


                </div>
              </div>
            ))}
            <div className="pt-2">
              <div className="flex justify-end mt-4">
              <button 
                type="button" 
                onClick={addStakeholder} 
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-sm flex items-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" /> Ajouter
              </button>
            </div>
            </div>
          </CardContent>
        </Card>

        {saveError && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 font-medium">
            <AlertTriangle className="w-5 h-5 inline mr-2" />
            {saveError}
          </div>
        )}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-dark-border">
          <button 
            type="button"
            onClick={() => navigate('/app/projects')}
            className="px-6 py-2 border-[1.5px] border-slate-200 dark:border-dark-border text-slate-600 dark:text-dark-text-disabled font-medium rounded-lg hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors"
          >
            Annuler
          </button>
          <button 
            type="submit"
            disabled={showToast}
            className="px-6 py-2 bg-blue-600 text-white dark:text-dark-text-primary font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isEditMode ? 'Enregistrer les modifications' : 'Enregistrer le projet'}
          </button>
        </div>
      </form>
    </div>
  );
}

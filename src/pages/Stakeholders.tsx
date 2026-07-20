import React, { useState, useEffect, useMemo } from 'react';
import { exportToWord } from '../utils/exportWord';
import { BRANDING } from '../config/branding';
import { 
  Users, Search, Filter, Printer, Download, 
  Phone, Mail, Globe, MapPin, Building2, 
  User, Eye, Copy, X, Briefcase
} from 'lucide-react';

export function Stakeholders() {
  const [projectsData, setProjectsData] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [selectedStakeholder, setSelectedStakeholder] = useState<any | null>(null);

  const fetchStakeholders = () => {
    try {
      const raw = localStorage.getItem('civiltrack_projects');
      if (raw) {
        const projects = JSON.parse(raw);
        if (Array.isArray(projects)) {
          setProjectsData(projects);
          if (projects.length > 0) {
            setSelectedProjectId(prev => {
              if (prev && projects.some((p: any) => String(p.id) === prev)) {
                return prev;
              }
              return String(projects[0].id);
            });
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchStakeholders();
    const handleUpdate = () => fetchStakeholders();
    window.addEventListener('projectsUpdated', handleUpdate);
    return () => window.removeEventListener('projectsUpdated', handleUpdate);
  }, []);

  const currentProject = useMemo(() => {
    return projectsData.find(p => String(p.id) === selectedProjectId) || null;
  }, [projectsData, selectedProjectId]);

  const { owner, otherStakeholders } = useMemo(() => {
    if (!currentProject) return { owner: null, otherStakeholders: [] };

    const stakeholders = Array.isArray(currentProject.stakeholders) ? currentProject.stakeholders : [];
    
    let projectOwner = stakeholders.find((s: any) => s?.organizationType === "Maître d'Ouvrage");
    
    if (!projectOwner) {
      projectOwner = {
        id: `owner-${currentProject.id}`,
        companyName: currentProject.client || 'Maître d\'Ouvrage Non Défini',
        organizationType: "Maître d'Ouvrage",
        dateCreated: currentProject.dateCreated
      };
    } else if (!projectOwner.companyName && currentProject.client) {
      projectOwner = { ...projectOwner, companyName: currentProject.client };
    }

    const typeOrder: Record<string, number> = {
      "Entreprise": 1,
      "Bureau d'Études": 2,
      "Bureau de Contrôle": 3,
      "Laboratoire": 4,
      "Topographe": 5,
      "Autre": 6
    };

    const others = stakeholders.filter((s: any) => s?.organizationType !== "Maître d'Ouvrage")
      .sort((a: any, b: any) => {
        const orderA = typeOrder[a.organizationType] || 99;
        const orderB = typeOrder[b.organizationType] || 99;
        if (orderA !== orderB) return orderA - orderB;
        return (a.companyName || '').localeCompare(b.companyName || '');
      });

    return { owner: projectOwner, otherStakeholders: others };
  }, [currentProject]);

  const filteredStakeholders = useMemo(() => {
    const all = owner ? [owner, ...otherStakeholders] : otherStakeholders;
    let result = all;

    if (selectedType !== 'all') {
      if (selectedType === 'Autre') {
        result = result.filter(s => s?.organizationType === 'Autre');
      } else {
        result = result.filter(s => s?.organizationType === selectedType);
      }
    }

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(s => 
        (s.companyName || '').toLowerCase().includes(lower) ||
        (s.contactPerson || '').toLowerCase().includes(lower) ||
        (s.phone || '').toLowerCase().includes(lower) ||
        (s.email || '').toLowerCase().includes(lower)
      );
    }

    return result;
  }, [owner, otherStakeholders, selectedType, searchTerm]);

  const handleExportWordSingle = async (s: any, fromModal = false) => {
    if (!fromModal) setSelectedStakeholder(s);
    setTimeout(async () => {
      await exportToWord("single-stakeholder-print", `Intervenant_${(s.companyName||'').replace(/\s+/g, '_')}.doc`);
      if (!fromModal) setSelectedStakeholder(null);
    }, 100);
  };

  const handlePrintSingle = (s: any) => {
    setSelectedStakeholder(s);
    setTimeout(() => {
      document.body.classList.add('print-isolated');
      const el = document.getElementById('single-stakeholder-print');
      if (el) el.classList.add('isolated-target');
      
      window.print();

      const cleanup = () => {
        document.body.classList.remove('print-isolated');
        if (el) el.classList.remove('isolated-target');
        window.removeEventListener('afterprint', cleanup);
      };
      window.addEventListener('afterprint', cleanup);
    }, 100);
  };

  const getBadgeColor = (type: string) => {
    if (type === "Maître d'Ouvrage") return 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800';
    if (type === "Entreprise") return 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800';
    if (type === "Bureau d'Études") return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
    if (type === "Bureau de Contrôle") return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800';
    if (type === "Laboratoire") return 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 border-cyan-200 dark:border-cyan-800';
    if (type === "Topographe") return 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800';
    return 'bg-slate-100 dark:bg-dark-surface text-slate-700 dark:text-dark-text-secondary border-slate-200 dark:border-dark-border';
  };

  const renderStakeholderCard = (s: any, isOwner = false) => (
    <div key={s.id} className={`bg-white dark:bg-dark-surface rounded-xl border ${isOwner ? 'border-purple-200 dark:border-purple-800 shadow-purple-100/50' : 'border-slate-200 dark:border-dark-border'} overflow-hidden   flex flex-col`}>
      <div className={`p-5 border-b ${isOwner ? 'bg-purple-50/30 border-purple-100 dark:border-purple-800/50' : 'border-slate-100 dark:border-dark-border'} flex items-start gap-4`}>
        <div className="w-14 h-14 bg-white dark:bg-dark-card rounded-xl border-[1.5px] border-slate-100 dark:border-dark-border flex items-center justify-center shrink-0 overflow-hidden ">
          {(s.logo && typeof s.logo === "string") ? (
            <img src={(typeof s.logo === "string") ? s.logo : undefined} alt={s.companyName} className="w-full h-full object-cover" />
          ) : (
            <Building2 className="w-6 h-6 text-slate-300 dark:text-dark-text-disabled" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-slate-900 dark:text-dark-text-primary text-lg truncate" title={s.companyName}>{s.companyName}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${getBadgeColor(s.organizationType)}`}>
              {s.organizationType === 'Autre' ? (s.customOrganizationType || 'Autre') : s.organizationType}
            </span>
          </div>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-4">
        <div className="space-y-2.5">
          {s.contactPerson && (
            <div className="flex items-start gap-3 text-sm">
              <User className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-slate-900 dark:text-dark-text-primary">{s.contactPerson}</p>
                {s.position && <p className="text-xs text-slate-500 dark:text-dark-text-disabled">{s.position}</p>}
              </div>
            </div>
          )}
          {s.phone && (
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder shrink-0" />
              <a href={`tel:${s.phone}`} className="text-blue-600 dark:text-blue-500 hover:underline">{s.phone}</a>
            </div>
          )}
          {s.email && (
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder shrink-0" />
              <a href={`mailto:${s.email}`} className="text-blue-600 dark:text-blue-500 hover:underline truncate">{s.email}</a>
            </div>
          )}
          {(s.city || s.address) && (
            <div className="flex items-start gap-3 text-sm">
              <MapPin className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder shrink-0 mt-0.5" />
              <span className="text-slate-600 dark:text-dark-text-disabled">
                {[s.address, s.city].filter(Boolean).join(', ')}
              </span>
            </div>
          )}
          {s.website && (
            <div className="flex items-center gap-3 text-sm">
              <Globe className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder shrink-0" />
              <a href={typeof s.website === 'string' && s.website.startsWith('http') ? s.website : `https://${s.website}`} target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-500 hover:underline truncate">
                {s.website}
              </a>
            </div>
          )}
        </div>
      </div>

      <div className="p-3 bg-slate-50 dark:bg-dark-bg border-t border-slate-100 dark:border-dark-border flex items-center justify-between">
        <div className="flex items-center gap-1 ml-auto">
          <button 
            onClick={() => {
              const info = `${s.companyName}\n${s.contactPerson || ''}\n${s.phone || ''}\n${s.email || ''}`;
              navigator.clipboard.writeText(info.trim());
            }}
            className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-blue-600 dark:text-blue-500 hover:bg-white dark:bg-dark-surface rounded transition-colors"
            title="Copier les contacts"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleExportWordSingle(s)}
            className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-blue-600 dark:text-blue-500 hover:bg-white dark:bg-dark-surface rounded transition-colors"
            title="Télécharger Fiche (Word)"
          >
            <Download className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handlePrintSingle(s)}
            className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-blue-600 dark:text-blue-500 hover:bg-white dark:bg-dark-surface rounded transition-colors"
            title="Imprimer Fiche (PDF)"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setSelectedStakeholder(s)}
            className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-blue-600 dark:text-blue-500 hover:bg-white dark:bg-dark-surface rounded transition-colors"
            title="Voir Détails"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-slate-900 dark:text-dark-text-primary" />
            Intervenants du Projet
          </h1>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg p-1 ">
            <Briefcase className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder ml-2" />
            <select 
              value={selectedProjectId} 
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 text-slate-700 dark:text-dark-text-secondary py-1.5 cursor-pointer outline-none w-64"
            >
              {projectsData.length === 0 && <option value="">Aucun projet</option>}
              {projectsData.map(p => (
                <option key={p.id} value={String(p.id)}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="bg-white dark:bg-dark-card p-4 rounded-xl border-[1.5px] border-slate-200 dark:border-dark-border  flex flex-col md:flex-row gap-4 justify-between items-center print:hidden">
         <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-text-placeholder" />
            <input 
              type="text" 
              placeholder="Rechercher (entreprise, contact, email...)" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 w-full bg-slate-50 dark:bg-dark-bg border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
         </div>
         <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <Filter className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder shrink-0" />
            <select 
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-slate-50 dark:bg-dark-bg border-[1.5px] border-slate-200 dark:border-dark-border text-sm font-medium rounded-lg px-3 py-2 text-slate-700 dark:text-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[150px]"
            >
              <option value="all">Tous les Types</option>
              <option value="Maître d'Ouvrage">Maître d'Ouvrage</option>
              <option value="Entreprise">Entreprise</option>
              <option value="Bureau d'Études">Bureau d'Études</option>
              <option value="Bureau de Contrôle">Bureau de Contrôle</option>
              <option value="Laboratoire">Laboratoire</option>
              <option value="Topographe">Topographe</option>
              <option value="Autre">Autre</option>
            </select>
         </div>
      </div>

      {/* Main List */}
      <div id="stakeholders-list">
        {filteredStakeholders.length === 0 ? (
          <div className="theme-card p-12 text-center flex flex-col items-center justify-center">
             <div className="w-16 h-16 bg-slate-50 dark:bg-dark-bg rounded-full flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-slate-400 dark:text-dark-text-placeholder" />
             </div>
             <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mb-2">Aucun intervenant trouvé</h3>
             <p className="text-slate-500 dark:text-dark-text-disabled max-w-md mx-auto text-sm">
               Aucun intervenant ne correspond à vos critères de recherche.
             </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredStakeholders.map(s => renderStakeholderCard(s, s.organizationType === "Maître d'Ouvrage"))}
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedStakeholder && (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-dark-bg/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:hidden">
          <div className="theme-dialog w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-dark-border bg-slate-50/50 dark:bg-dark-surface/50">
              <h2 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600 dark:text-blue-500" />
                Fiche Intervenant
              </h2>
              <button 
                onClick={() => setSelectedStakeholder(null)}
                className="p-2 text-slate-400 dark:text-dark-text-placeholder hover:bg-slate-200 dark:bg-dark-border hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <div className="w-24 h-24 bg-slate-50 dark:bg-dark-bg rounded-2xl border-[1.5px] border-slate-100 dark:border-dark-border flex items-center justify-center shrink-0 overflow-hidden ">
                  {selectedStakeholder.logo ? (
                    <img src={(typeof selectedStakeholder.logo === "string") ? selectedStakeholder.logo : undefined} alt={selectedStakeholder.companyName} className="w-full h-full object-cover" />
                  ) : (
                    <Building2 className="w-10 h-10 text-slate-300 dark:text-dark-text-disabled" />
                  )}
                </div>
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{selectedStakeholder.companyName}</h1>
                  <div className="mt-2 inline-flex items-center px-2.5 py-1 rounded-md text-sm font-medium border bg-slate-50 dark:bg-dark-bg border-slate-200 dark:border-dark-border text-slate-700 dark:text-dark-text-secondary">
                    {selectedStakeholder.organizationType === 'Autre' ? (selectedStakeholder.customOrganizationType || 'Autre') : selectedStakeholder.organizationType}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                <div className="space-y-4">
                  <h3 className="font-semibold text-slate-900 dark:text-dark-text-primary flex items-center gap-2 border-b border-slate-100 dark:border-dark-border pb-2">
                    <User className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" /> Contact
                  </h3>
                  <div className="space-y-3">
                    {selectedStakeholder.contactPerson && (
                      <div>
                        <span className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-0.5">Nom et Prénom</span>
                        <span className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">{selectedStakeholder.contactPerson}</span>
                        {selectedStakeholder.position && <span className="text-sm text-slate-500 dark:text-dark-text-disabled ml-2">({selectedStakeholder.position})</span>}
                      </div>
                    )}
                    {selectedStakeholder.phone && (
                      <div>
                        <span className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-0.5">Téléphone</span>
                        <div className="flex items-center gap-2">
                          <a href={`tel:${selectedStakeholder.phone}`} className="text-sm text-blue-600 dark:text-blue-500 hover:underline">{selectedStakeholder.phone}</a>
                          <button onClick={() => {
                            navigator.clipboard.writeText(selectedStakeholder.phone!);
                          }} className="p-1 text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary"><Copy className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    )}
                    {selectedStakeholder.email && (
                      <div>
                        <span className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-0.5">Email</span>
                        <div className="flex items-center gap-2">
                          <a href={`mailto:${selectedStakeholder.email}`} className="text-sm text-blue-600 dark:text-blue-500 hover:underline break-all">{selectedStakeholder.email}</a>
                          <button onClick={() => {
                            navigator.clipboard.writeText(selectedStakeholder.email!);
                          }} className="p-1 text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary"><Copy className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    )}
                    {(!selectedStakeholder.contactPerson && !selectedStakeholder.phone && !selectedStakeholder.email) && (
                      <span className="text-sm text-slate-500 dark:text-dark-text-disabled italic">Aucun contact enregistré</span>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-slate-900 dark:text-dark-text-primary flex items-center gap-2 border-b border-slate-100 dark:border-dark-border pb-2">
                    <MapPin className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder" /> Coordonnées
                  </h3>
                  <div className="space-y-3">
                    {selectedStakeholder.address && (
                      <div>
                        <span className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-0.5">Adresse</span>
                        <span className="text-sm text-slate-900 dark:text-dark-text-primary">{selectedStakeholder.address}</span>
                      </div>
                    )}
                    {selectedStakeholder.city && (
                      <div>
                        <span className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-0.5">Ville</span>
                        <span className="text-sm text-slate-900 dark:text-dark-text-primary">{selectedStakeholder.city}</span>
                      </div>
                    )}
                    {selectedStakeholder.website && (
                      <div>
                        <span className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-0.5">Site Web</span>
                        <a href={typeof selectedStakeholder.website === 'string' && selectedStakeholder.website.startsWith('http') ? selectedStakeholder.website : `https://${selectedStakeholder.website}`} target="_blank" rel="noreferrer" className="text-sm text-blue-600 dark:text-blue-500 hover:underline break-all">
                          {selectedStakeholder.website}
                        </a>
                      </div>
                    )}
                    {!selectedStakeholder.address && !selectedStakeholder.city && !selectedStakeholder.website && (
                      <span className="text-sm text-slate-500 dark:text-dark-text-disabled italic">Aucune coordonnée supplémentaire</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-4 border-t border-slate-100 dark:border-dark-border bg-slate-50 dark:bg-dark-bg flex justify-between items-center">
              <div className="flex gap-2 ml-auto">
                <button 
                  onClick={() => handleExportWordSingle(selectedStakeholder, true)}
                  className="px-4 py-2 bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border text-slate-700 dark:text-dark-text-secondary rounded-lg text-sm font-medium hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> Télécharger (Word)
                </button>
                <button 
                  onClick={() => handlePrintSingle(selectedStakeholder)}
                  className="px-4 py-2 bg-slate-900 dark:bg-dark-secondary text-white dark:text-dark-text-primary rounded-lg text-sm font-medium hover:bg-slate-800 dark:hover:bg-dark-border dark:bg-dark-secondary flex items-center gap-2"
                >
                  <Printer className="w-4 h-4" /> Imprimer Fiche (PDF)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden print container for single stakeholder */}
      {selectedStakeholder && (
        <div id="single-stakeholder-print" className="hidden print:block max-w-4xl mx-auto p-8 bg-white dark:bg-dark-surface">
          <div className="border-b-2 border-slate-800 dark:border-dark-border pb-6 mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-slate-900 dark:bg-dark-secondary rounded-lg flex items-center justify-center text-white font-bold text-2xl">
                CT
              </div>
              <div>
                <span className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary block leading-none">{BRANDING.appName}</span>
                <span className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled uppercase tracking-widest mt-1 block">Fiche Intervenant</span>
              </div>
            </div>
            <div className="text-right text-sm text-slate-500 dark:text-dark-text-disabled">
              <p>Projet: {currentProject?.name}</p>
              <p>Édité le {new Date().toLocaleDateString('fr-FR')}</p>
            </div>
          </div>

          <div className="flex items-start gap-8 mb-12">
             {selectedStakeholder.logo && (
               <div className="w-32 h-32 border-2 border-slate-100 dark:border-dark-border rounded-xl overflow-hidden shrink-0">
                 <img src={(typeof selectedStakeholder.logo === "string") ? selectedStakeholder.logo : undefined} alt={selectedStakeholder.companyName} className="w-full h-full object-contain p-2" />
               </div>
             )}
             <div className="flex-1">
               <h1 className="text-4xl font-black text-slate-900 dark:text-dark-text-primary mb-2">{selectedStakeholder.companyName}</h1>
               <span className="inline-block px-3 py-1 bg-slate-100 dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border text-slate-800 dark:text-dark-text-secondary font-bold rounded-lg uppercase tracking-wider text-sm mb-6">
                 {selectedStakeholder.organizationType === 'Autre' ? selectedStakeholder.customOrganizationType : selectedStakeholder.organizationType}
               </span>

               <div className="grid grid-cols-2 gap-8">
                 <div>
                   <h3 className="font-bold text-slate-900 dark:text-dark-text-primary uppercase tracking-widest border-b border-slate-200 dark:border-dark-border pb-2 mb-3 text-sm">Contact</h3>
                   <div className="space-y-3">
                     <p><span className="text-slate-500 dark:text-dark-text-disabled inline-block w-24">Nom:</span> <span className="font-medium text-slate-900 dark:text-dark-text-primary">{selectedStakeholder.contactPerson || 'N/A'}</span></p>
                     <p><span className="text-slate-500 dark:text-dark-text-disabled inline-block w-24">Fonction:</span> <span className="font-medium text-slate-900 dark:text-dark-text-primary">{selectedStakeholder.position || 'N/A'}</span></p>
                     <p><span className="text-slate-500 dark:text-dark-text-disabled inline-block w-24">Tél:</span> <span className="font-medium text-slate-900 dark:text-dark-text-primary">{selectedStakeholder.phone || 'N/A'}</span></p>
                     <p><span className="text-slate-500 dark:text-dark-text-disabled inline-block w-24">Email:</span> <span className="font-medium text-slate-900 dark:text-dark-text-primary">{selectedStakeholder.email || 'N/A'}</span></p>
                   </div>
                 </div>
                 <div>
                   <h3 className="font-bold text-slate-900 dark:text-dark-text-primary uppercase tracking-widest border-b border-slate-200 dark:border-dark-border pb-2 mb-3 text-sm">Coordonnées</h3>
                   <div className="space-y-3">
                     <p><span className="text-slate-500 dark:text-dark-text-disabled inline-block w-24">Adresse:</span> <span className="font-medium text-slate-900 dark:text-dark-text-primary">{selectedStakeholder.address || 'N/A'}</span></p>
                     <p><span className="text-slate-500 dark:text-dark-text-disabled inline-block w-24">Ville:</span> <span className="font-medium text-slate-900 dark:text-dark-text-primary">{selectedStakeholder.city || 'N/A'}</span></p>
                     <p><span className="text-slate-500 dark:text-dark-text-disabled inline-block w-24">Site Web:</span> <span className="font-medium text-slate-900 dark:text-dark-text-primary">{selectedStakeholder.website || 'N/A'}</span></p>
                   </div>
                 </div>
               </div>
             </div>
          </div>
        </div>
      )}

      <div className="hidden print:block mt-8 text-sm text-slate-500 dark:text-dark-text-disabled text-center border-t border-slate-200 dark:border-dark-border pt-4 print-page-break">
         Généré par {BRANDING.appName}
      </div>

    </div>
  );
}

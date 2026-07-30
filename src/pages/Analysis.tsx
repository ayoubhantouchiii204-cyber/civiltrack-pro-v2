import { useSettings } from '../contexts/SettingsContext';
import React, { useState, useRef, useEffect } from 'react';
import { useAnalyticsData, PeriodType } from '../hooks/useAnalyticsData';
import { KPIDashboard, HealthScore } from '../components/analytics/AnalyticsKPIs';
import { ProgressChart } from '../components/analytics/AnalyticsCharts';
import { PlanningTable, BOQTable, ObservationsList } from '../components/analytics/AnalyticsTables';
import { PhotoGallery } from '../components/analytics/AnalyticsPhotos';
import { AnalyticsModal } from '../components/analytics/AnalyticsModal';
import { handleIsolatedPrint } from '../utils/printUtils';
import { Filter, Printer, Download, FileText, ChevronDown } from 'lucide-react';
import { BRANDING } from '../config/branding';

export function Analysis() {
  const { t } = useSettings();
  const [selectedProject, setSelectedProject] = useState<number | 'all'>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('month');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [focusSection, setFocusSection] = useState<string | null>(null);

  useEffect(() => {
    const focus = new URLSearchParams(window.location.search).get('focus');
    if (focus) {
      setFocusSection(focus);
      setTimeout(() => {
        const kpiEl = document.getElementById(`kpi-${focus}Progress`);
        const chartEl = document.getElementById('section-progress');
        
        if (kpiEl) {
          kpiEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          kpiEl.classList.add('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900', 'transition-all', 'duration-1000');
          setTimeout(() => {
            kpiEl.classList.remove('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900');
          }, 3000);
          setActiveKpi(`${focus}Progress`);
        }
        
        if (chartEl) {
          chartEl.classList.add('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900', 'rounded-xl', 'transition-all', 'duration-1000');
          setTimeout(() => {
            chartEl.classList.remove('ring-4', 'ring-blue-500', 'ring-offset-2', 'ring-offset-white', 'dark:ring-offset-slate-900');
          }, 3000);
        }
      }, 500);
    }
  }, []);
  const [activeKpi, setActiveKpi] = useState<string | null>(null);
  
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem('civiltrack_projects');
    if (raw) {
      setProjects(JSON.parse(raw));
      const targetId = new URLSearchParams(window.location.search).get('projectId');
      if (targetId) setSelectedProject(Number(targetId));
    }
  }, []);

  const { data, isLoading } = useAnalyticsData(selectedProject, selectedPeriod);

  const handlePrint = (e?: any) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    
    // Some browsers need a slight delay to ensure UI isn't blocked by the click event
    
    try {
      window.print();
    } catch (err) {
      console.error("Print failed", err);
    }
  
  };

  const handleExportWord = async () => {
    const { exportToWord } = await import("../utils/exportWord");
    await exportToWord("report-content", `Analytics_Report_${new Date().toISOString().slice(0, 10)}.doc`);
    setShowExportMenu(false);
  };

  const periodLabel = selectedPeriod === 'today' ? "Aujourd'hui" : 
                      selectedPeriod === 'week' ? "Cette Semaine" : 
                      selectedPeriod === 'month' ? "Ce Mois" : "Cette Année";

  const currentProjectName = selectedProject === 'all' 
    ? 'Tous les Projets' 
    : projects.find(p => p.id === selectedProject)?.name || 'Projet Inconnu';
    
  const currentContractNumber = selectedProject === 'all' 
    ? 'Multi-Contrats' 
    : projects.find(p => p.id === selectedProject)?.contractNumber || 'N/A';
    
  const currentProjectOwner = selectedProject === 'all' 
    ? 'Multi-Clients' 
    : projects.find(p => p.id === selectedProject)?.client || 'N/A';

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 break-inside-avoid print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">{t('nav.analytics')}</h1>
          <p className="text-slate-500 dark:text-dark-text-disabled text-sm mt-1">Analyse intelligente consolidée générée par {BRANDING.appName}.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg p-1 ">
            <Filter className="w-4 h-4 text-slate-400 dark:text-dark-text-placeholder ml-2" />
            <select 
              value={selectedProject} 
              onChange={(e) => setSelectedProject(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 text-slate-700 dark:text-dark-text-secondary py-1.5 cursor-pointer outline-none"
            >
              <option value="all">Tous les Projets</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <div className="w-px h-4 bg-slate-200 dark:bg-dark-border mx-1"></div>
            <select 
              value={selectedPeriod} 
              onChange={(e) => setSelectedPeriod(e.target.value as PeriodType)}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 text-slate-700 dark:text-dark-text-secondary py-1.5 cursor-pointer outline-none pr-8"
            >
              <option value="today">Aujourd'hui</option>
              <option value="week">Cette Semaine</option>
              <option value="month">Ce Mois</option>
              <option value="year">Cette Année</option>
            </select>
          </div>

          <div className="flex items-center gap-2 relative">
            <button onClick={handlePrint} className="px-3 py-2 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border text-slate-600 dark:text-dark-text-disabled rounded-lg hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors  flex items-center gap-2 font-medium text-sm" title="Imprimer le rapport">
              <Printer className="w-4 h-4" /> <span className="hidden sm:inline">Imprimer</span>
            </button>
            <div className="relative">
                <button 
                  onClick={() => setShowExportMenu(!showExportMenu)} 
                  className="px-3 py-2 bg-blue-600 text-white dark:text-dark-text-primary rounded-lg hover:bg-blue-700 transition-colors  flex items-center gap-2 font-medium text-sm"
                >
                  <Download className="w-4 h-4" /> <span className="hidden sm:inline">Exporter</span> <ChevronDown className="w-4 h-4" />
                </button>
                {showExportMenu && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-dark-dialog border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg shadow-xl z-50 overflow-hidden">
                        <button onClick={() => { handlePrint(); setShowExportMenu(false); }} className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 dark:text-dark-text-secondary hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 flex items-center gap-2 border-b border-slate-100 dark:border-dark-border">
                           <FileText className="w-4 h-4 text-red-500" /> Format PDF
                        </button>
                        <button onClick={handleExportWord} className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 dark:text-dark-text-secondary hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 flex items-center gap-2">
                           <FileText className="w-4 h-4 text-blue-500" /> Format Word (.docx)
                        </button>
                    </div>
                )}
            </div>
          </div>
        </div>
      </div>

      <div id="report-content">
          {/* Global Print Header */}
          <div id="global-print-header" className="hidden print:block mb-8 border-b-2 border-slate-800 dark:border-dark-border pb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                  CT
                </div>
                <span className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">{BRANDING.appName}</span>
              </div>
              <h1 className="text-2xl font-black text-slate-900 dark:text-dark-text-primary uppercase tracking-tight">Rapport d'Analyse Exécutif</h1>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm text-slate-600 dark:text-dark-text-disabled font-medium mt-6">
              <div className="space-y-1">
                 <p><span className="text-slate-400 dark:text-dark-text-placeholder">Projet:</span> <span className="text-slate-900 dark:text-dark-text-primary">{currentProjectName}</span></p>
                 <p><span className="text-slate-400 dark:text-dark-text-placeholder">N° Contrat:</span> <span className="text-slate-900 dark:text-dark-text-primary">{currentContractNumber}</span></p>
                 <p><span className="text-slate-400 dark:text-dark-text-placeholder">Maître d'Ouvrage:</span> <span className="text-slate-900 dark:text-dark-text-primary">{currentProjectOwner}</span></p>
              </div>
              <div className="space-y-1 text-right">
                <p><span className="text-slate-400 dark:text-dark-text-placeholder">Période:</span> <span className="text-slate-900 dark:text-dark-text-primary">{periodLabel}</span></p>
                <p><span className="text-slate-400 dark:text-dark-text-placeholder">Imprimé le:</span> <span className="text-slate-900 dark:text-dark-text-primary">{new Date().toLocaleDateString('fr-FR')} à {new Date().toLocaleTimeString('fr-FR')}</span></p>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 dark:text-dark-text-disabled print:hidden">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
              <p>Actualisation des analyses en cours...</p>
            </div>
          ) : !data ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 dark:text-dark-text-disabled print:hidden">
              <p>Aucune donnée disponible pour ce projet ou cette période.</p>
            </div>
          ) : (
            <div className="space-y-6 print:space-y-6 animate-in fade-in">
              
              {/* KPI Dashboard */}
              <section id="section-kpi" className="break-inside-avoid">
                <div className="flex items-center justify-between mb-3 print:mb-2">
                  <h2 className="text-lg font-bold text-slate-800 dark:text-dark-text-secondary">Indicateurs Clés de Performance (KPI)</h2>
                  <button onClick={(e) => handleIsolatedPrint(e, 'section-kpi')} className="print:hidden text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary p-1"><Printer className="w-4 h-4"/></button>
                </div>
                <KPIDashboard data={data} onKpiClick={setActiveKpi} />
              </section>
              
              {/* Health Score */}
              <section id="section-health" className="break-inside-avoid">
                <div className="flex items-center justify-between mb-3 print:mb-2 print:hidden">
                   <h2 className="text-lg font-bold text-slate-800 dark:text-dark-text-secondary">Santé du Projet</h2>
                   <button onClick={(e) => handleIsolatedPrint(e, 'section-health')} className="print:hidden text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary p-1"><Printer className="w-4 h-4"/></button>
                </div>
                 <HealthScore data={data} onKpiClick={setActiveKpi} />
              </section>

              {/* Progress Chart */}
              <section id="section-progress" className="break-inside-avoid">
                <ProgressChart data={data} />
              </section>

              {/* BOQ & Planning Tables */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 break-inside-avoid">
                <div id="section-boq"><BOQTable data={data} /></div>
                <div id="section-planning"><PlanningTable data={data} /></div>
              </section>

              {/* Observations */}
              <section id="section-obs" className="break-inside-avoid">
                <ObservationsList data={data} />
              </section>

              {/* Photos */}
              <section id="section-photos" className="break-inside-avoid">
                <PhotoGallery data={data} />
              </section>
              
            </div>
          )}
      </div>

      <AnalyticsModal 
          isOpen={!!activeKpi} 
          onClose={() => setActiveKpi(null)} 
          kpiId={activeKpi} 
          data={data}
          projectName={currentProjectName}
          periodLabel={periodLabel}
      />
    </div>
  );
}

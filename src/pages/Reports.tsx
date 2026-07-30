import { useSettings } from '../contexts/SettingsContext';
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { FileText, Download, Printer, Filter, Plus, Search, Trash2, Eye, FileSpreadsheet, File, Calendar, Settings, CheckSquare, BarChart2 } from 'lucide-react';
import { ReportGeneratorView } from '../components/reports/ReportGeneratorView';

export function Reports() {
  const { t } = useSettings();
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  
  // Configuration State
  const [reportType, setReportType] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Custom'>('Monthly');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  
  // Content Options
  const [contentOptions, setContentOptions] = useState({
    executiveSummary: true,
    projectInfo: true,
    dashboard: true,
    physicalProgress: true,
    financialProgress: true,
    boqSummary: true,
    planningSummary: true,
    ganttChart: true,
    workProgress: true,
    laborSummary: true,
    equipmentSummary: true,
    materialsSummary: true,
    photoGallery: true,
    weatherSummary: true,
    dailyObservations: true,
    risksAndIssues: true,
    recommendations: true,
    signatures: true,
  });

  const [recommendationsText, setRecommendationsText] = useState('');
  const [previewMode, setPreviewMode] = useState(false);
  const [autoPrint, setAutoPrint] = useState(false);
  const [reportData, setReportData] = useState<any>(null);

  useEffect(() => {
    loadData();
    window.addEventListener('projectsUpdated', loadData);
    return () => window.removeEventListener('projectsUpdated', loadData);
  }, []);

  const loadData = () => {
    const savedProjects = localStorage.getItem('civiltrack_projects');
    if (savedProjects) {
      const parsed = JSON.parse(savedProjects);
      setProjects(parsed);
      const searchParams = new URLSearchParams(window.location.search);
      const targetId = searchParams.get('projectId');
      if (targetId) setSelectedProjectId(targetId);

      if (searchParams.get('action') === 'latest' && targetId) {
        const p = parsed.find((p: any) => String(p.id) === targetId);
        if (p && p.dailyReports && p.dailyReports.length > 0) {
          const sorted = [...p.dailyReports].sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
          const latestDate = sorted[0].date;
          setReportType('Daily');
          setDate(latestDate);
          
          setTimeout(() => {
            const btn = document.getElementById('btn-generate');
            if (btn) btn.click();
          }, 300);
        }
      }
    }
  };

  const handleOptionChange = (key: keyof typeof contentOptions) => {
    setContentOptions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const generateReport = () => {
    if (!selectedProjectId) {
      alert("Veuillez sélectionner un projet.");
      return;
    }
    const project = projects.find(p => String(p.id) === String(selectedProjectId));
    if (!project) return;

    let periodStart = new Date();
    let periodEnd = new Date();

    if (reportType === 'Daily') {
      periodStart = new Date(date);
      periodEnd = new Date(date);
    } else if (reportType === 'Weekly' || reportType === 'Custom') {
      if (!startDate || !endDate) {
        alert("Veuillez sélectionner les dates.");
        return;
      }
      periodStart = new Date(startDate);
      periodEnd = new Date(endDate);
    } else if (reportType === 'Monthly') {
      periodStart = new Date(year, month - 1, 1);
      periodEnd = new Date(year, month, 0);
    }

    // Filter Daily Reports
    const dailyReports = (project.dailyReports || []).filter((r: any) => {
      const d = new Date(r.date);
      // set hours to 0 to compare dates correctly
      d.setHours(0,0,0,0);
      const start = new Date(periodStart); start.setHours(0,0,0,0);
      const end = new Date(periodEnd); end.setHours(0,0,0,0);
      return d >= start && d <= end;
    });

    setReportData({
      project,
      type: reportType,
      periodStart,
      periodEnd,
      dailyReports,
      options: contentOptions,
      recommendations: recommendationsText
    });
    setPreviewMode(true);
  };

  if (previewMode && reportData) {
    return (
      <ReportGeneratorView data={reportData} onBack={() => { setPreviewMode(false); setAutoPrint(false); }} autoPrint={autoPrint} />
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-500 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">{t('nav.reports')}</h1>
            <p className="text-slate-500 dark:text-dark-text-disabled text-sm mt-1">Créez des rapports professionnels consolidés à partir des données du projet.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => {
              if (!reportData) {
                alert("Please generate a report before printing.");
                return;
              }
              setPreviewMode(true);
              // We'll rely on the user to click print inside the preview,
              // or we can auto-print if we implement a global print.
              // For now, if no report, it alerts. If report exists, it goes to preview.
            }}
            className="px-4 py-2 bg-slate-800 dark:bg-dark-secondary text-white dark:text-dark-text-primary rounded-lg flex items-center gap-2 hover:bg-slate-900 dark:bg-dark-secondary dark:hover:bg-dark-border font-medium transition-colors "
          >
            <Printer className="w-4 h-4" /> Imprimer
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Configuration */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-dark-border">
              <CardTitle className="text-base flex items-center gap-2">
                <Settings className="w-4 h-4 text-blue-600 dark:text-blue-500" /> Paramètres du Rapport
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">1. Projet</label>
                <select 
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full theme-input"
                >
                  <option value="">Sélectionner un projet...</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">2. Type de Rapport</label>
                <select 
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value as any)}
                  className="w-full theme-input"
                >
                  <option value="Daily">Journalier</option>
                  <option value="Weekly">Hebdomadaire</option>
                  <option value="Monthly">Mensuel</option>
                  <option value="Custom">Période Personnalisée</option>
                </select>
              </div>

              {/* Date Inputs based on Type */}
              <div className="p-3 bg-slate-50 dark:bg-dark-input rounded-lg border-[1.5px] border-slate-100 dark:border-dark-border">
                {reportType === 'Daily' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Date du rapport</label>
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full theme-input" />
                  </div>
                )}
                {(reportType === 'Weekly' || reportType === 'Custom') && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Date de début</label>
                      <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full theme-input" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Date de fin</label>
                      <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full theme-input" />
                    </div>
                  </div>
                )}
                {reportType === 'Monthly' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Mois</label>
                      <select value={month} onChange={e => setMonth(parseInt(e.target.value))} className="w-full theme-input">
                        {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                          <option key={m} value={m}>{new Date(2000, m - 1).toLocaleString('fr-FR', { month: 'long' })}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">Année</label>
                      <input type="number" value={year} onChange={e => setYear(parseInt(e.target.value))} className="w-full theme-input" />
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <button 
            id="btn-generate"
            onClick={generateReport}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all  "
          >
            <BarChart2 className="w-5 h-5" />
            Générer l'Aperçu
          </button>
        </div>

        {/* Right Column: Content Selection */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-dark-border">
              <CardTitle className="text-base flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-500" /> 3. Contenu du Rapport
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {Object.entries(contentOptions).map(([key, value]) => {
                  // Format camelCase to readable string
                  const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                  // Translate to French
                  const translations: Record<string, string> = {
                    'Executive Summary': 'Résumé Exécutif (KPIs)',
                    'Project Info': 'Informations du Projet',
                    'Dashboard': 'Tableau de Bord & Graphiques',
                    'Physical Progress': 'Avancement Physique',
                    'Financial Progress': 'Avancement Financier',
                    'Boq Summary': 'Synthèse du BOQ',
                    'Planning Summary': 'Synthèse du Planning',
                    'Gantt Chart': 'Diagramme de Gantt',
                    'Work Progress': 'Tableaux d\'Avancement des Travaux',
                    'Labor Summary': 'Synthèse de l\'Effectif',
                    'Equipment Summary': 'Synthèse du Matériel',
                    'Materials Summary': 'Consommation des Matériaux',
                    'Photo Gallery': 'Galerie Photos',
                    'Weather Summary': 'Conditions Météorologiques',
                    'Daily Observations': 'Observations Quotidiennes',
                    'Risks And Issues': 'Risques et Problèmes',
                    'Recommendations': 'Recommandations',
                    'Signatures': 'Blocs de Signatures'
                  };
                  return (
                    <label key={key} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-secondary cursor-pointer transition-colors border border-transparent hover:border-slate-200 dark:border-dark-border">
                      <div className="relative flex items-center">
                        <input 
                          type="checkbox" 
                          checked={value}
                          onChange={() => handleOptionChange(key as any)}
                          className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border-2 border-slate-300 dark:border-dark-border checked:border-blue-600 checked:bg-blue-600 transition-all"
                        />
                        <svg className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none opacity-0 peer-checked:opacity-100 text-white" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M11.6666 3.5L5.24992 9.91667L2.33325 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                      <span className="text-sm font-medium text-slate-700 dark:text-dark-text-secondary select-none">
                        {translations[label] || label}
                      </span>
                    </label>
                  );
                })}
              </div>

              {contentOptions.recommendations && (
                <div className="mt-8">
                  <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-2">Texte des Recommandations (Optionnel)</label>
                  <textarea 
                    value={recommendationsText}
                    onChange={(e) => setRecommendationsText(e.target.value)}
                    placeholder="Saisissez vos commentaires finaux et recommandations pour ce rapport..."
                    className="w-full theme-input min-h-[120px]"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}

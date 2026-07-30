import { useReactToPrint } from 'react-to-print';
import React, { useRef, useEffect } from 'react';
import { calculateRemainingDays } from '../../utils/dateUtils';
import { BRANDING } from '../../config/branding';
import { Logo } from '../Logo';
import { Printer, Download, ArrowLeft, FileSpreadsheet, FileText } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const parseNum = (val: any) => {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  const str = String(val).replace(/\s/g, '').replace(',', '.');
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
};

export function ReportGeneratorView({ data, onBack, autoPrint = false }: { data: any, onBack: () => void, autoPrint?: boolean }) {
  const { project, type, periodStart, periodEnd, dailyReports, options, recommendations } = data;
  const boqData = project.boqFile?.parsedData || [];
  const planningTasks = project.planningTasks || [];

  
  
  const contentRef = useRef<HTMLDivElement>(null);
  const reactToPrintFn = useReactToPrint({ 
    contentRef,
    print: async (printIframe) => {
      const document = printIframe.contentDocument;
      if (document) {
        // Strip dark mode from print preview HTML
        let html = document.documentElement.outerHTML;
        html = html.replace(/class="([^"]*dark[^"]*)"/gi, (match, p1) => {
          return `class="${p1.replace(/\bdark\b/g, '').trim()}"`;
        });
        
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(html);
          printWindow.document.close();
          // wait for images/fonts
          setTimeout(() => {
            printWindow.focus();
            printWindow.print();
            // printWindow.close();
          }, 500);
        } else {
          alert("Veuillez autoriser les pop-ups pour imprimer le rapport.");
          printIframe.contentWindow?.print();
        }
      }
    }
  });

  
  useEffect(() => {
    const handleBeforePrint = () => {
      if (document.documentElement.classList.contains('dark')) {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('was-dark-before-print');
      }
    };
    const handleAfterPrint = () => {
      if (document.documentElement.classList.contains('was-dark-before-print')) {
        document.documentElement.classList.remove('was-dark-before-print');
        document.documentElement.classList.add('dark');
      }
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);

    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

  useEffect(() => {
    if (autoPrint) {
      setTimeout(() => {
        handlePrint();
      }, 1000);
    }
  }, [autoPrint]);

  const handlePrint = () => {
    if (!project || !project.id) {
      alert("Please select a project.");
      return;
    }
    if (!data || Object.keys(data).length === 0) {
      alert("Please generate a report before printing.");
      return;
    }
    reactToPrintFn();
  };

  // Derived calculations
  const workingDays = dailyReports.length;
  
  // Financial & Physical
  const contractAmount = boqData.reduce((sum: number, item: any) => sum + parseNum(item.amount), 0);
  const executedAmount = boqData.reduce((sum: number, item: any) => sum + parseNum(item.execAmt), 0);
  const remainingAmount = Math.max(0, contractAmount - executedAmount);
  const financialProgress = contractAmount > 0 ? (executedAmount / contractAmount) * 100 : 0;
  const physicalProgress = financialProgress; // Often similar unless weighted differently
  
  // Planning Summary
  const completedTasks = planningTasks.filter((t: any) => t.progress >= 100).length;
  const inProgressTasks = planningTasks.filter((t: any) => t.progress > 0 && t.progress < 100).length;
  const delayedTasks = planningTasks.filter((t: any) => t.status === 'En retard').length;
  const remainingTasks = planningTasks.filter((t: any) => t.progress === 0).length;

  // Work Progress (Period)
  const periodProgress = new Map();
  dailyReports.forEach((dr: any) => {
    (dr.progress || []).forEach((p: any) => {
      if (p.todayQty > 0) {
        if (!periodProgress.has(p.boqId)) {
          periodProgress.set(p.boqId, {
            id: p.boqId,
            itemNumber: p.itemNumber,
            description: p.description,
            unit: p.unit,
            contractQty: parseNum(p.contractQty),
            periodQty: 0
          });
        }
        periodProgress.get(p.boqId).periodQty += p.todayQty;
      }
    });
  });

  const progressArray = Array.from(periodProgress.values()).map((p: any) => {
    const boqRow = boqData.find((b: any) => String(b.id) === String(p.id));
    const totalExec = boqRow ? parseNum(boqRow.execQty) : p.periodQty;
    const rem = Math.max(0, p.contractQty - totalExec);
    const prog = p.contractQty > 0 ? (totalExec / p.contractQty) * 100 : 0;
    return { ...p, totalQty: totalExec, remainingQty: rem, progressPct: prog };
  });

  // Labor & Equipment & Materials
  let totalWorkers = 0;
  let maxWorkers = 0;
  const equipmentSet = new Set();
  const materialMap = new Map();
  const allPhotos: any[] = [];
  const allObservations: any[] = [];
  
  // For charts
  const laborChartData: any[] = [];

  dailyReports.forEach((dr: any) => {
    let dayWorkers = 0;
    (dr.labor || []).forEach((l: any) => dayWorkers += parseNum(l.workers));
    if (dayWorkers > 0) {
      totalWorkers += dayWorkers;
      if (dayWorkers > maxWorkers) maxWorkers = dayWorkers;
      laborChartData.push({ date: new Date(dr.date).toLocaleDateString('fr-FR', {day: '2-digit', month: '2-digit'}), workers: dayWorkers });
    }
    
    (dr.equipment || []).forEach((e: any) => equipmentSet.add(e.equipment));
    (dr.materials || []).forEach((m: any) => {
      if (!materialMap.has(m.material)) materialMap.set(m.material, { unit: m.unit, qty: 0 });
      materialMap.get(m.material).qty += parseNum(m.qty);
    });
    
    
    if (dr.photos) {
      dr.photos.forEach((p) => {
        allPhotos.push({
          url: p.data || p,
          name: p.name || 'Photo',
          reportDate: dr.date
        });
      });
    }
    if (dr.observations) allObservations.push({ date: dr.date, text: dr.observations });
  });

  // Sort photos by date
  allPhotos.sort((a, b) => new Date(a.reportDate).getTime() - new Date(b.reportDate).getTime());


  const avgWorkers = workingDays > 0 ? Math.round(totalWorkers / workingDays) : 0;
  
  // Charts Data
  const financialChartData = [
    { name: 'Réalisé', value: executedAmount, fill: '#3b82f6' },
    { name: 'Reste', value: remainingAmount, fill: '#cbd5e1' }
  ];

  
  const exportExcel = () => {
    try {
      import('xlsx').then(XLSX => {
        let wsData = [
          [`Rapport ${type} - ${project.name}`],
          ['Généré le', new Date().toLocaleDateString('fr-FR')],
          []
        ];
        
        if (options.executiveSummary) {
          wsData.push(['RÉSUMÉ EXÉCUTIF']);
          wsData.push(['Montant Marché', contractAmount]);
          wsData.push(['Montant Exécuté', executedAmount]);
          wsData.push(['Avancement Global (%)', financialProgress.toFixed(2)]);
          wsData.push([]);
        }

        if (options.workProgress && progressArray.length > 0) {
          wsData.push(['AVANCEMENT DES TRAVAUX']);
          wsData.push(['Désignation', 'Unité', 'Qté Marché', 'Qté Période', 'Qté Totale', 'Reste', 'Avancement (%)']);
          progressArray.forEach((p) => {
            wsData.push([p.description, p.unit, p.contractQty, p.periodQty, p.totalQty, p.remainingQty, p.progressPct.toFixed(2)]);
          });
        }

        const ws = XLSX.utils.aoa_to_sheet(wsData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Rapport");
        XLSX.writeFile(wb, `Rapport_${project.name.replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`);
      });
    } catch (e) {
      alert("Erreur lors de l'export Excel.");
    }
  };

  const exportPDF = async () => {
    try {
      const isDark = document.documentElement.classList.contains('dark');
      if (isDark) {
        document.documentElement.classList.remove('dark');
        // Wait a tick for styles to apply
        await new Promise(r => setTimeout(r, 100));
      }

      const html2pdf = (await import('html2pdf.js')).default;
      const element = document.getElementById('report-document');
      const opt = {
        margin:       10,
        filename:     `Rapport_${project.name.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`,
        image:        { type: 'jpeg' as const, quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
      };
      html2pdf().set(opt).from(element).save();
    } catch (e) {
      console.error(e);
      alert("Erreur lors de la génération du PDF. L'export peut ne pas être supporté sur ce navigateur.");
    }
  };

  
  
  const exportWord = () => {
    const element = document.getElementById('report-document');
    if (!element) return;
    const content = element.innerHTML;
    
    const preHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>${BRANDING.appName} Export</title>
        <style>
          body { font-family: 'Inter', sans-serif; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; font-weight: bold; }
          h1, h2, h3 { font-family: 'Inter', sans-serif; }
        </style>
      </head>
      <body>
    `;
    const postHtml = "</body></html>";
    const html = preHtml + content + postHtml;

    const blob = new Blob(['\ufeff', html], {
      type: 'application/msword'
    });
    
    const url = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(html);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = url;
    fileDownload.download = `Rapport_${project.name.replace(/[^a-zA-Z0-9]/g, '_')}.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };



  const reportTitle = type === 'Daily' ? 'Rapport Journalier' : 
                      type === 'Weekly' ? 'Rapport Hebdomadaire' : 
                      type === 'Monthly' ? 'Rapport Mensuel' : 'Rapport de Synthèse';
                      
  const periodText = type === 'Daily' ? periodStart.toLocaleDateString('fr-FR') :
                     `Du ${periodStart.toLocaleDateString('fr-FR')} au ${periodEnd.toLocaleDateString('fr-FR')}`;

  return (
    <div className="space-y-6">
      {/* Toolbar - hidden in print */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-white dark:bg-dark-card p-4 rounded-xl  border-[1.5px] border-slate-200 dark:border-dark-border print:hidden gap-4 sticky top-4 z-10">
        <button onClick={onBack} className="px-4 py-2 text-slate-600 dark:text-dark-text-disabled bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:bg-dark-border rounded-lg flex items-center gap-2 font-medium transition-colors">
          <ArrowLeft className="w-4 h-4" /> Retour
        </button>
        
        <div className="flex flex-wrap gap-2">
          <button onClick={handlePrint} className="px-4 py-2 bg-slate-800 dark:bg-dark-secondary text-white dark:text-dark-text-primary rounded-lg flex items-center gap-2 hover:bg-slate-900 dark:bg-dark-secondary dark:hover:bg-dark-border font-medium transition-colors ">
            <Printer className="w-4 h-4" /> Imprimer
          </button>
          <button onClick={exportPDF} className="px-4 py-2 bg-red-600 dark:bg-red-600/20 text-white dark:text-red-400 rounded-lg flex items-center gap-2 hover:bg-red-700 dark:hover:bg-red-600/30 font-medium transition-colors ">
            <Download className="w-4 h-4" /> Exporter PDF
          </button>
          <button onClick={exportExcel} className="px-4 py-2 bg-emerald-600 dark:bg-emerald-600/20 text-white dark:text-emerald-400 rounded-lg flex items-center gap-2 hover:bg-emerald-700 dark:hover:bg-emerald-600/30 font-medium transition-colors ">
            <FileSpreadsheet className="w-4 h-4" /> Exporter Excel
          </button>
          <button onClick={exportWord} className="px-4 py-2 bg-blue-600 dark:bg-blue-600/20 text-white dark:text-blue-400 rounded-lg flex items-center gap-2 hover:bg-blue-700 dark:hover:bg-blue-600/30 font-medium transition-colors ">
            <FileText className="w-4 h-4" /> Exporter Word
          </button>
        </div>

      </div>

      {/* A4 Document Container */}
      <div ref={contentRef} id="report-document" className="bg-white dark:bg-dark-surface shadow-xl rounded-xl mx-auto overflow-hidden print:shadow-none print:rounded-none max-w-[210mm] min-h-[297mm]">
        <div className="p-12 print:p-0">
          
          
          {/* Header */}
          <div className="border-b-4 border-slate-800 dark:border-dark-border pb-8 mb-8 flex justify-between items-start break-inside-avoid">
            <div>
              <div className="flex gap-4 items-center mb-6">
                 {/* Client Logo - Fallback to App Logo if none */}
                 <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800/50 rounded-lg flex items-center justify-center overflow-hidden">
                    {project.clientLogo ? (
                       <img src={project.clientLogo || undefined} alt="Client Logo" className="w-full h-full object-contain" />
                    ) : (
                       <span className="font-bold text-blue-600 dark:text-blue-400 text-xs">LOGO</span>
                    )}
                 </div>
                 <div>
                   <h1 className="text-3xl font-extrabold text-slate-900 dark:text-dark-text-primary uppercase tracking-tight">{project.client || "Maître d'Ouvrage"}</h1>
                   <p className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider">Maître d'Ouvrage</p>
                 </div>
              </div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-dark-text-secondary uppercase tracking-tight">{reportTitle}</h2>
              <p className="text-lg text-slate-600 dark:text-dark-text-disabled font-medium mt-1">{periodText}</p>
            </div>
            <div className="text-right flex flex-col items-end text-slate-800 dark:text-dark-text-secondary">
              <div className="flex items-center gap-2 mb-4">
                <Logo className="w-8 h-8" />
                <span className="font-bold text-slate-800 dark:text-dark-text-secondary text-lg uppercase tracking-tight">{BRANDING.appName}</span>
              </div>
              <div className="text-right text-slate-800 dark:text-dark-text-secondary">
                <p className="text-sm font-bold text-slate-800 dark:text-dark-text-secondary uppercase">{project.name}</p>
                <p className="text-sm text-slate-500 dark:text-dark-text-disabled">Marché N°: {project.contractNumber || 'N/A'}</p>
              </div>
              <div className="mt-4 text-sm text-slate-500 dark:text-dark-text-disabled">
                <p>Édité le: {new Date().toLocaleDateString('fr-FR')}</p>
              </div>
            </div>
          </div>

          
          {/* Project Info */}
          {options.projectInfo && (
            <div className="mb-10 break-inside-avoid">
              <h2 className="text-xl font-bold text-slate-800 dark:text-dark-text-secondary mb-4 uppercase tracking-wider text-sm border-b border-slate-200 dark:border-dark-border pb-2">Informations du Projet</h2>
              <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-semibold text-slate-500 dark:text-dark-text-disabled col-span-1">Projet</span>
                  <span className="font-bold text-slate-900 dark:text-dark-text-primary col-span-2">{project.name}</span>
                </div>
                {project.contractNumber && (
                  <div className="grid grid-cols-3 gap-2">
                    <span className="font-semibold text-slate-500 dark:text-dark-text-disabled col-span-1">N° Marché</span>
                    <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">{project.contractNumber}</span>
                  </div>
                )}
                {project.description && (
                  <div className="grid grid-cols-3 gap-2">
                    <span className="font-semibold text-slate-500 dark:text-dark-text-disabled col-span-1">Sujet du Marché</span>
                    <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">{project.description}</span>
                  </div>
                )}
                {(() => {
                  const stakeholdersList = [];
                  if (project.client) stakeholdersList.push({ label: "Maître d'Ouvrage", value: project.client });
                  if (project.contractor || project.company) stakeholdersList.push({ label: "Entreprise", value: project.contractor || project.company });
                  if (project.designOffice) stakeholdersList.push({ label: "Bureau d'Études", value: project.designOffice });
                  if (project.controlOffice || project.controlBureau) stakeholdersList.push({ label: "Bureau de Contrôle", value: project.controlOffice || project.controlBureau });
                  if (project.laboratory) stakeholdersList.push({ label: "Laboratoire", value: project.laboratory });

                  (project.stakeholders || []).forEach((s: any) => {
                    const label = s.organizationType === "Autre" ? s.customOrganizationType : s.organizationType;
                    const value = s.companyName;
                    if (label && value) {
                      if (!stakeholdersList.find(x => x.label.toLowerCase() === label.toLowerCase() && x.value.toLowerCase() === value.toLowerCase())) {
                        stakeholdersList.push({ label, value });
                      }
                    }
                  });

                  return stakeholdersList.map((stk, idx) => (
                    <div key={idx} className="grid grid-cols-3 gap-2">
                      <span className="font-semibold text-slate-500 dark:text-dark-text-disabled col-span-1">{stk.label}</span>
                      <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">{stk.value}</span>
                    </div>
                  ));
                })()}
                
                <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-dark-border col-span-2">
                  <span className="font-semibold text-slate-500 dark:text-dark-text-disabled col-span-1">Ordre de Service</span>
                  <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">{project.serviceOrderDate || project.rawStartDate ? new Date(project.serviceOrderDate || project.rawStartDate).toLocaleDateString('fr-FR') : 'Non défini'}</span>
                </div>
                {project.suspensionDate && (
                  <div className="grid grid-cols-3 gap-2 col-span-2">
                    <span className="font-semibold text-orange-500 dark:text-orange-400 col-span-1">Suspension</span>
                    <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">{new Date(project.suspensionDate).toLocaleDateString('fr-FR')}</span>
                  </div>
                )}
                {project.resumptionDate && (
                  <div className="grid grid-cols-3 gap-2 col-span-2">
                    <span className="font-semibold text-emerald-500 dark:text-emerald-400 col-span-1">Reprise</span>
                    <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">{new Date(project.resumptionDate).toLocaleDateString('fr-FR')}</span>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-2 col-span-2">
                  <span className="font-semibold text-slate-500 dark:text-dark-text-disabled col-span-1">Fin prévue</span>
                  <span className="font-medium text-slate-900 dark:text-dark-text-primary col-span-2">
                    {(() => {
                       const { adjustedEndDate } = calculateRemainingDays(project);
                       return adjustedEndDate ? adjustedEndDate.toLocaleDateString('fr-FR') : (project.endDate || 'Non définie');
                    })()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Executive Summary */}
          {options.executiveSummary && (
            <div className="mb-10 break-inside-avoid">
              <h2 className="text-xl font-bold text-slate-800 dark:text-dark-text-secondary mb-4 uppercase tracking-wider text-sm border-b border-slate-200 dark:border-dark-border pb-2">Résumé Exécutif</h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-50 dark:bg-dark-bg p-4 rounded-xl border-[1.5px] border-slate-100 dark:border-dark-border">
                  <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase">Montant Marché</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mt-1">{contractAmount.toLocaleString('fr-FR', {maximumFractionDigits:0})} {project.currency || 'MAD'}</p>
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-xl border border-blue-100 dark:border-blue-800/50">
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-500 uppercase">Montant Exécuté</p>
                  <p className="text-lg font-bold text-blue-700 dark:text-blue-400 mt-1">{executedAmount.toLocaleString('fr-FR', {maximumFractionDigits:0})} {project.currency || 'MAD'}</p>
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-900/30 p-4 rounded-xl border border-emerald-100 dark:border-emerald-800/50">
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-500 uppercase">Avancement</p>
                  <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-1">{financialProgress.toFixed(2)} %</p>
                </div>
                
                <div className="bg-slate-50 dark:bg-dark-bg p-4 rounded-xl border-[1.5px] border-slate-100 dark:border-dark-border">
                  <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase">Tâches Achevées</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mt-1">{completedTasks} / {planningTasks.length}</p>
                </div>
                <div className="bg-slate-50 dark:bg-dark-bg p-4 rounded-xl border-[1.5px] border-slate-100 dark:border-dark-border">
                  <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase">Jours Travaillés</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mt-1">{workingDays}</p>
                </div>
                <div className="bg-slate-50 dark:bg-dark-bg p-4 rounded-xl border-[1.5px] border-slate-100 dark:border-dark-border">
                  <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase">Effectif Moyen</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mt-1">{avgWorkers} <span className="text-sm font-normal">pers/jour</span></p>
                </div>
              </div>
            </div>
          )}

          {/* Dashboard Charts */}
          {options.dashboard && (
            <div className="mb-10 break-inside-avoid">
              <h2 className="text-xl font-bold text-slate-800 dark:text-dark-text-secondary mb-4 uppercase tracking-wider text-sm border-b border-slate-200 dark:border-dark-border pb-2">Tableau de Bord</h2>
              <div className="grid grid-cols-2 gap-8">
                {options.financialProgress && (
                  <div className="theme-card p-4">
                    <h3 className="text-sm font-bold text-center mb-4">Répartition Financière</h3>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={financialChartData}
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {financialChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value: number) => `${value.toLocaleString('fr-FR', {maximumFractionDigits:0})} ${project.currency || 'MAD'}`} contentStyle={{backgroundColor: "var(--chart-tooltip-bg)", borderColor: "var(--chart-tooltip-border)", color: "var(--chart-tooltip-text)"}} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center gap-4 text-xs font-medium">
                      <div className="flex items-center gap-1"><div className="w-3 h-3 bg-blue-50 dark:bg-blue-900/300 rounded-sm"></div>Réalisé</div>
                      <div className="flex items-center gap-1"><div className="w-3 h-3 bg-slate-300 dark:bg-slate-600 rounded-sm"></div>Reste</div>
                    </div>
                  </div>
                )}
                {options.laborSummary && laborChartData.length > 0 && (
                  <div className="theme-card p-4">
                    <h3 className="text-sm font-bold text-center mb-4">Évolution Effectif</h3>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={laborChartData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                          <XAxis dataKey="date" stroke="var(--chart-text)" tick={{fill: "var(--chart-text)", fontSize: 10}} />
                          <YAxis stroke="var(--chart-text)" tick={{fill: "var(--chart-text)", fontSize: 10}} />
                          <Tooltip contentStyle={{backgroundColor: "var(--chart-tooltip-bg)", borderColor: "var(--chart-tooltip-border)", color: "var(--chart-tooltip-text)"}} />
                          <Line type="monotone" dataKey="workers" stroke="#3b82f6" strokeWidth={2} dot={{r: 4}} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Work Progress Table */}
          {options.workProgress && (
            <div className="mb-10 break-inside-avoid">
              <h2 className="text-xl font-bold text-slate-800 dark:text-dark-text-secondary mb-4 uppercase tracking-wider text-sm border-b border-slate-200 dark:border-dark-border pb-2">Avancement des Travaux</h2>
              <table className="w-full text-sm border-collapse">
                <thead className="bg-slate-100 dark:bg-dark-surface text-slate-700 dark:text-dark-text-secondary">
                  <tr>
                    <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-left">Désignation</th>
                    <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-center">Unité</th>
                    <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right">Marché</th>
                    <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30">Réalisé Période</th>
                    <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right">Cumul</th>
                    <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right">Reste</th>
                    <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right">%</th>
                  </tr>
                </thead>
                <tbody>
                  {progressArray.map((p: any, i: number) => (
                    <tr key={i} className="border-b border-slate-200 dark:border-dark-border">
                      <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border">{p.description}</td>
                      <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-center">{p.unit}</td>
                      <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right">{p.contractQty}</td>
                      <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right font-bold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30">+{p.periodQty}</td>
                      <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right">{p.totalQty}</td>
                      <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right">{p.remainingQty}</td>
                      <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right font-medium">{p.progressPct.toFixed(2)} %</td>
                    </tr>
                  ))}
                  {progressArray.length === 0 && (
                    <tr><td colSpan={7} className="p-4 text-center text-slate-500 dark:text-dark-text-disabled border-[1.5px] border-slate-200 dark:border-dark-border">Aucun avancement enregistré sur cette période.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Planning Summary */}
          {options.planningSummary && (
            <div className="mb-10 break-inside-avoid">
              <h2 className="text-xl font-bold text-slate-800 dark:text-dark-text-secondary mb-4 uppercase tracking-wider text-sm border-b border-slate-200 dark:border-dark-border pb-2">Synthèse du Planning</h2>
              <table className="w-full text-sm border-collapse">
                <thead className="bg-slate-100 dark:bg-dark-surface text-slate-700 dark:text-dark-text-secondary">
                  <tr>
                    <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-left">Tâche</th>
                    <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-center">Début</th>
                    <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-center">Fin Prévue</th>
                    <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right">Avancement</th>
                    <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-center">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {planningTasks.map((t: any, i: number) => (
                    <tr key={i} className="border-b border-slate-200 dark:border-dark-border">
                      <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border font-medium">{t.name}</td>
                      <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-center text-slate-600 dark:text-dark-text-disabled">{new Date(t.start).toLocaleDateString('fr-FR')}</td>
                      <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-center text-slate-600 dark:text-dark-text-disabled">{new Date(t.end).toLocaleDateString('fr-FR')}</td>
                      <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right font-bold">{Number(t.progress || 0).toFixed(2)} %</td>
                      <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-center">
                        <span className={`text-xs font-bold ${
                          t.status === 'Terminé' ? 'text-emerald-600 dark:text-emerald-500' :
                          t.status === 'En retard' ? 'text-red-600 dark:text-red-500' : 'text-blue-600 dark:text-blue-500'
                        }`}>{t.status}</span>
                      </td>
                    </tr>
                  ))}
                  {planningTasks.length === 0 && (
                    <tr><td colSpan={5} className="p-4 text-center text-slate-500 dark:text-dark-text-disabled border-[1.5px] border-slate-200 dark:border-dark-border">Aucune tâche planifiée.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Material & Equipment Summary */}
          <div className="grid grid-cols-2 gap-8 mb-10 break-inside-avoid">
            {options.materialsSummary && (
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-dark-text-secondary mb-4 uppercase tracking-wider text-sm border-b border-slate-200 dark:border-dark-border pb-2">Consommation Matériaux</h2>
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-slate-50 dark:bg-dark-bg">
                    <tr>
                      <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-left">Matériau</th>
                      <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right">Quantité</th>
                      <th className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-left">Unité</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from(materialMap.entries()).map(([name, data]: any, i) => (
                      <tr key={i}>
                        <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border">{name}</td>
                        <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border text-right font-semibold">{data.qty}</td>
                        <td className="p-2 border-[1.5px] border-slate-200 dark:border-dark-border">{data.unit}</td>
                      </tr>
                    ))}
                    {materialMap.size === 0 && <tr><td colSpan={3} className="p-2 text-center text-slate-500 dark:text-dark-text-disabled border-[1.5px] border-slate-200 dark:border-dark-border">Aucun matériau déclaré.</td></tr>}
                  </tbody>
                </table>
              </div>
            )}
            
            {options.equipmentSummary && (
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-dark-text-secondary mb-4 uppercase tracking-wider text-sm border-b border-slate-200 dark:border-dark-border pb-2">Matériel Utilisé</h2>
                <ul className="list-disc pl-5 text-sm text-slate-700 dark:text-dark-text-secondary">
                  {Array.from(equipmentSet).map((eq: any, i) => <li key={i}>{eq}</li>)}
                  {equipmentSet.size === 0 && <li className="text-slate-500 dark:text-dark-text-disabled list-none">Aucun matériel enregistré.</li>}
                </ul>
              </div>
            )}
          </div>

          {/* Observations */}
          {options.dailyObservations && (
            <div className="mb-10 break-inside-avoid">
              <h2 className="text-xl font-bold text-slate-800 dark:text-dark-text-secondary mb-4 uppercase tracking-wider text-sm border-b border-slate-200 dark:border-dark-border pb-2">Observations Quotidiennes</h2>
              <div className="space-y-3">
                {allObservations.map((obs: any, i: number) => (
                  <div key={i} className="p-3 bg-amber-50 dark:bg-amber-900/30 border border-amber-100 dark:border-amber-800/50 rounded-lg text-sm">
                    <span className="font-bold text-amber-800 dark:text-amber-400 block mb-1">{new Date(obs.date).toLocaleDateString('fr-FR')}</span>
                    <p className="text-amber-900 dark:text-amber-400 whitespace-pre-wrap">{obs.text}</p>
                  </div>
                ))}
                {allObservations.length === 0 && (
                  <p className="text-sm text-slate-500 dark:text-dark-text-disabled italic">Aucune observation enregistrée.</p>
                )}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {options.recommendations && recommendations && (
            <div className="mb-10 break-inside-avoid">
              <h2 className="text-xl font-bold text-slate-800 dark:text-dark-text-secondary mb-4 uppercase tracking-wider text-sm border-b border-slate-200 dark:border-dark-border pb-2">Recommandations & Commentaires</h2>
              <div className="p-4 bg-slate-50 dark:bg-dark-bg border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg text-sm whitespace-pre-wrap text-slate-800 dark:text-dark-text-secondary min-h-[100px]">
                {recommendations}
              </div>
            </div>
          )}

          
          {/* Photos */}
          {options.photoGallery && allPhotos.length > 0 && (
            <div className="mb-10 break-inside-avoid">
              <h2 className="text-xl font-bold text-slate-800 dark:text-dark-text-secondary mb-4 uppercase tracking-wider text-sm border-b border-slate-200 dark:border-dark-border pb-2">Galerie Photos</h2>
              <div className="grid grid-cols-3 gap-6">
                {allPhotos.map((photo, i) => (
                  <div key={i} className="flex flex-col bg-slate-50 dark:bg-dark-bg rounded-lg overflow-hidden border-[1.5px] border-slate-200 dark:border-dark-border  break-inside-avoid">
                    <div className="aspect-video bg-slate-200 dark:bg-dark-border">
                      <img src={photo.url || undefined} alt={`Photo ${i+1}`} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3 border-t border-slate-200 dark:border-dark-border">
                      <p className="text-xs font-bold text-slate-800 dark:text-dark-text-secondary">{new Date(photo.reportDate).toLocaleDateString('fr-FR')}</p>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled mt-1 line-clamp-2">{photo.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Signatures */}
          {options.signatures && (
            <div className="mt-16 break-inside-avoid">
              <h2 className="text-xl font-bold text-slate-800 dark:text-dark-text-secondary mb-12 uppercase tracking-wider text-sm border-b border-slate-200 dark:border-dark-border pb-2">Signatures & Approbations</h2>
              <div className="grid grid-cols-2 gap-8 text-center">
                <div>
                  <p className="font-bold text-slate-800 dark:text-dark-text-secondary mb-20 uppercase text-sm">L'Entreprise</p>
                  <div className="border-b-2 border-slate-300 dark:border-dark-border w-3/4 mx-auto"></div>
                  <p className="text-xs text-slate-500 dark:text-dark-text-disabled mt-2 font-medium">Nom, Date & Signature</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-dark-text-secondary mt-1">{project.contractor}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-dark-text-secondary mb-20 uppercase text-sm">Maitre d'Ouvrage</p>
                  <div className="border-b-2 border-slate-300 dark:border-dark-border w-3/4 mx-auto"></div>
                  <p className="text-xs text-slate-500 dark:text-dark-text-disabled mt-2 font-medium">Nom, Date & Signature</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-dark-text-secondary mt-1">{project.client}</p>
                </div>
              </div>
            </div>
          )}

          {/* Footer - Print only or bottom of page */}
          <div className="mt-20 pt-4 border-t border-slate-200 dark:border-dark-border text-[10px] text-slate-400 dark:text-dark-text-placeholder flex justify-between items-center font-mono">
            <span>Réf: {project.id}-{Date.now().toString().slice(-6)}</span>
            <span className="flex items-center gap-2"><Logo className="w-4 h-4" /> Généré par {BRANDING.appName} le {new Date().toLocaleString('fr-FR')}</span><div className="text-[10px] text-slate-400 dark:text-dark-text-placeholder mt-1">{BRANDING.tagline}</div>
            <span>Page 1/1</span>
          </div>

        </div>
      </div>
    </div>
  );
}

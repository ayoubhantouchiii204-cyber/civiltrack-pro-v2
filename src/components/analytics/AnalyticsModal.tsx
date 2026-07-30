import React, { useState, useMemo } from 'react';
import { X, Printer, Download, FileSpreadsheet, Search, ArrowUpDown } from 'lucide-react';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';

export function AnalyticsModal({ isOpen, onClose, kpiId, data, projectName, periodLabel }: any) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc'|'desc' } | null>(null);

  if (!isOpen || !data) return null;

  const formatMoney = (v: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD', maximumFractionDigits: 0 }).format(v);

  const handleExportExcel = () => {
    const table = document.getElementById('modal-table');
    if (table) {
      const wb = XLSX.utils.table_to_book(table, { sheet: "Data" });
      XLSX.writeFile(wb, `Analytics_${kpiId}.xlsx`);
    }
  };

  const handlePrint = (e: any) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    document.body.classList.add('print-modal');
    
    
    const cleanup = () => {
      document.body.classList.remove('print-modal');
      window.removeEventListener('afterprint', cleanup);
      window.removeEventListener('focus', cleanup);
      window.removeEventListener('mousemove', cleanup);
    };

    window.addEventListener('afterprint', cleanup);
    window.addEventListener('focus', cleanup);
    window.addEventListener('mousemove', cleanup);
    
    try {
      window.print();
    } catch (err) {
      console.error("Print failed", err);
    }
  };

  const handleSort = (key: string) => {
    let direction: 'asc'|'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const SortableHeader = ({ label, sortKey, align = 'left' }: any) => (
    <th className={`px-4 py-3 font-semibold text-${align} cursor-pointer hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface transition-colors select-none`} onClick={() => handleSort(sortKey)}>
      <div className={`flex items-center gap-1 ${align === 'right' ? 'justify-end' : align === 'center' ? 'justify-center' : 'justify-start'}`}>
        {label}
        <ArrowUpDown className="w-3 h-3 text-slate-400 dark:text-dark-text-placeholder" />
      </div>
    </th>
  );

  let title = '';
  let content = null;
  let summary = null;
  let listData: any[] = [];
  let columns: React.ReactNode = null;
  let renderRow: (item: any, idx: number) => React.ReactNode = () => null;

  const contractNumber = data.targetProjects?.length === 1 ? data.targetProjects[0].contractNumber || 'N/A' : 'Multi-Contrats';
  const subject = data.targetProjects?.length === 1 ? data.targetProjects[0].subject || 'N/A' : 'Multi-Projets';
  const client = data.targetProjects?.length === 1 ? data.targetProjects[0].client || 'N/A' : 'Multi-Clients';

  if (kpiId === 'contractAmount') {
    title = 'Montant Marché Global';
    content = (
      <div className="p-8 flex flex-col gap-8 max-w-3xl mx-auto w-full">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 dark:bg-dark-bg p-4 rounded-xl border-[1.5px] border-slate-100 dark:border-dark-border">
               <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Projet</p>
               <p className="font-semibold text-slate-900 dark:text-dark-text-primary">{projectName}</p>
            </div>
            <div className="bg-slate-50 dark:bg-dark-bg p-4 rounded-xl border-[1.5px] border-slate-100 dark:border-dark-border">
               <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Numéro de Contrat</p>
               <p className="font-semibold text-slate-900 dark:text-dark-text-primary">{contractNumber}</p>
            </div>
            <div className="bg-slate-50 dark:bg-dark-bg p-4 rounded-xl border-[1.5px] border-slate-100 dark:border-dark-border md:col-span-2">
               <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Objet du Contrat</p>
               <p className="font-semibold text-slate-900 dark:text-dark-text-primary">{subject}</p>
            </div>
            <div className="bg-slate-50 dark:bg-dark-bg p-4 rounded-xl border-[1.5px] border-slate-100 dark:border-dark-border md:col-span-2">
               <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Client (Maître d'Ouvrage)</p>
               <p className="font-semibold text-slate-900 dark:text-dark-text-primary">{client}</p>
            </div>
         </div>
         <div className="bg-slate-900 dark:bg-dark-secondary p-8 rounded-2xl border border-slate-800 dark:border-dark-border flex flex-col items-center justify-center shadow-lg">
            <p className="text-sm text-slate-400 dark:text-dark-text-placeholder font-medium mb-2 uppercase tracking-widest">Montant Total Marché</p>
            <p className="text-5xl font-black text-white">{formatMoney(data.totalContractAmount)}</p>
         </div>
         <div className="flex justify-center mt-4">
             <button onClick={onClose} className="px-8 py-3 bg-slate-100 dark:bg-dark-surface text-slate-700 dark:text-dark-text-secondary font-bold rounded-xl hover:bg-slate-200 dark:bg-dark-border transition-colors">Fermer</button>
         </div>
      </div>
    );
  } else if (kpiId === 'executedAmount') {
    title = 'Montant Exécuté';
    const execPercentage = data.totalContractAmount > 0 ? (data.totalExecutedAmount / data.totalContractAmount) * 100 : 0;
    content = (
      <div className="p-8 flex flex-col gap-8 max-w-3xl mx-auto w-full">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 dark:bg-dark-bg p-4 rounded-xl border-[1.5px] border-slate-100 dark:border-dark-border">
               <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Projet</p>
               <p className="font-semibold text-slate-900 dark:text-dark-text-primary">{projectName}</p>
            </div>
            <div className="bg-slate-50 dark:bg-dark-bg p-4 rounded-xl border-[1.5px] border-slate-100 dark:border-dark-border">
               <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Numéro de Contrat</p>
               <p className="font-semibold text-slate-900 dark:text-dark-text-primary">{contractNumber}</p>
            </div>
         </div>
         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             <div className="bg-blue-50 dark:bg-blue-900/30 p-8 rounded-2xl border border-blue-100 dark:border-blue-800/50 flex flex-col items-center justify-center">
                <p className="text-sm text-blue-600 dark:text-blue-500 font-bold mb-2 uppercase tracking-widest">Montant Exécuté</p>
                <p className="text-4xl font-black text-blue-900 dark:text-blue-300 text-center">{formatMoney(data.totalExecutedAmount)}</p>
             </div>
             <div className="bg-emerald-50 dark:bg-emerald-900/30 p-8 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 flex flex-col items-center justify-center">
                <p className="text-sm text-emerald-600 dark:text-emerald-500 font-bold mb-2 uppercase tracking-widest">Taux d'Exécution</p>
                <p className="text-5xl font-black text-emerald-900 dark:text-emerald-400">{execPercentage.toFixed(2)} %</p>
             </div>
         </div>
         <div className="flex justify-center mt-4">
             <button onClick={onClose} className="px-8 py-3 bg-slate-100 dark:bg-dark-surface text-slate-700 dark:text-dark-text-secondary font-bold rounded-xl hover:bg-slate-200 dark:bg-dark-border transition-colors">Fermer</button>
         </div>
      </div>
    );
  } else if (kpiId === 'remainingAmount') {
    title = 'Montant Restant';
    const remPercentage = data.totalContractAmount > 0 ? (data.totalRemainingAmount / data.totalContractAmount) * 100 : 0;
    content = (
      <div className="p-8 flex flex-col gap-8 max-w-3xl mx-auto w-full">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 dark:bg-dark-bg p-4 rounded-xl border-[1.5px] border-slate-100 dark:border-dark-border">
               <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Projet</p>
               <p className="font-semibold text-slate-900 dark:text-dark-text-primary">{projectName}</p>
            </div>
            <div className="bg-slate-50 dark:bg-dark-bg p-4 rounded-xl border-[1.5px] border-slate-100 dark:border-dark-border">
               <p className="text-sm text-slate-500 dark:text-dark-text-disabled mb-1">Numéro de Contrat</p>
               <p className="font-semibold text-slate-900 dark:text-dark-text-primary">{contractNumber}</p>
            </div>
         </div>
         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             <div className="bg-amber-50 dark:bg-amber-900/30 p-8 rounded-2xl border border-amber-100 dark:border-amber-800/50 flex flex-col items-center justify-center">
                <p className="text-sm text-amber-600 dark:text-amber-500 font-bold mb-2 uppercase tracking-widest">Montant Restant</p>
                <p className="text-4xl font-black text-amber-900 dark:text-amber-400 text-center">{formatMoney(data.totalRemainingAmount)}</p>
             </div>
             <div className="bg-orange-50 dark:bg-orange-900/20 p-8 rounded-2xl border border-orange-100 dark:border-orange-800/50 flex flex-col items-center justify-center">
                <p className="text-sm text-orange-600 dark:text-orange-400 font-bold mb-2 uppercase tracking-widest">Taux Restant</p>
                <p className="text-5xl font-black text-orange-900">{remPercentage.toFixed(2)} %</p>
             </div>
         </div>
         <div className="flex justify-center mt-4">
             <button onClick={onClose} className="px-8 py-3 bg-slate-100 dark:bg-dark-surface text-slate-700 dark:text-dark-text-secondary font-bold rounded-xl hover:bg-slate-200 dark:bg-dark-border transition-colors">Fermer</button>
         </div>
      </div>
    );
    } else if (kpiId === 'physicalProgress') {
      title = 'Avancement Physique Détaillé';
      const tasks = data.tasks?.list || [];

      summary = (
        <div className="flex gap-8 mb-6 bg-slate-50 dark:bg-dark-bg p-4 rounded-lg border-[1.5px] border-slate-100 dark:border-dark-border">
           <div>
              <p className="text-sm text-slate-500 dark:text-dark-text-disabled">Avancement Global</p>
              <p className="font-bold text-emerald-700 dark:text-emerald-400 text-lg">{data.totalPhysicalProgress.toFixed(2)} %</p>
           </div>
        </div>
      );
      
      listData = tasks.map((task: any) => {
           const now = new Date();
           now.setHours(0, 0, 0, 0);

           const startDate = new Date(task.startDate || task.start);
           startDate.setHours(0, 0, 0, 0);
           
           const endDate = new Date(task.endDate || task.end);
           endDate.setHours(0, 0, 0, 0);

           let duration = task.duration;
           if (!duration || duration <= 0) {
               duration = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24));
           }
           if (duration <= 0) duration = 1;

           let plannedProg = 0;
           
           if (now.getTime() < startDate.getTime()) {
               plannedProg = 0;
           } else if (now.getTime() > endDate.getTime()) {
               plannedProg = 100;
           } else {
               const elapsedDays = Math.floor((now.getTime() - startDate.getTime()) / (1000 * 3600 * 24)) + 1; // +1 to match the example of 10 elapsed days for start=01 and today=10
               // If elapsedDays calculation strictly subtracts Today - StartDate
               plannedProg = (elapsedDays / duration) * 100;
           }
           if (plannedProg > 100) plannedProg = 100;

           let actualProg = 0;
           if (task.boqId) {
               const boqItem = (data.boq?.all || []).find((b: any) => String(b.id) === String(task.boqId) && String(b.projectId) === String(task.projectId));
               if (boqItem) {
                   const contractQty = Number(boqItem.qty) || 0;
                   const execQty = Number(boqItem.execQty) || 0;
                   if (contractQty > 0) {
                       actualProg = (execQty / contractQty) * 100;
                   }
               }
           } else {
               actualProg = task.progress || 0;
           }
           if (actualProg > 100) actualProg = 100;

           const diff = actualProg - plannedProg;
           
           let status = '';
           if (diff > 0) status = 'En avance';
           else if (diff === 0) status = 'Dans les temps';
           else status = 'En retard';
           
           return { ...task, plannedProg, actualProg, diff, status, duration };
      });
      
      columns = (
        <>
          <SortableHeader label="Tâche" sortKey="name" />
          <SortableHeader label="Début Prévu" sortKey="startDate" />
          <SortableHeader label="Fin Prévue" sortKey="endDate" />
          <SortableHeader label="Durée (Jours)" sortKey="duration" align="right" />
          <SortableHeader label="Prévu (%)" sortKey="plannedProg" align="right" />
          <SortableHeader label="Réel (%)" sortKey="actualProg" align="right" />
          <SortableHeader label="Écart (%)" sortKey="diff" align="right" />
          <SortableHeader label="Statut" sortKey="status" />
        </>
      );

      renderRow = (item, idx) => {
         const diffColor = item.diff < 0 ? 'text-red-600 dark:text-red-500' : item.diff > 0 ? 'text-emerald-600 dark:text-emerald-500' : 'text-slate-600 dark:text-dark-text-disabled';
         return (
          <tr key={idx} className="hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50">
            <td className="px-4 py-3 font-medium text-slate-900 dark:text-dark-text-primary">{item.name}</td>
            <td className="px-4 py-3 text-slate-600 dark:text-dark-text-disabled">{(item.startDate || item.start) ? format(new Date(item.startDate || item.start), 'dd/MM/yyyy') : '-'}</td>
            <td className="px-4 py-3 text-slate-600 dark:text-dark-text-disabled">{(item.endDate || item.end) ? format(new Date(item.endDate || item.end), 'dd/MM/yyyy') : '-'}</td>
            <td className="px-4 py-3 text-right text-slate-600 dark:text-dark-text-disabled">{item.duration}</td>
            <td className="px-4 py-3 text-right text-slate-600 dark:text-dark-text-disabled">{item.plannedProg.toFixed(2)} %</td>
            <td className="px-4 py-3 text-right font-semibold">{item.actualProg.toFixed(2)} %</td>
            <td className={`px-4 py-3 text-right font-bold ${diffColor}`}>{item.diff > 0 ? '+' : ''}{item.diff.toFixed(2)} %</td>
            <td className="px-4 py-3">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    item.status === 'En avance' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                    item.status === 'En retard' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                    'bg-slate-100 dark:bg-dark-surface text-slate-700 dark:text-dark-text-secondary'
                }`}>
                   {item.status}
                </span>
            </td>
          </tr>
        );
      };} else if (kpiId === 'financialProgress') {
      title = 'Synthèse Financière';
      summary = (
        <div className="flex gap-8 mb-6 bg-slate-50 dark:bg-dark-bg p-4 rounded-lg border-[1.5px] border-slate-100 dark:border-dark-border">
           <div>
              <p className="text-sm text-slate-500 dark:text-dark-text-disabled">Avancement Financier</p>
              <p className="font-bold text-indigo-700 dark:text-indigo-400 text-lg">{data.financialProgress.toFixed(2)} %</p>
           </div>
        </div>
      );
      
      listData = [{
          cAmt: data.totalContractAmount,
          eAmt: data.totalExecutedAmount,
          rAmt: data.totalRemainingAmount,
          prog: data.financialProgress
      }];

      columns = (
        <>
          <SortableHeader label="Montant Marché" sortKey="cAmt" />
          <SortableHeader label="Montant Exécuté" sortKey="eAmt" align="right" />
          <SortableHeader label="Montant Restant" sortKey="rAmt" align="right" />
          <SortableHeader label="Avancement Financier %" sortKey="prog" align="right" />
        </>
      );

      renderRow = (item, idx) => (
        <tr key={idx} className="hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50">
          <td className="px-4 py-3 font-medium text-slate-900 dark:text-dark-text-primary">{formatMoney(item.cAmt)}</td>
          <td className="px-4 py-3 text-right font-semibold text-blue-600 dark:text-blue-500">{formatMoney(item.eAmt)}</td>
          <td className="px-4 py-3 text-right font-semibold text-amber-600 dark:text-amber-500">{formatMoney(item.rAmt)}</td>
          <td className="px-4 py-3 text-right font-bold text-indigo-700 dark:text-indigo-400">{item.prog.toFixed(2)} %</td>
        </tr>
      );
  } else if (kpiId === 'delayedTasks' || kpiId === 'completedTasks' || kpiId === 'inProgressTasks') {
      const nowTime = new Date().getTime();
      let filterFn = (t: any) => true;
      if (kpiId === 'delayedTasks') {
         title = 'Tâches en Retard';
         filterFn = (t: any) => {
            const p = t.progress || 0;
            const endDate = new Date(t.endDate || t.end).getTime();
            let isDelayed = p < 100 && endDate < nowTime;
            const proj = data?.targetProjects?.find((p: any) => p.id === t.projectId);
            if (isDelayed && proj?.suspensionDate && !proj?.resumptionDate) {
               const susTime = new Date(proj.suspensionDate).getTime();
               if (endDate >= susTime) isDelayed = false;
            }
            return isDelayed;
         };
      } else if (kpiId === 'completedTasks') {
         title = 'Tâches Terminées';
         filterFn = (t: any) => (t.progress || 0) === 100;
      } else if (kpiId === 'inProgressTasks') {
         title = 'Tâches en Cours';
         filterFn = (t: any) => {
             const prog = t.progress || 0;
             return prog > 0 && prog < 100;
         };
      }

      listData = (data.tasks?.list || []).filter(filterFn).map((t: any) => {
         const delayDays = Math.max(0, Math.ceil((nowTime - new Date(t.endDate || t.end).getTime()) / (1000 * 3600 * 24)));
         return { ...t, delayDays };
      });

      summary = (
        <div className="flex gap-8 mb-6 bg-slate-50 dark:bg-dark-bg p-4 rounded-lg border-[1.5px] border-slate-100 dark:border-dark-border">
           <div>
              <p className="text-sm text-slate-500 dark:text-dark-text-disabled">Total</p>
              <p className="font-bold text-slate-900 dark:text-dark-text-primary text-lg">{listData.length} Tâches</p>
           </div>
        </div>
      );
      
      columns = (
        <>
          <SortableHeader label="Tâche" sortKey="name" />
          <SortableHeader label="Début Prévu" sortKey="start" />
          <SortableHeader label="Fin Prévue" sortKey="end" />
          <SortableHeader label="Avancement Réel" sortKey="progress" align="right" />
          {kpiId === 'delayedTasks' && <SortableHeader label="Retard (Jours)" sortKey="delayDays" align="right" />}
          <SortableHeader label="Statut" sortKey="status" />
        </>
      );

      renderRow = (item, idx) => (
        <tr key={idx} className="hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50">
          <td className="px-4 py-3 font-medium text-slate-900 dark:text-dark-text-primary">{item.name}</td>
          <td className="px-4 py-3 text-slate-600 dark:text-dark-text-disabled">{(item.startDate || item.start) ? format(new Date(item.startDate || item.start), 'dd/MM/yyyy') : '-'}</td>
          <td className="px-4 py-3 text-slate-600 dark:text-dark-text-disabled">{(item.endDate || item.end) ? format(new Date(item.endDate || item.end), 'dd/MM/yyyy') : '-'}</td>
          <td className="px-4 py-3 text-right font-semibold">{Number(item.progress || 0).toFixed(2)} %</td>
          {kpiId === 'delayedTasks' && <td className="px-4 py-3 text-right font-bold text-red-600 dark:text-red-500">+{item.delayDays} j</td>}
          <td className="px-4 py-3">
              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${kpiId === 'delayedTasks' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : kpiId === 'completedTasks' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400'}`}>
                 {kpiId === 'delayedTasks' ? 'En retard' : kpiId === 'completedTasks' ? 'Terminée' : 'En cours'}
              </span>
          </td>
        </tr>
      );
  } else if (kpiId === 'avgWorkers') {
      title = 'Effectifs Journaliers (Moyenne)';
      
      listData = (data.allReports || []).map((r: any) => {
         const w = Number(r.computedWorkers || 0);
         const f = Number(r.computedForemen || 0);
         const e = Number(r.computedEngineers || 0);
         const t = Number(r.computedTechnicians || 0);
         const tot = Number(r.totalWorkers || 0);
         return { ...r, w, f, e, t, tot, ts: new Date(r.date || 0).getTime() };
      });
      
      columns = (
        <>
          <SortableHeader label="Date du rapport" sortKey="ts" />
          <SortableHeader label="Ouvriers" sortKey="w" align="right" />
          <SortableHeader label="Ingénieurs" sortKey="e" align="right" />
          <SortableHeader label="Techniciens" sortKey="t" align="right" />
          <SortableHeader label="Chefs d'équipe" sortKey="f" align="right" />
          <SortableHeader label="Total" sortKey="tot" align="right" />
        </>
      );

      renderRow = (item, idx) => (
        <tr key={idx} className="hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50">
          <td className="px-4 py-3 font-medium text-slate-900 dark:text-dark-text-primary">{item.date ? format(new Date(item.date), 'dd/MM/yyyy') : '-'}</td>
          <td className="px-4 py-3 text-right">{item.w}</td>
          <td className="px-4 py-3 text-right">{item.e}</td>
          <td className="px-4 py-3 text-right">{item.t}</td>
          <td className="px-4 py-3 text-right">{item.f}</td>
          <td className="px-4 py-3 text-right font-bold">{item.tot}</td>
        </tr>
      );
  } else if (kpiId === 'healthScore') {
      title = 'Score de Santé Projet';
      
      const pScore = data.tasks?.list?.length > 0 ? (1 - ((data.tasks.delayed || 0) / data.tasks.list.length)) * 100 : 100;
      
      summary = (
        <div className="flex gap-8 mb-6 bg-slate-50 dark:bg-dark-bg p-4 rounded-lg border-[1.5px] border-slate-100 dark:border-dark-border">
           <div>
              <p className="text-sm text-slate-500 dark:text-dark-text-disabled">Score Global</p>
              <p className="font-bold text-slate-900 dark:text-dark-text-primary text-lg">{data.healthScore} / 100</p>
           </div>
        </div>
      );

      listData = [
          { comp: 'Score de Planning (Retards)', score: pScore, reason: pScore < 80 ? 'Le projet présente des retards importants sur les tâches.' : 'Le planning est bien respecté globalement.' },
          { comp: 'Avancement Physique', score: data.totalPhysicalProgress || 0, reason: "Base d'avancement physique cumulé." },
          { comp: 'Avancement Financier', score: data.financialProgress || 0, reason: "L'exécution budgétaire est en cours." }
      ];
      
      columns = (
        <>
          <SortableHeader label="Composante" sortKey="comp" />
          <SortableHeader label="Score Partiel" sortKey="score" align="right" />
          <SortableHeader label="Analyse Automatique" sortKey="reason" />
        </>
      );

      renderRow = (item, idx) => (
        <tr key={idx} className="hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50">
          <td className="px-4 py-3 font-medium text-slate-900 dark:text-dark-text-primary">{item.comp}</td>
          <td className="px-4 py-3 text-right font-semibold">{item.score.toFixed(0)}/100</td>
          <td className="px-4 py-3 text-slate-600 dark:text-dark-text-disabled">{item.reason}</td>
        </tr>
      );
  }

  // Handle Search & Sort - conditionally executed inside useMemo
  // Only use hooks outside of conditional returns? 
  // YES! The 'if (!isOpen)' is AT THE TOP. We cannot use hooks after it.
  // We should either move the hooks above 'if (!isOpen)' OR do not use hooks here.
  // Wait, I already removed 'useMemo', I can just do this purely synchronously.

  let processedData = [...listData]; 
  
  if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      processedData = processedData.filter(item => 
         Object.values(item).some(val => 
             String(val).toLowerCase().includes(lowerSearch)
         )
      );
  }
  
  if (sortConfig) {
      processedData.sort((a, b) => {
          if (a[sortConfig.key] < b[sortConfig.key]) {
              return sortConfig.direction === 'asc' ? -1 : 1;
          }
          if (a[sortConfig.key] > b[sortConfig.key]) {
              return sortConfig.direction === 'asc' ? 1 : -1;
          }
          return 0;
      });
  }

  const isFinancialKPI = ['contractAmount', 'executedAmount', 'remainingAmount'].includes(kpiId);

  if (!content) {
    content = (
      <div className="flex flex-col">
        <table id="modal-table" className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-dark-bg text-slate-600 dark:text-dark-text-disabled border-b border-slate-200 dark:border-dark-border">
            <tr>
              {columns}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-dark-border">
            {processedData.length > 0 ? processedData.map((item, idx) => renderRow(item, idx)) : (
                <tr>
                   <td colSpan={10} className="px-4 py-8 text-center text-slate-500 dark:text-dark-text-disabled">Aucune donnée trouvée.</td>
                </tr>
            )}
          </tbody>
        </table>
        {kpiId === "avgWorkers" && (
          <div className="mt-6 bg-slate-50 dark:bg-dark-bg p-6 border-t border-slate-200 dark:border-dark-border flex flex-col items-center justify-center">
            <p className="text-sm text-slate-500 dark:text-dark-text-disabled uppercase tracking-widest font-semibold mb-2">Moyenne Effectifs Journaliers</p>
            <p className="text-4xl font-black text-slate-900 dark:text-dark-text-primary">{data.workers?.avg || 0}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-slate-900/50 dark:bg-dark-bg/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:p-0 print:bg-white dark:bg-dark-surface print:static print:inset-auto print:block">
      <div className={`theme-dialog w-full max-h-[90vh] flex flex-col print:shadow-none print:w-full print:max-h-none print:block ${isFinancialKPI ? 'max-w-4xl' : 'max-w-6xl'}`}>
        
        {/* Header - Only show if it's not a simple financial card */}
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 border-b border-slate-100 dark:border-dark-border print:hidden gap-4 shrink-0">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">{title}</h2>
            {!isFinancialKPI && (
              <div className="text-sm text-slate-500 dark:text-dark-text-disabled flex flex-wrap gap-4 mt-1">
                 <span className="font-medium text-blue-700 dark:text-blue-400">Projet: {projectName}</span>
                 <span>Contrat: {contractNumber}</span>
                 <span>Période: {periodLabel}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            {!isFinancialKPI && (
              <>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-text-placeholder" />
                  <input type="text" placeholder="Rechercher..." className="pl-9 pr-4 py-2 bg-slate-50 dark:bg-dark-input border-[1.5px] border-slate-200 dark:border-dark-border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-48 sm:w-64" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
                <button onClick={handlePrint} className="p-2 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border text-slate-600 dark:text-dark-text-disabled rounded-lg hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors " title="Imprimer / PDF"><Printer className="w-4 h-4" /></button>
                <button onClick={handleExportExcel} className="p-2 bg-emerald-600 border border-emerald-600 text-white dark:text-dark-text-primary rounded-lg hover:bg-emerald-700 transition-colors  flex items-center gap-2" title="Exporter Excel"><FileSpreadsheet className="w-4 h-4" /> <span className="hidden sm:inline text-sm font-medium">Excel</span></button>
                <div className="w-px h-6 bg-slate-200 dark:bg-dark-border mx-1"></div>
              </>
            )}
            <button onClick={onClose} className="p-2 text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface rounded-lg transition-colors"><X className="w-5 h-5" /></button>
          </div>
        </div>


        {/* Print Header */}
        {/* Print Header */}
        <div className="hidden print:block p-6 border-b border-slate-200 dark:border-dark-border">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">CT</div>
              <span className="text-lg font-bold text-slate-900 dark:text-dark-text-primary">CivilTrack Pro</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-dark-text-primary uppercase tracking-tight mb-2">{title}</h1>
            <div className="text-sm text-slate-600 dark:text-dark-text-disabled font-medium space-y-1">
                <p>Projet: {projectName}</p>
                <p>N° Contrat: {contractNumber}</p>
                <p>Maître d'Ouvrage: {client}</p>
                <p>Période: {periodLabel}</p>
                <p>Date d'impression: {new Date().toLocaleDateString('fr-FR')}</p>
            </div>
        </div>
        {/* Content */}
        <div className="flex-1 overflow-auto p-6 print:overflow-visible print:p-4">
          {summary}
          <div className={`${isFinancialKPI ? '' : 'border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg'} overflow-hidden print:border-none`}>
            {content}
          </div>
        </div>
        
      </div>
    </div>
  );
}

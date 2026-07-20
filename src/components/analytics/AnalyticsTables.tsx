import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { handleIsolatedPrint } from '../../utils/printUtils';
import { Printer, CheckCircle2, Clock, AlertCircle, Circle } from 'lucide-react';

export function PlanningTable({ data }: { data: any }) {
  const { completed, inProgress, delayed, notStarted, total } = data.tasks;

  const statuses = [
    { label: 'Tâches Terminées', count: completed, icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-500', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
    { label: 'En Cours', count: inProgress, icon: Clock, color: 'text-blue-600 dark:text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/50' },
    { label: 'En Retard', count: delayed, icon: AlertCircle, color: 'text-red-600 dark:text-red-500', bg: 'bg-red-100 dark:bg-red-900/30' },
    { label: 'Non Démarrées', count: notStarted, icon: Circle, color: 'text-slate-600 dark:text-dark-text-disabled', bg: 'bg-slate-100 dark:bg-dark-surface' },
  ];

  return (
    <Card className=" border-[1.5px] border-slate-200 dark:border-dark-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">Statut du Planning</CardTitle>
        <button onClick={(e) => handleIsolatedPrint(e, 'section-planning')} className="print:hidden text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary p-1 transition-colors"><Printer className="w-4 h-4"/></button>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-4">
          {statuses.map((s, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg border-[1.5px] border-slate-100 dark:border-dark-border bg-slate-50 dark:bg-dark-bg">
               <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${s.bg} ${s.color}`}>
                     <s.icon className="w-5 h-5" />
                  </div>
                  <span className="font-medium text-slate-700 dark:text-dark-text-secondary">{s.label}</span>
               </div>
               <div className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">
                  {s.count} <span className="text-sm text-slate-400 dark:text-dark-text-placeholder font-normal">/ {total}</span>
               </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function BOQTable({ data }: { data: any }) {
  const items = data.boq.topContract.slice(0, 5); // Keep only top 5
  
  return (
    <Card className=" border-[1.5px] border-slate-200 dark:border-dark-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">Top 5 Articles BOQ (par Montant)</CardTitle>
        <button onClick={(e) => handleIsolatedPrint(e, 'section-boq')} className="print:hidden text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary p-1 transition-colors"><Printer className="w-4 h-4"/></button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-dark-bg border-b border-slate-200 dark:border-dark-border text-slate-500 dark:text-dark-text-disabled font-medium">
              <tr>
                <th className="px-4 py-3">N°</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">Montant Marché</th>
                <th className="px-4 py-3 text-right">Montant Exécuté</th>
                <th className="px-4 py-3 text-right">Progrès</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-dark-border">
              {items.length > 0 ? items.map((item: any, i: number) => {
                const c = (Number(item.qty)*Number(item.price)) || 0;
                const e = (Number(item.execQty)*Number(item.price)) || 0;
                const prog = c > 0 ? (e / c) * 100 : 0;
                
                return (
                  <tr key={i} className="hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50">
                    <td className="px-4 py-3 text-slate-500 dark:text-dark-text-disabled font-mono text-xs">{item.itemNumber || '-'}</td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-dark-text-primary truncate max-w-[200px]" title={item.desc}>{item.desc}</td>
                    <td className="px-4 py-3 text-right font-medium">{new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD', maximumFractionDigits: 0 }).format(c)}</td>
                    <td className="px-4 py-3 text-right text-blue-600 dark:text-blue-500 font-medium">{new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD', maximumFractionDigits: 0 }).format(e)}</td>
                    <td className="px-4 py-3 text-right">
                       <span className={`px-2 py-1 text-xs font-semibold rounded-full ${prog >= 100 ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400'}`}>
                          {prog.toFixed(2)} %
                       </span>
                    </td>
                  </tr>
                );
              }) : (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500 dark:text-dark-text-disabled">Aucune donnée BOQ</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

export function ObservationsList({ data }: { data: any }) {
  // Sort by date (latest first) is likely already done, but let's ensure it.
  const obs = [...data.observations].sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10);
  
  return (
    <Card className=" border-[1.5px] border-slate-200 dark:border-dark-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">Dernières Observations (Chantier)</CardTitle>
        <button onClick={(e) => handleIsolatedPrint(e, 'section-obs')} className="print:hidden text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary p-1 transition-colors"><Printer className="w-4 h-4"/></button>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        {obs.length > 0 ? obs.map((o: any, i: number) => (
          <div key={i} className="flex gap-3 pb-4 border-b border-slate-100 dark:border-dark-border last:border-0 last:pb-0">
            <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${o.type === 'Issue' ? 'bg-red-50 dark:bg-red-900/300' : o.type === 'Safety' ? 'bg-amber-50 dark:bg-amber-900/300' : 'bg-blue-50 dark:bg-blue-900/300'}`} />
            <div>
              <p className="text-sm text-slate-700 dark:text-dark-text-secondary">{o.text}</p>
              <span className="text-[10px] font-medium text-slate-400 dark:text-dark-text-placeholder mt-1 block">{new Date(o.date).toLocaleDateString('fr-FR')} - Type: {o.type || 'Observation'}</span>
            </div>
          </div>
        )) : (
          <p className="text-sm text-slate-500 dark:text-dark-text-disabled italic text-center py-4">Aucune observation enregistrée.</p>
        )}
      </CardContent>
    </Card>
  );
}

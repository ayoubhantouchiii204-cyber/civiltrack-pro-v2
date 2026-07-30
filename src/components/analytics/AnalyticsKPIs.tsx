import React from 'react';
import { Card, CardContent } from '../../components/ui/card';
import { TrendingUp, AlertCircle, CheckCircle2, Clock, DollarSign, Percent, HardHat, HeartPulse } from 'lucide-react';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';

export function KPIDashboard({ data, onKpiClick }: { data: any, onKpiClick?: (id: string) => void }) {
  const formatMoney = (v: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD', maximumFractionDigits: 0 }).format(v);
  
  const kpis = [
    { id: 'contractAmount', title: 'Montant Marché', value: formatMoney(data.totalContractAmount), icon: DollarSign, color: 'text-slate-700 dark:text-dark-text-secondary', bg: 'bg-slate-100 dark:bg-dark-surface' },
    { id: 'executedAmount', title: 'Montant Exécuté', value: formatMoney(data.totalExecutedAmount), icon: TrendingUp, color: 'text-blue-700 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-900/50' },
    { id: 'remainingAmount', title: 'Montant Restant', value: formatMoney(data.totalRemainingAmount), icon: Clock, color: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-900/30' },
    { id: 'physicalProgress', title: 'Avancement Physique', value: `${data.totalPhysicalProgress.toFixed(2)} %`, icon: Percent, color: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
    { id: 'financialProgress', title: 'Avancement Financier', value: `${data.financialProgress.toFixed(2)} %`, icon: Percent, color: 'text-indigo-700 dark:text-indigo-400', bg: 'bg-indigo-100 dark:bg-indigo-900/30' },
    { id: 'completedTasks', title: 'Tâches Terminées', value: data.tasks.completed, icon: CheckCircle2, color: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
    { id: 'inProgressTasks', title: 'Tâches en Cours', value: data.tasks.inProgress, icon: Clock, color: 'text-blue-700 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-900/50' },
    { id: 'delayedTasks', title: 'Tâches en Retard', value: data.tasks.delayed, icon: AlertCircle, color: 'text-red-700 dark:text-red-400', bg: 'bg-red-100 dark:bg-red-900/30' },
    { id: 'avgWorkers', title: 'Ouvriers (Moyenne)', value: data.workers.avg, icon: HardHat, color: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-900/30' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {kpis.map((kpi, index) => (
        <Card 
          key={index}
          id={`kpi-${kpi.id}`}
          className=" border-[1.5px] border-slate-200 dark:border-dark-border cursor-pointer hover:border-blue-400 hover: transition-all"
          onClick={() => onKpiClick && onKpiClick(kpi.id)}
        >
          <CardContent className="p-4 flex items-center gap-4">
            <div className={cn("p-3 rounded-lg flex-shrink-0", kpi.bg, kpi.color)}>
              <kpi.icon className="w-5 h-5" />
            </div>
            <div className="overflow-hidden">
              <p className="text-[10px] font-medium text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider truncate" title={kpi.title}>{kpi.title}</p>
              <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mt-0.5 truncate" title={kpi.value.toString()}>{kpi.value}</h3>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function HealthScore({ data, onKpiClick }: { data: any, onKpiClick?: (id: string) => void }) {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-600 dark:text-emerald-500';
    if (score >= 75) return 'text-green-500';
    if (score >= 60) return 'text-amber-500';
    return 'text-red-600 dark:text-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 90) return 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800';
    if (score >= 75) return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
    if (score >= 60) return 'bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800';
    return 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800';
  };

  return (
    <Card 
        className={cn(" border cursor-pointer hover: hover:ring-2 hover:ring-blue-200 transition-all", getScoreBg(data.healthScore))}
        onClick={() => onKpiClick && onKpiClick('healthScore')}
    >
      <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between text-center md:text-left">
        <div className="flex items-center gap-6">
            <HeartPulse className={cn("w-16 h-16 shrink-0", getScoreColor(data.healthScore))} />
            <div>
                <h3 className="text-sm font-medium text-slate-600 dark:text-dark-text-disabled uppercase tracking-wider mb-1">Score de Santé Projet</h3>
                <div className="flex items-baseline gap-2">
                    <div className={cn("text-5xl font-black", getScoreColor(data.healthScore))}>
                        {data.healthScore}
                    </div>
                    <span className="text-2xl text-slate-400 dark:text-dark-text-placeholder font-medium">/ 100</span>
                </div>
            </div>
        </div>
        <div className="mt-4 md:mt-0">
             <p className="text-sm font-bold text-slate-700 dark:text-dark-text-secondary uppercase px-6 py-3 bg-white/80 dark:bg-dark-surface/80 rounded-xl  border-[1.5px] border-slate-100 dark:border-dark-border">
                Statut: {data.healthStatus === 'Green' ? 'Excellent' : data.healthStatus === 'Light Green' ? 'Bon' : data.healthStatus === 'Orange' ? 'Moyen' : 'Critique'}
            </p>
        </div>
      </CardContent>
    </Card>
  );
}

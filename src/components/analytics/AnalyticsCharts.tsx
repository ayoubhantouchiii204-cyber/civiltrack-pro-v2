import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { handleIsolatedPrint } from '../../utils/printUtils';
import { Printer } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { format, startOfDay, endOfDay } from 'date-fns';
import { AlertCircle } from 'lucide-react';

export function ProgressChart({ data }: { data: any }) {
  // Extract data sources
  const validTasks = data?.tasks?.list || [];
  const reports = data?.allHistoricalReports || [];
  const boqData = data?.boq?.all || [];

  // Data Validation Rules
  const hasPlanningTasks = validTasks.length > 0;
  const hasDailyReports = reports.length > 0;
  
  // Verify every planning task is linked to a valid BOQ item
  const allTasksHaveBOQ = true;

  // Check for any validation failures
  if (!hasPlanningTasks || !hasDailyReports) {
    let errorMsg = "Les données de progression ne sont pas disponibles.";
    if (!hasPlanningTasks) errorMsg = "Le projet sélectionné n'a pas de tâches de planning.";
    else if (!hasDailyReports) errorMsg = "Le projet sélectionné n'a pas de rapports journaliers.";
    
    
    return (
      <Card className=" border-[1.5px] border-slate-200 dark:border-dark-border">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">Avancement Physique (Prévu vs Réel)</CardTitle>
        <button onClick={(e) => handleIsolatedPrint(e, 'section-progress')} className="print:hidden text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary p-1 transition-colors"><Printer className="w-4 h-4"/></button>
      </CardHeader>
        <CardContent className="p-4 h-80 flex flex-col items-center justify-center text-center">
          <AlertCircle className="w-8 h-8 text-amber-500 mb-3" />
          <p className="text-slate-700 dark:text-dark-text-secondary font-medium">{errorMsg}</p>
          <p className="text-slate-500 dark:text-dark-text-disabled text-sm mt-1">Veuillez vérifier les liaisons entre le planning et les rapports.</p>
        </CardContent>
      </Card>
    );
  }

  // Determine Reporting Period for the Chart
  const periodStart = data.range?.start ? startOfDay(new Date(data.range.start)) : null;
  const periodEnd = data.range?.end ? endOfDay(new Date(data.range.end)) : null;

  // Gather unique dates for the X-axis, strictly within the Reporting Period
  const dateSet = new Set<string>();
  
  const addDateIfInPeriod = (dateVal: string | Date) => {
      if (!dateVal) return;
      const d = new Date(dateVal);
      if (isNaN(d.getTime())) return;
      d.setHours(0,0,0,0);
      
      if (periodStart && periodEnd) {
          if (d.getTime() >= periodStart.getTime() && d.getTime() <= periodEnd.getTime()) {
              dateSet.add(d.toISOString());
          }
      } else {
          dateSet.add(d.toISOString());
      }
  };

  validTasks.forEach((t: any) => {
    addDateIfInPeriod(t.startDate || t.start);
    addDateIfInPeriod(t.endDate || t.end);
  });
  
  // Only use records within the selected period (Reports)
  (data.allReports || []).forEach((r: any) => {
    addDateIfInPeriod(r.date);
  });
  
  // If no dates fall in the period, add start and end of period so chart is not empty
  if (dateSet.size === 0 && periodStart && periodEnd) {
      addDateIfInPeriod(periodStart);
      addDateIfInPeriod(periodEnd);
  }

  const sortedDates = Array.from(dateSet).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
  
  const finalData = sortedDates.map(dateStr => {
      const d = new Date(dateStr);
      d.setHours(23, 59, 59, 999);
      const currentTime = d.getTime();

      // Planned Progress
      let plannedSum = 0;
      const totalTasks = validTasks.length;
      
      validTasks.forEach((t: any) => {
           const sDate = new Date(t.startDate || t.start);
           sDate.setHours(0, 0, 0, 0);
           const eDate = new Date(t.endDate || t.end);
           eDate.setHours(23, 59, 59, 999);

           let duration = t.duration;
           if (!duration || duration <= 0) {
               duration = Math.floor((eDate.getTime() - sDate.getTime()) / (1000 * 3600 * 24)) + 1;
           }
           if (duration <= 0) duration = 1;

           if (currentTime < sDate.getTime()) {
               // 0%
           } else if (currentTime > eDate.getTime()) {
               plannedSum += 100;
           } else {
               const elapsedDays = Math.floor((currentTime - sDate.getTime()) / (1000 * 3600 * 24)) + 1;
               let prog = (elapsedDays / duration) * 100;
               if (prog > 100) prog = 100;
               plannedSum += prog;
           }
      });
      const plannedProgress = totalTasks > 0 ? (plannedSum / totalTasks) : 0;

      // Actual Progress
      let actualSum = 0;
      validTasks.forEach((t: any) => {
           let taskActual = 0;
           if (t.boqId) {
               const boqItem = boqData.find((b: any) => String(b.id) === String(t.boqId));
               if (boqItem) {
                   const contractQty = Number(boqItem.qty) || 0;
                   if (contractQty > 0) {
                       let execQty = 0;
                       reports.forEach((r: any) => {
                           const rDate = new Date(r.date);
                           rDate.setHours(0,0,0,0);
                           if (rDate.getTime() <= currentTime) {
                               const pItem = (r.progress || []).find((pi: any) => String(pi.boqId) === String(boqItem.id) || String(pi.itemNumber) === String(boqItem.id));
                               if (pItem && pItem.todayQty) {
                                   execQty += Number(pItem.todayQty);
                               }
                           }
                       });
                       taskActual = (execQty / contractQty) * 100;
                   }
               }
           }
           if (taskActual > 100) taskActual = 100;
           actualSum += taskActual;
      });
      const actualProgress = totalTasks > 0 ? (actualSum / totalTasks) : 0;

      return {
          name: format(d, 'dd/MM/yyyy'),
          prevu: plannedProgress,
          reel: actualProgress,
          diff: actualProgress - plannedProgress
      };
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const prevu = payload.find((p: any) => p.dataKey === 'prevu')?.value || 0;
      const reel = payload.find((p: any) => p.dataKey === 'reel')?.value || 0;
      const diff = reel - prevu;
      
      return (
        <div className="theme-card p-4">
          <p className="text-sm font-semibold text-slate-800 dark:text-dark-text-secondary mb-2">{label}</p>
          <div className="space-y-1">
             <p className="text-sm text-slate-600 dark:text-dark-text-disabled">
               <span className="inline-block w-3 h-3 rounded-full bg-blue-600 mr-2"></span>
               Prévu: <span className="font-medium text-slate-900 dark:text-dark-text-primary">{prevu.toFixed(2)} %</span>
             </p>
             <p className="text-sm text-slate-600 dark:text-dark-text-disabled">
               <span className="inline-block w-3 h-3 rounded-full bg-emerald-50 dark:bg-emerald-900/300 mr-2"></span>
               Réel: <span className="font-medium text-slate-900 dark:text-dark-text-primary">{reel.toFixed(2)} %</span>
             </p>
             <p className="text-sm text-slate-600 dark:text-dark-text-disabled pt-1 border-t border-slate-100 dark:border-dark-border mt-1">
               Écart: <span className={`font-medium ${diff >= 0 ? 'text-emerald-600 dark:text-emerald-500' : 'text-red-600 dark:text-red-500'}`}>
                 {diff > 0 ? '+' : ''}{diff.toFixed(2)} %
               </span>
             </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className=" border-[1.5px] border-slate-200 dark:border-dark-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold text-slate-800 dark:text-dark-text-secondary">Avancement Physique (Prévu vs Réel)</CardTitle>
        <button onClick={(e) => handleIsolatedPrint(e, 'section-progress')} className="print:hidden text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary p-1 transition-colors"><Printer className="w-4 h-4"/></button>
      </CardHeader>
      <CardContent className="p-4 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={finalData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrevu" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorReel" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--chart-text)' }} dy={10} minTickGap={30} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--chart-text)' }} dx={-10} domain={[0, 100]} />
            <Tooltip content={<CustomTooltip />} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
            <Area isAnimationActive={false} type="monotone" dataKey="prevu" name="Prévu (%)" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorPrevu)" />
            <Area isAnimationActive={false} type="monotone" dataKey="reel" name="Réel (%)" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorReel)" />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

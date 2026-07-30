import { useState, useEffect } from 'react';
import { isWithinInterval, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, format } from 'date-fns';

export type PeriodType = 'today' | 'week' | 'month' | 'year' | 'custom';

export interface DateRange {
  start: Date;
  end: Date;
}

export function useAnalyticsData(projectId: number | 'all', period: PeriodType, customRange?: DateRange) {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const fetchData = () => {
      try {
        const projectsRaw = localStorage.getItem('civiltrack_projects');
        const projects = projectsRaw ? JSON.parse(projectsRaw) : [];

        if (projects.length === 0) {
          if (isMounted) {
            setData(null);
            setIsLoading(false);
          }
          return;
        }

        const targetProjects = projectId === 'all' ? projects : projects.filter((p: any) => String(p.id) === String(projectId));

        if (targetProjects.length === 0) {
          if (isMounted) {
            setData(null);
            setIsLoading(false);
          }
          return;
        }

        // Determine date range
        const now = new Date();
        let range: DateRange;
        switch (period) {
          case 'today':
            range = { start: startOfDay(now), end: endOfDay(now) };
            break;
          case 'week':
            range = { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
            break;
          case 'month':
            range = { start: startOfMonth(now), end: endOfMonth(now) };
            break;
          case 'year':
            range = { start: startOfYear(now), end: endOfYear(now) };
            break;
          case 'custom':
            range = customRange || { start: startOfMonth(now), end: endOfMonth(now) };
            break;
          default:
            range = { start: startOfMonth(now), end: endOfMonth(now) };
        }

        // Aggregate data
        let totalContractAmount = 0;
        let totalExecutedAmount = 0;
        
        let boqItems: any[] = [];
        let allTasks: any[] = [];
        let allDailyReports: any[] = [];

        targetProjects.forEach((p: any) => {
          const pId = p.id;
          
          if (p.boqFile && Array.isArray(p.boqFile.parsedData)) {
            boqItems = [...boqItems, ...p.boqFile.parsedData.map((item: any) => ({ ...item, projectId: pId, projectName: p.name }))];
          }

          if (Array.isArray(p.planningTasks)) {
            allTasks = [...allTasks, ...p.planningTasks.map((t: any) => ({ ...t, projectId: pId, projectName: p.name }))];
          }

          if (Array.isArray(p.dailyReports)) {
            allDailyReports = [...allDailyReports, ...p.dailyReports.map((d: any) => ({ ...d, projectId: pId, projectName: p.name }))];
          }
        });

        // Compute BOQ financials
        boqItems.forEach(item => {
          const qty = Number(item.qty) || 0;
          const price = Number(item.price) || 0;
          const execQty = Number(item.execQty) || 0;
          totalContractAmount += qty * price;
          totalExecutedAmount += execQty * price;
        });

        const totalRemainingAmount = Math.max(0, totalContractAmount - totalExecutedAmount);
        const financialProgress = totalContractAmount > 0 ? (totalExecutedAmount / totalContractAmount) * 100 : 0;

        // Filter daily reports by period
        const periodReports = allDailyReports.filter(r => {
          try {
            if (!r.date) return false;
            const parts = r.date.split('-');
            if (parts.length === 3) {
               const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
               return isWithinInterval(dateObj, range);
            }
            const d = new Date(r.date);
            return isWithinInterval(d, range);
          } catch(e) { return false; }
        });

        // Compute Workers, Equipment, Materials, Weather
        let totalWorkers = 0;
        let maxWorkers = 0;
        let minWorkers = Infinity;
        let workerHistory: any[] = [];
        
        let weatherStats = { sunny: 0, cloudy: 0, rainy: 0, windy: 0, storm: 0 };
        let observationsList: any[] = [];
        let photosList: any[] = [];
        let materialsMap = new Map();
        let equipmentMap = new Map();

        periodReports.forEach(r => {
          let wCount = 0;
          let fCount = 0;
          let eCount = 0;
          let tCount = 0;
          
          if (Array.isArray(r.labor)) {
             r.labor.forEach((l) => {
                const num = Number(l.workers) || 0;
                const title = (l.jobTitle || '').toLowerCase();
                if (title.includes('ingénieur') || title.includes('ingenieur') || title.includes('engineer')) eCount += num;
                else if (title.includes('technicien') || title.includes('technician')) tCount += num;
                else if (title.includes('chef') || title.includes('foreman')) fCount += num;
                else wCount += num;
             });
          }
          
          const workers = wCount + fCount + eCount + tCount;
          r.computedWorkers = wCount;
          r.computedForemen = fCount;
          r.computedEngineers = eCount;
          r.computedTechnicians = tCount;
          r.totalWorkers = workers;

          totalWorkers += workers;
          if (workers > maxWorkers) maxWorkers = workers;
          if (workers < minWorkers) minWorkers = workers;
          
          if (r.date && workers > 0) {
             workerHistory.push({ date: r.date, workers });
          }

          const w = (r.weather || '').toLowerCase();
          if (w.includes('soleil') || w.includes('ensoleillé') || w.includes('sunny') || w.includes('dégagé')) weatherStats.sunny++;
          else if (w.includes('nuage') || w.includes('couvert') || w.includes('cloudy')) weatherStats.cloudy++;
          else if (w.includes('pluie') || w.includes('rainy') || w.includes('pluvieux')) weatherStats.rainy++;
          else if (w.includes('vent') || w.includes('windy')) weatherStats.windy++;
          else if (w.includes('tempête') || w.includes('orage') || w.includes('storm')) weatherStats.storm++;
          else weatherStats.sunny++; // default

          if (r.observations) observationsList.push({ date: r.date, reportId: r.id, text: r.observations });
          if (r.issues) observationsList.push({ date: r.date, reportId: r.id, text: r.issues, type: 'Issue' });
          if (r.safety) observationsList.push({ date: r.date, reportId: r.id, text: r.safety, type: 'Safety' });

          if (r.photos && Array.isArray(r.photos)) {
            photosList = [...photosList, ...r.photos.map((p: any) => ({ ...p, date: r.date, reportId: r.id, projectId: r.projectId, projectName: r.projectName }))];
          }

          if (r.materials && Array.isArray(r.materials)) {
            r.materials.forEach((m: any) => {
               if (!m.name) return;
               const existing = materialsMap.get(m.name) || { name: m.name, qty: 0, unit: m.unit };
               existing.qty += Number(m.qty || 0);
               materialsMap.set(m.name, existing);
            });
          }

          if (r.equipment && Array.isArray(r.equipment)) {
            r.equipment.forEach((e: any) => {
               if (!e.name) return;
               const existing = equipmentMap.get(e.name) || { name: e.name, hours: 0, status: e.status || 'Active' };
               existing.hours += Number(e.hours || 0);
               equipmentMap.set(e.name, existing);
            });
          }
        });

        if (minWorkers === Infinity) minWorkers = 0;
        const avgWorkers = periodReports.length > 0 ? Math.round(totalWorkers / periodReports.length) : 0;

        // Planning Analysis
        let completedTasks = 0;
        let inProgressTasks = 0;
        let notStartedTasks = 0;
        let delayedTasks = 0;
        let totalTaskProgress = 0;
        let totalPhysicalProgress = 0;

        const nowTime = new Date().getTime();

        allTasks.forEach(t => {
           const prog = Number(t.progress) || 0;
           totalTaskProgress += prog;
           
           if (prog === 100) completedTasks++;
           else if (prog === 0) notStartedTasks++;
           else inProgressTasks++;

           // Check delay
           const end = new Date(t.endDate || t.end).getTime();
           let isDelayed = prog < 100 && end < nowTime;
           const proj = targetProjects.find((p: any) => p.id === t.projectId);
           if (isDelayed && proj?.suspensionDate && !proj?.resumptionDate) {
               const susTime = new Date(proj.suspensionDate).getTime();
               if (end >= susTime) isDelayed = false;
           }
           if (isDelayed) {
              delayedTasks++;
           }
        });

        if (allTasks.length > 0) {
           totalPhysicalProgress = totalTaskProgress / allTasks.length;
        }

        // Monthly Financials from Reports (if we want to build a chart)
        const monthlyFinanceMap = new Map();
        periodReports.forEach(r => {
           let rDate = new Date(r.date);
           if (r.date) {
             const parts = r.date.split('-');
             if (parts.length === 3) {
               rDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
             }
           }
           const month = format(rDate, 'MMM yyyy');
           let dayAmount = 0;
           if (r.progress && Array.isArray(r.progress)) {
             r.progress.forEach((p: any) => {
                const qty = Number(p.todayQty) || 0;
                const boqItem = boqItems.find(b => String(b.id) === String(p.itemNumber) && String(b.projectId) === String(r.projectId));
                if (boqItem) {
                  dayAmount += qty * (Number(boqItem.price) || 0);
                }
             });
           }
           monthlyFinanceMap.set(month, (monthlyFinanceMap.get(month) || 0) + dayAmount);
        });

        const monthlyFinancials = Array.from(monthlyFinanceMap.entries()).map(([month, amount]) => ({ month, amount }));

        // Health Score Calculation
        const planningScore = allTasks.length > 0 ? (1 - (delayedTasks / allTasks.length)) * 100 : 100;
        const criticalDelayScore = planningScore; // simplified
        const healthScore = Math.round((planningScore * 0.4) + (totalPhysicalProgress * 0.3) + (financialProgress * 0.2) + (criticalDelayScore * 0.1));

        let healthStatus = 'Red';
        if (healthScore >= 90) healthStatus = 'Green';
        else if (healthScore >= 75) healthStatus = 'Light Green';
        else if (healthScore >= 60) healthStatus = 'Orange';

        // Insights Generation
        const insights = [];
        if (delayedTasks > 0) insights.push(`Il y a ${delayedTasks} tâches en retard sur le planning prévu.`);
        if (healthScore >= 90) insights.push("Le projet affiche une excellente santé globale.");
        if (financialProgress > totalPhysicalProgress + 10) insights.push("Attention: l'avancement financier dépasse l'avancement physique de manière significative.");
        if (avgWorkers > 0) insights.push(`La mobilisation moyenne sur la période est de ${avgWorkers} ouvriers/jour.`);
        if (periodReports.length === 0) insights.push("Aucun rapport journalier n'a été saisi sur cette période.");

        // BOQ Top Lists
        const sortedBoqByContract = [...boqItems].sort((a, b) => (Number(b.qty)*Number(b.price)) - (Number(a.qty)*Number(a.price))).slice(0, 10);
        const sortedBoqByExec = [...boqItems].sort((a, b) => (Number(b.execQty)*Number(b.price)) - (Number(a.execQty)*Number(a.price))).slice(0, 10);
        const sortedBoqRem = [...boqItems].map(item => {
           const c = Number(item.qty)*Number(item.price);
           const e = Number(item.execQty)*Number(item.price);
           return { ...item, remainingAmt: Math.max(0, c - e) };
        }).sort((a, b) => b.remainingAmt - a.remainingAmt).slice(0, 10);

        if (isMounted) {
          setData({
             targetProjects,
             range,
             totalContractAmount,
             totalExecutedAmount,
             totalRemainingAmount,
             financialProgress,
             totalPhysicalProgress,
             totalReports: periodReports.length,
             avgDailyProduction: periodReports.length > 0 ? totalExecutedAmount / periodReports.length : 0,
             tasks: { total: allTasks.length, completed: completedTasks, inProgress: inProgressTasks, notStarted: notStartedTasks, delayed: delayedTasks, list: allTasks },
             workers: { avg: avgWorkers, max: maxWorkers, min: minWorkers, history: workerHistory.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()) },
             weatherStats,
             materials: Array.from(materialsMap.values()),
             equipment: Array.from(equipmentMap.values()),
             observations: observationsList,
             photos: photosList,
             healthScore,
             healthStatus,
             insights,
             boq: { topContract: sortedBoqByContract, topExec: sortedBoqByExec, topRem: sortedBoqRem, all: boqItems }, allReports: periodReports, allHistoricalReports: allDailyReports,
             monthlyFinancials
          });
          setIsLoading(false);
        }
      } catch (err) {
        console.error("Analytics Error:", err);
        if (isMounted) {
            setData(null);
            setIsLoading(false);
        }
      }
    };

    // Show loading spinner briefly when filters change
    const timer = setTimeout(fetchData, 400);

    // Immediate refresh when projects are updated
    const handleProjectsUpdated = () => {
      fetchData();
    };
    window.addEventListener('projectsUpdated', handleProjectsUpdated);

    // Re-fetch periodically without triggering the full loading state
    const interval = setInterval(() => {
        try {
            fetchData();
        } catch(e) {}
    }, 5000);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      clearInterval(interval);
      window.removeEventListener('projectsUpdated', handleProjectsUpdated);
    };
  }, [projectId, period, customRange]);

  return { data, isLoading };
}

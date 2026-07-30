import { calculateRemainingDays } from "../utils/dateUtils";
import React, { forwardRef } from 'react';
import { Logo } from './Logo';
import { 
  CalendarDays, Clock, AlertTriangle, CheckCircle2, 
  FileText, Activity, Image as ImageIcon, FolderOpen, 
  PieChart, Users, Briefcase, Calendar, FileSpreadsheet
} from 'lucide-react';

export interface DashboardPrintProps {
  project: any;
  data: {
    physicalProgress: number;
    financialProgress: number;
    tasksInProgress: number;
    delayedTasks: number;
    openIncidents: number;
    latestReportDate: string;
    remainingDays: number;
    topActivities: any[];
    topUpcoming: any[];
    topAlerts: any[];
    topPhotos: any[];
    recentDocuments: any[];
  };
}

export const DashboardPrint = forwardRef<HTMLDivElement, DashboardPrintProps>(
  ({ project, data }, ref) => {
    if (!project) return null;
    const {
      physicalProgress,
      financialProgress,
      tasksInProgress,
      delayedTasks,
      openIncidents,
      latestReportDate,
      remainingDays,
      topActivities,
      topUpcoming,
      topAlerts,
      topPhotos,
      recentDocuments
    } = data;

    return (
      <div ref={ref} className="bg-white text-black p-8 max-w-[210mm] mx-auto min-h-screen box-border" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
        {/* Print Header */}
        <div className="mb-8 pb-4 border-b-2 border-slate-800">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <Logo className="w-8 h-8" />
              <h1 className="text-2xl font-bold text-slate-900">CivilTrack Pro</h1>
            </div>
            <div className="text-right text-sm text-slate-900">
              <p><strong>Date d'impression :</strong> {new Date().toLocaleDateString('fr-FR')}</p>
              <p><strong>Période :</strong> A ce jour</p>
            </div>
          </div>
          <h2 className="text-3xl font-black text-center mt-4 text-slate-900 uppercase tracking-tight">Tableau de Bord</h2>
          <div className="mt-6 flex justify-between text-sm text-slate-900">
            <p><strong>Projet :</strong> {project.name || project.title}</p>
            <p><strong>Contrat N° :</strong> {project.contractNumber || 'Non défini'}</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-4 gap-4" style={{ pageBreakInside: 'avoid' }}>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Activity className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Avancement</span>
              </div>
              <div className="mt-auto">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900">{physicalProgress.toFixed(1)}%</span>
                  <span className="text-xs font-medium text-slate-500">Physique</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                  <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${Math.min(100, physicalProgress)}%` }}></div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <PieChart className="w-4 h-4 text-emerald-600" />
                </div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Financier</span>
              </div>
              <div className="mt-auto">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900">{financialProgress.toFixed(1)}%</span>
                  <span className="text-xs font-medium text-slate-500">Consommé</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                  <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${Math.min(100, financialProgress)}%` }}></div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                  <Clock className="w-4 h-4 text-orange-600" />
                </div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Délais</span>
              </div>
              <div className="mt-auto">
                {(() => {
                  const { remainingDays: rd, isOverdue, hasStarted, overdueDays, isSuspended, suspensionDays } = calculateRemainingDays(project);
                  return (
                    <div className="flex items-baseline gap-2">
                      <span className={`text-2xl font-black ${isSuspended ? 'text-orange-600' : (isOverdue ? 'text-red-600' : (!hasStarted ? 'text-slate-600' : 'text-slate-900'))}`}>
                        {isSuspended ? suspensionDays : (isOverdue ? overdueDays : (!hasStarted ? '-' : rd))}
                      </span>
                      <span className={`text-xs font-medium ${isSuspended ? 'text-orange-600' : (isOverdue ? 'text-red-600' : (!hasStarted ? 'text-slate-600' : 'text-slate-500'))}`}>
                        {isSuspended ? 'Jours suspendu' : (isOverdue ? 'Jours de retard' : (!hasStarted ? 'Non démarré' : 'Jours restants'))}
                      </span>
                    </div>
                  );
                })()}
                <div className="text-xs font-bold text-orange-600 mt-2">{delayedTasks} tâches en retard</div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-purple-600" />
                </div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Qualité</span>
              </div>
              <div className="mt-auto">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900">{openIncidents}</span>
                  <span className="text-xs font-medium text-slate-500">Incidents ouverts</span>
                </div>
                <div className="text-xs font-medium text-slate-500 mt-2">Dernier rapport : {latestReportDate}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6" style={{ pageBreakInside: 'avoid' }}>
            {/* Critical Alerts */}
            <div className="p-6 rounded-xl border border-slate-200 bg-white">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                Alertes Critiques
              </h3>
              <div className="space-y-3">
                {topAlerts.length > 0 ? topAlerts.map((alert, i) => (
                  <div key={i} className={`p-3 rounded-lg border ${alert.bg} ${alert.border}`}>
                    <div className="flex items-start gap-3">
                      <alert.icon className={`w-5 h-5 mt-0.5 ${alert.color} shrink-0`} />
                      <div>
                        <p className={`text-sm font-bold ${alert.color}`}>{alert.title}</p>
                        <p className="text-xs font-medium text-slate-700 mt-0.5">{alert.desc}</p>
                        <p className="text-[10px] font-bold text-slate-500 mt-1">{alert.date}</p>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="p-4 rounded-lg border border-emerald-100 bg-emerald-50 flex flex-col items-center justify-center text-center">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                    <p className="text-sm font-bold text-emerald-700">Aucune alerte</p>
                    <p className="text-xs font-medium text-emerald-600 mt-1">Tous les indicateurs sont au vert.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Activities */}
            <div className="p-6 rounded-xl border border-slate-200 bg-white">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-500" />
                Activités Récentes
              </h3>
              <div className="relative">
                <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-slate-100"></div>
                <div className="space-y-4 relative">
                  {topActivities.length > 0 ? topActivities.map((act, i) => (
                    <div key={i} className="flex gap-4">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 bg-white border-2 border-white shadow-sm ring-1 ring-slate-100 z-10`}>
                        <act.icon className={`w-3.5 h-3.5 ${act.color}`} />
                      </div>
                      <div className="pt-0.5">
                        <p className="text-sm font-bold text-slate-900">{act.title}</p>
                        <p className="text-xs font-medium text-slate-500 mt-0.5">{act.desc}</p>
                        <p className="text-[10px] font-bold text-slate-400 mt-1">{act.date}</p>
                      </div>
                    </div>
                  )) : (
                    <p className="text-sm font-medium text-slate-500 ml-8">Aucune activité récente.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6" style={{ pageBreakInside: 'avoid' }}>
            {/* Upcoming Events */}
            <div className="p-6 rounded-xl border border-slate-200 bg-white">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                Événements à venir
              </h3>
              <div className="space-y-4">
                {topUpcoming.length > 0 ? topUpcoming.map((ev, i) => (
                  <div key={i} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{ev.title}</p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">{ev.date}</p>
                    </div>
                    <span className="text-[11px] font-bold px-2 py-1 bg-blue-50 text-blue-700 rounded-md shrink-0">
                      J-{ev.days}
                    </span>
                  </div>
                )) : (
                  <p className="text-sm font-medium text-slate-500">Aucun événement à court terme.</p>
                )}
              </div>
            </div>

            {/* Recent Documents */}
            <div className="p-6 rounded-xl border border-slate-200 bg-white">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-slate-500" />
                Derniers Documents
              </h3>
              <div className="space-y-3">
                {recentDocuments.length > 0 ? recentDocuments.map((doc, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{doc.name}</p>
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mt-1">
                        <span className="bg-white px-1.5 py-0.5 rounded-md border border-slate-200 text-[10px]">{doc.category || 'Général'}</span>
                        <span>•</span>
                        <span>{doc.date}</span>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="p-4 flex items-center justify-center rounded-xl border border-dashed border-slate-200">
                    <p className="text-sm font-medium text-slate-500">Aucun document importé.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Photos */}
          <div className="p-6 rounded-xl border border-slate-200 bg-white" style={{ pageBreakInside: 'avoid' }}>
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-pink-500" />
              Photos Récentes
            </h3>
            {topPhotos.length > 0 ? (
              <div className="grid grid-cols-4 gap-4">
                {topPhotos.map((photo, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200">
                    <img src={photo.url || undefined} alt={photo.desc} className="w-full h-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 bg-white/90 backdrop-blur-sm p-2 border-t border-slate-200">
                      <p className="text-[10px] font-bold text-slate-900 line-clamp-2 leading-tight">{photo.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-24 flex items-center justify-center rounded-xl border border-dashed border-slate-200">
                <p className="text-sm font-medium text-slate-500">Aucune photo pour ce projet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);

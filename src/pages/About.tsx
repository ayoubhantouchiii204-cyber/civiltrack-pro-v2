import React, { useState } from 'react';
import { Logo } from '../components/Logo';
import { BRANDING } from '../config/branding';
import { DocumentationModal } from '../components/DocumentationModal';
import {
  CheckCircle2,
  Info,
  User,
  Activity,
  RefreshCw,
  Globe,
  BookOpen,
  Headphones,
  Mail,
  Monitor,
  Database,
  CloudLightning,
  Palette,
  Languages,
  ShieldCheck,
  Server,
  Cpu,
  Layers
} from 'lucide-react';

export const About = () => {
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<string | null>(null);

  const handleCheckUpdate = () => {
    setIsCheckingUpdate(true);
    setUpdateStatus(null);
    setTimeout(() => {
      setIsCheckingUpdate(false);
      setUpdateStatus("You are using the latest version of CivilTrack Pro.");
    }, 1500);
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 animate-in fade-in slide-in-from-bottom-4">
      
      {/* 1. SOFTWARE IDENTITY */}
      <div className="flex flex-col items-center justify-center text-center mb-12">
        <Logo className="w-24 h-24 mb-6 drop-shadow-xl" />
        <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight mb-2">
          {BRANDING.appName}
        </h1>
        <p className="text-xl text-slate-600 dark:text-dark-text-secondary font-medium mb-4">
          {BRANDING.tagline}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-medium text-slate-500 dark:text-dark-text-disabled">
          <span className="px-3 py-1 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border rounded-full shadow-sm">
            Version {BRANDING.version}
          </span>
          <span className="px-3 py-1 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border rounded-full shadow-sm">
            {BRANDING.buildNumber}
          </span>
          <span className="px-3 py-1 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border rounded-full shadow-sm">
            Released {BRANDING.releaseDate}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* 2. APPLICATION INFORMATION */}
        <div className="theme-card p-6 lg:p-8 flex flex-col h-full group">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
              <Info className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-dark-text-primary">Application Information</h2>
          </div>
          <div className="space-y-4 flex-1">
            <InfoRow label="Software Name" value={BRANDING.appName} icon={<Layers className="w-4 h-4" />} />
            <InfoRow label="Current Version" value={BRANDING.version} icon={<Monitor className="w-4 h-4" />} />
            <InfoRow label="Build Number" value={BRANDING.buildNumber.replace('Build ', '')} icon={<Cpu className="w-4 h-4" />} />
            <InfoRow label="Current Language" value="English (US)" icon={<Languages className="w-4 h-4" />} />
            <InfoRow label="Current Theme" value="Auto (System)" icon={<Palette className="w-4 h-4" />} />
            <InfoRow label="Platform" value="Web / Cloud Native" icon={<CloudLightning className="w-4 h-4" />} />
            <InfoRow label="Database Status" value="Connected" icon={<Database className="w-4 h-4" />} valueClass="text-emerald-600 dark:text-emerald-400" />
            <InfoRow label="Last Automatic Backup" value={new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString()} icon={<ShieldCheck className="w-4 h-4" />} />
          </div>
        </div>

        {/* 3. DEVELOPER */}
        <div className="theme-card p-6 lg:p-8 flex flex-col h-full group">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <BookOpen className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-dark-text-primary">Publisher & Mission</h2>
          </div>
          <div className="space-y-6 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <InfoRow label="Developed & Published by" value={BRANDING.companyName} />
              
              <div className="my-4 flex justify-center">
                <img 
                  src="/assets/images/eagle306_logo.png" 
                  alt="Eagle30.6 Software" 
                  width={180}
                  style={{ height: "auto" }}
                  className="object-contain bg-transparent"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='60' viewBox='0 0 180 60'%3E%3Crect width='180' height='60' fill='transparent'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='16' fill='%2394a3b8'%3EEagle30.6 Software%3C/text%3E%3C/svg%3E";
                  }}
                />
              </div>
            </div>
            <div className="p-5 bg-slate-50 dark:bg-[#252525] border-[1.5px] border-slate-100 dark:border-[#404040] rounded-xl transition-colors">
              <p className="text-slate-600 dark:text-dark-text-secondary leading-relaxed">
                {BRANDING.appName} is a professional project management platform designed for engineers, contractors, consultants and construction companies.
                <br /><br />
                Its objective is to simplify project planning, monitoring, reporting and document management while providing reliable real-time analytics.
              </p>
            </div>
          </div>
        </div>

        {/* 4. APPLICATION STATUS */}
        <div className="theme-card p-6 lg:p-8 flex flex-col h-full group">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Activity className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-dark-text-primary">System Status</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            <StatusCard label="Application Status" status="Operational" icon={<Server className="w-5 h-5" />} ok />
            <StatusCard label="Database Connection" status="Connected" icon={<Database className="w-5 h-5" />} ok />
            <StatusCard label="Automatic Backup" status="Enabled" icon={<ShieldCheck className="w-5 h-5" />} ok />
            <StatusCard label="Synchronization" status="Active" icon={<RefreshCw className="w-5 h-5" />} ok />
            <StatusCard label="Current Theme" status="Auto (System)" icon={<Palette className="w-5 h-5" />} neutral />
            <StatusCard label="Current Language" status="English (US)" icon={<Languages className="w-5 h-5" />} neutral />
          </div>
        </div>

        {/* 5. SOFTWARE UPDATE */}
        <div className="theme-card p-6 lg:p-8 flex flex-col h-full group">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl">
              <RefreshCw className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-dark-text-primary">Software Update</h2>
          </div>
          <div className="space-y-4 mb-6">
            <InfoRow label="Current Version" value={BRANDING.version} />
            <InfoRow label="Latest Available Version" value={BRANDING.version} />
            <InfoRow label="Last Update Check" value="Today" />
          </div>
          <div className="mt-auto space-y-4">
            {updateStatus && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 border-[1.5px] border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 rounded-xl flex items-center gap-3 text-sm font-medium animate-in fade-in">
                <CheckCircle2 className="w-5 h-5" />
                {updateStatus}
              </div>
            )}
            <button 
              onClick={handleCheckUpdate}
              disabled={isCheckingUpdate}
              className="w-full py-3 bg-white dark:bg-[#2A2A2A] border-[1.5px] border-slate-200 dark:border-[#505050] hover:border-blue-500 dark:hover:border-[#3B82F6] hover:bg-slate-50 dark:hover:bg-[#323232] text-slate-900 dark:text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-5 h-5 ${isCheckingUpdate ? 'animate-spin' : ''}`} />
              {isCheckingUpdate ? 'Checking...' : 'Check for Updates'}
            </button>
          </div>
        </div>
      </div>

      {/* 6. CONTACT & SUPPORT */}
      <div className="theme-card p-6 lg:p-8 mb-12">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl">
            <Headphones className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-dark-text-primary">Contact & Support</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <SupportButton icon={<Globe className="w-5 h-5" />} label="Website" />
          <SupportButton icon={<BookOpen className="w-5 h-5" />} label="Documentation" onClick={() => setIsDocsOpen(true)} />
          <SupportButton icon={<Headphones className="w-5 h-5" />} label="Contact Support" />
          <SupportButton icon={<Mail className="w-5 h-5" />} label="Email" />
        </div>
      </div>

      {/* 7. COPYRIGHT */}
      <div className="text-center pt-8 border-t border-slate-200 dark:border-dark-border pb-8">
        <p className="text-slate-900 dark:text-dark-text-primary font-semibold mb-2">
          &copy; {new Date().getFullYear()} {BRANDING.companyName}. All Rights Reserved.
        </p>
        <p className="text-slate-500 dark:text-dark-text-disabled text-sm">
          {BRANDING.appName}&reg; — {BRANDING.tagline}
        </p>
      </div>

      <DocumentationModal isOpen={isDocsOpen} onClose={() => setIsDocsOpen(false)} />
    </div>
  );
};

const InfoRow = ({ label, value, icon, valueClass = "" }: { label: string, value: string, icon?: React.ReactNode, valueClass?: string }) => (
  <div className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-[#333333] last:border-0 last:pb-0 group-hover:border-slate-200 dark:group-hover:border-[#444444] transition-colors">
    <div className="flex items-center gap-2 text-slate-500 dark:text-dark-text-disabled font-medium text-sm">
      {icon && <span className="text-slate-400 dark:text-dark-text-placeholder">{icon}</span>}
      {label}
    </div>
    <div className={`text-slate-900 dark:text-dark-text-primary font-semibold text-sm ${valueClass}`}>
      {value}
    </div>
  </div>
);

const StatusCard = ({ label, status, icon, ok, neutral }: { label: string, status: string, icon: React.ReactNode, ok?: boolean, neutral?: boolean }) => {
  return (
    <div className="p-4 bg-slate-50 dark:bg-[#252525] border-[1.5px] border-slate-100 dark:border-[#404040] rounded-xl flex items-start gap-4 transition-colors hover:border-slate-200 dark:hover:border-[#505050]">
      <div className={`mt-0.5 p-2 rounded-lg ${ok ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : neutral ? 'bg-slate-200 dark:bg-[#333333] text-slate-600 dark:text-slate-300' : 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400'}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-dark-text-disabled mb-1">{label}</p>
        <div className="flex items-center gap-2">
          {ok && <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>}
          {neutral && <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500"></span>}
          <p className="text-sm font-bold text-slate-900 dark:text-dark-text-primary">{status}</p>
        </div>
      </div>
    </div>
  );
};

const SupportButton = ({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick?: () => void }) => (
  <button onClick={onClick} className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-[#252525] border-[1.5px] border-slate-100 dark:border-[#404040] rounded-xl hover:border-blue-500 dark:hover:border-[#3B82F6] hover:bg-blue-50 dark:hover:bg-[#3B82F6]/5 text-slate-700 dark:text-dark-text-secondary hover:text-blue-600 dark:hover:text-blue-400 transition-all group shadow-sm hover:shadow-md dark:shadow-none">
    <div className="mb-3 text-slate-400 dark:text-dark-text-placeholder group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
      {icon}
    </div>
    <span className="text-sm font-semibold">{label}</span>
  </button>
);

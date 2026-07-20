import React, { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Globe, Moon, Sun, CheckCircle2, RefreshCw, Save, Bell, BellOff } from 'lucide-react';
import { useAutoSave } from '../contexts/AutoSaveContext';

export function Settings() {
  const { 
    language, setLanguage, 
    theme, setTheme, 
    autoBackupEnabled, setAutoBackupEnabled,
    autoBackupInterval, setAutoBackupInterval,
    notificationSounds, setNotificationSounds,
    t 
  } = useSettings();
  
  const { lastSavedAt } = useAutoSave();
  const [toastMsg, setToastMsg] = useState('');

  const showToast = () => {
    setToastMsg(t('settings.saved'));
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value as 'fr' | 'en' | 'ar');
    showToast();
  };

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'auto') => {
    setTheme(newTheme);
    showToast();
  };

  const handleBackupToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAutoBackupEnabled(e.target.checked);
    showToast();
  };

  const handleBackupIntervalChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setAutoBackupInterval(parseInt(e.target.value, 10));
    showToast();
  };

  const handleNotificationSoundsToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNotificationSounds(e.target.checked);
    showToast();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary">{t('settings.title')}</h1>
      </div>

      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 bg-slate-900 dark:bg-dark-secondary text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          {toastMsg}
        </div>
      )}

      {/* Language Section */}
      <Card className="border-slate-200 dark:border-dark-border dark:bg-dark-surface  transition-all">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-bold text-slate-900 dark:text-dark-text-primary flex items-center gap-2">
            <Globe className="w-5 h-5 text-indigo-500" />
            {t('settings.language')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-w-xs">
            <select
              value={language}
              onChange={handleLanguageChange}
              className="w-full bg-white dark:bg-dark-input border-[1.5px] border-slate-200 dark:border-dark-border-input text-slate-900 dark:text-dark-text-primary rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none transition-all cursor-pointer"
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
              <option value="ar">العربية</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Appearance Section */}
      <Card className="border-slate-200 dark:border-dark-border dark:bg-dark-surface  transition-all">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-bold text-slate-900 dark:text-dark-text-primary flex items-center gap-2">
            <Sun className="w-5 h-5 text-indigo-500 dark:hidden" />
            <Moon className="w-5 h-5 text-indigo-500 hidden dark:block" />
            {t('settings.appearance')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 max-w-lg gap-4">
            <button
              onClick={() => handleThemeChange('light')}
              className={`flex flex-col items-center justify-center gap-2 px-4 py-4 rounded-xl border-2 transition-all ${
                theme === 'light'
                  ? 'border-indigo-500 bg-indigo-50/50 text-indigo-700 dark:text-indigo-400 dark:bg-indigo-50 dark:bg-indigo-900/200/10 dark:text-indigo-400'
                  : 'border-slate-200 dark:border-dark-border bg-white dark:bg-dark-surface text-slate-600 dark:text-dark-text-disabled hover:border-indigo-200 dark:border-indigo-800 hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/80'
              }`}
            >
              <Sun className="w-6 h-6" />
              <span className="font-medium text-sm">{t('settings.lightMode')}</span>
            </button>

            <button
              onClick={() => handleThemeChange('dark')}
              className={`flex flex-col items-center justify-center gap-2 px-4 py-4 rounded-xl border-2 transition-all ${
                theme === 'dark'
                  ? 'border-indigo-500 bg-indigo-50/50 text-indigo-700 dark:text-indigo-400 dark:bg-indigo-50 dark:bg-indigo-900/200/10 dark:text-indigo-400'
                  : 'border-slate-200 dark:border-dark-border bg-white dark:bg-dark-surface text-slate-600 dark:text-dark-text-disabled hover:border-indigo-200 dark:border-indigo-800 hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/80'
              }`}
            >
              <Moon className="w-6 h-6" />
              <span className="font-medium text-sm">{t('settings.darkMode')}</span>
            </button>
            
            <button
              onClick={() => handleThemeChange('auto')}
              className={`flex flex-col items-center justify-center gap-2 px-4 py-4 rounded-xl border-2 transition-all ${
                theme === 'auto'
                  ? 'border-indigo-500 bg-indigo-50/50 text-indigo-700 dark:text-indigo-400 dark:bg-indigo-50 dark:bg-indigo-900/200/10 dark:text-indigo-400'
                  : 'border-slate-200 dark:border-dark-border bg-white dark:bg-dark-surface text-slate-600 dark:text-dark-text-disabled hover:border-indigo-200 dark:border-indigo-800 hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/80'
              }`}
            >
              <RefreshCw className="w-6 h-6" />
              <span className="font-medium text-sm">{t('settings.autoMode')}</span>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Automatic Backup Section */}
      <Card className="border-slate-200 dark:border-dark-border dark:bg-dark-surface  transition-all">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-bold text-slate-900 dark:text-dark-text-primary flex items-center gap-2">
            <Save className="w-5 h-5 text-indigo-500" />
            {t('settings.backup')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between max-w-lg">
            <div className="space-y-0.5">
              <label className="text-sm font-medium text-slate-900 dark:text-dark-text-primary cursor-pointer" htmlFor="backup-toggle">
                {t('settings.backupEnabled')}
              </label>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" id="backup-toggle" className="sr-only peer" checked={autoBackupEnabled} onChange={handleBackupToggle} />
              <div className="w-11 h-6 bg-slate-200 dark:bg-slate-900/40 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-dark-border peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:border-dark-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-dark-border peer-checked:bg-indigo-600"></div>
            </label>
          </div>

          <div className="max-w-xs space-y-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary">
              {t('settings.backupInterval')}
            </label>
            <select
              value={autoBackupInterval}
              onChange={handleBackupIntervalChange}
              disabled={!autoBackupEnabled}
              className="w-full bg-white dark:bg-dark-input border-[1.5px] border-slate-200 dark:border-dark-border-input text-slate-900 dark:text-dark-text-primary rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <option value={5}>5 minutes</option>
              <option value={10}>10 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </div>

          {autoBackupEnabled && (
            <div className="text-sm text-slate-500 dark:text-dark-text-disabled">
              {t('settings.backupLast')}: {lastSavedAt ? lastSavedAt : '-'}
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Notification Sounds Section */}
      <Card className="border-slate-200 dark:border-dark-border dark:bg-dark-surface  transition-all">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-bold text-slate-900 dark:text-dark-text-primary flex items-center gap-2">
            {notificationSounds ? <Bell className="w-5 h-5 text-indigo-500" /> : <BellOff className="w-5 h-5 text-indigo-500" />}
            {t('settings.notifications')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between max-w-lg">
            <div className="space-y-0.5">
              <label className="text-sm font-medium text-slate-900 dark:text-dark-text-primary cursor-pointer" htmlFor="notifications-toggle">
                {t('settings.notificationsEnabled')}
              </label>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" id="notifications-toggle" className="sr-only peer" checked={notificationSounds} onChange={handleNotificationSoundsToggle} />
              <div className="w-11 h-6 bg-slate-200 dark:bg-slate-900/40 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-dark-border peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:border-dark-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-dark-border peer-checked:bg-indigo-600"></div>
            </label>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

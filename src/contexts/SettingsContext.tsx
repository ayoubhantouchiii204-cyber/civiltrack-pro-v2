import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'fr' | 'en';
type Theme = 'light' | 'dark' | 'auto';

interface SettingsContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  autoBackupEnabled: boolean;
  setAutoBackupEnabled: (enabled: boolean) => void;
  autoBackupInterval: number;
  setAutoBackupInterval: (interval: number) => void;
  notificationSounds: boolean;
  setNotificationSounds: (enabled: boolean) => void;
  t: (key: string, fallback?: string) => string;
}

const translations = {
  fr: {
    'settings.title': 'Paramètres',
    'settings.language': 'Langue',
    'settings.appearance': 'Apparence',
    'settings.lightMode': 'Clair',
    'settings.darkMode': 'Sombre',
    'settings.autoMode': 'Automatique',
    'settings.backup': 'Sauvegarde Automatique',
    'settings.backupEnabled': 'Activer la sauvegarde automatique',
    'settings.backupInterval': 'Intervalle de sauvegarde',
    'settings.backupLast': 'Dernière sauvegarde automatique',
    'settings.notifications': 'Sons des Notifications',
    'settings.notificationsEnabled': 'Activer les sons de notification',
    'settings.saved': 'Paramètres enregistrés avec succès.',
    'nav.dashboard': 'Tableau de bord',
    'nav.projects': 'Projets',
    'nav.boq': 'Bordereau des Prix',
    'nav.schedule': 'Planning',
    'nav.progress': 'Suivi quotidien',
    'nav.analytics': 'Analyses',
    'nav.reports': 'Rapports',
    'nav.photos': 'Photos',
    'nav.notifications': 'Notifications',
    'nav.stakeholders': 'Intervenants',
    'nav.files': 'Documents',
    'nav.settings': 'Paramètres',
    'nav.about': 'À propos',
    'nav.docs': 'Documentation',
    'nav.logout': 'Déconnexion',
    'quickaccess.title': 'Accès Rapide',
    'quickaccess.boq': 'BPU',
    'quickaccess.schedule': 'Planning',
    'quickaccess.reports': 'Rapports',
    'quickaccess.analytics': 'Analyses',
    'quickaccess.documents': 'Documents',
    'quickaccess.photos': 'Photos',
    'quickaccess.network': 'Réseau',
    'quickaccess.projects': 'Projets',
    'quickaccess.empty_title': 'Aucun projet disponible.',
    'quickaccess.empty_desc': "Veuillez créer un projet avant d'accéder à cette section.",
        'quickaccess.create_btn': 'Créer un projet',
        'dashboard.empty_title': 'Aucun projet disponible.',
    'dashboard.empty_desc': "Veuillez créer un projet afin d'utiliser cette fonctionnalité.",
        'dashboard.create_btn': 'Créer un projet',
    'dashboard.recent_photos': 'Photos Récentes',
    'dashboard.see_all': 'Voir tout',
    'dashboard.no_recent_photos_title': 'Aucune photo récente',
    'dashboard.no_recent_photos_desc': 'Les photos ajoutées dans les rapports journaliers apparaîtront ici.',
    'kpi.physical': 'Avancement Physique',
    'kpi.financial': 'Avancement Financier',
    'kpi.tasks_running': 'Tâches en cours',
    'kpi.tasks_delayed': 'Tâches en retard',
    'kpi.incidents': 'Incidents ouverts',
    'kpi.latest_report': 'Dernier rapport',
    'kpi.no_incidents': 'Aucun incident ouvert.',
    'kpi.no_reports': 'Aucun rapport disponible.',
  },
  en: {
    'settings.title': 'Settings',
    'settings.language': 'Language',
    'settings.appearance': 'Appearance',
    'settings.lightMode': 'Light',
    'settings.darkMode': 'Dark',
    'settings.autoMode': 'Automatic',
    'settings.backup': 'Automatic Backup',
    'settings.backupEnabled': 'Enable automatic backup',
    'settings.backupInterval': 'Backup interval',
    'settings.backupLast': 'Last automatic backup',
    'settings.notifications': 'Notification Sounds',
    'settings.notificationsEnabled': 'Enable notification sounds',
    'settings.saved': 'Settings saved successfully.',
    'nav.dashboard': 'Dashboard',
    'nav.projects': 'Projects',
    'nav.boq': 'Bill of Quantities',
    'nav.schedule': 'Schedule',
    'nav.progress': 'Daily Progress',
    'nav.analytics': 'Analytics',
    'nav.reports': 'Reports',
    'nav.photos': 'Photos',
    'nav.notifications': 'Notifications',
    'nav.stakeholders': 'Stakeholders',
    'nav.files': 'Documents',
    'nav.settings': 'Settings',
    'nav.about': 'About',
    'nav.docs': 'Documentation',
    'nav.logout': 'Logout',
    'quickaccess.title': 'Quick Access',
    'quickaccess.boq': 'BOQ',
    'quickaccess.schedule': 'Planning',
    'quickaccess.reports': 'Reports',
    'quickaccess.analytics': 'Analytics',
    'quickaccess.documents': 'Documents',
    'quickaccess.photos': 'Photos',
    'quickaccess.network': 'Network',
        'quickaccess.projects': 'Projects',
    'quickaccess.empty_title': 'No project available.',
    'quickaccess.empty_desc': 'Please create a project before accessing this section.',
    'quickaccess.create_btn': 'Create a project',
        'dashboard.empty_title': 'No project available.',
    'dashboard.empty_desc': 'Please create a project to use this feature.',
        'dashboard.create_btn': 'Create a project',
    'dashboard.recent_photos': 'Recent Photos',
    'dashboard.see_all': 'See all',
    'dashboard.no_recent_photos_title': 'No recent photos',
    'dashboard.no_recent_photos_desc': 'Photos added in daily reports will appear here.',
    'kpi.physical': 'Physical Progress',
    'kpi.financial': 'Financial Progress',
    'kpi.tasks_running': 'Running Tasks',
    'kpi.tasks_delayed': 'Delayed Tasks',
    'kpi.incidents': 'Open Incidents',
    'kpi.latest_report': 'Latest Report',
    'kpi.no_incidents': 'No open incidents.',
    'kpi.no_reports': 'No report available.',
  }
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem("civiltrack_language") as Language) || "fr";
  });
  
  const [theme, setThemeState] = useState<Theme>(() => {
    return (localStorage.getItem("civiltrack_theme") as Theme) || "auto";
  });

  const [autoBackupEnabled, setAutoBackupEnabledState] = useState<boolean>(() => {
    const val = localStorage.getItem("civiltrack_backup_enabled");
    return val ? val === "true" : true;
  });

  const [autoBackupInterval, setAutoBackupIntervalState] = useState<number>(() => {
    const val = localStorage.getItem("civiltrack_backup_interval");
    return val ? parseInt(val, 10) : 5;
  });

  const [notificationSounds, setNotificationSoundsState] = useState<boolean>(() => {
    const val = localStorage.getItem("civiltrack_notifications_sound");
    return val ? val === "true" : true;
  });

  useEffect(() => {
    const root = document.documentElement;

    const applyTheme = () => {
      let isDark = false;
      if (theme === "dark") {
        isDark = true;
      } else if (theme === "auto") {
        const hour = new Date().getHours();
        isDark = hour >= 20 || hour < 7;
      }

      if (isDark) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    };

    applyTheme();

    if (theme === "auto") {
      const interval = setInterval(() => applyTheme(), 60000);
      return () => clearInterval(interval);
    }
  }, [theme]);
  
  useEffect(() => {
    document.documentElement.dir = 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("civiltrack_language", lang);
  };

  const setTheme = (t: Theme) => {
    setThemeState(t);
    localStorage.setItem("civiltrack_theme", t);
  };

  const setAutoBackupEnabled = (enabled: boolean) => {
    setAutoBackupEnabledState(enabled);
    localStorage.setItem("civiltrack_backup_enabled", String(enabled));
  };

  const setAutoBackupInterval = (interval: number) => {
    setAutoBackupIntervalState(interval);
    localStorage.setItem("civiltrack_backup_interval", String(interval));
  };

  const setNotificationSounds = (enabled: boolean) => {
    setNotificationSoundsState(enabled);
    localStorage.setItem("civiltrack_notifications_sound", String(enabled));
  };

  const t = (key: string, fallback?: string) => {
    return (translations[language] as any)[key] || fallback || key;
  };

  return (
    <SettingsContext.Provider value={{
      language, setLanguage,
      theme, setTheme,
      autoBackupEnabled, setAutoBackupEnabled,
      autoBackupInterval, setAutoBackupInterval,
      notificationSounds, setNotificationSounds,
      t
    }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
}

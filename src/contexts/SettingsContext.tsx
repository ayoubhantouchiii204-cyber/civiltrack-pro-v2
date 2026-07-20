import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'fr' | 'en' | 'ar';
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
  t: (key: string) => string;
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
    'nav.ai': 'Assistant IA',
    'nav.files': 'Documents',
    'nav.settings': 'Paramètres',
    'nav.about': 'À propos',
    'nav.logout': 'Déconnexion',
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
    'nav.ai': 'AI Assistant',
    'nav.files': 'Documents',
    'nav.settings': 'Settings',
    'nav.about': 'About',
    'nav.logout': 'Logout',
  },
  ar: {
    'settings.title': 'الإعدادات',
    'settings.language': 'اللغة',
    'settings.appearance': 'المظهر',
    'settings.lightMode': 'فاتح',
    'settings.darkMode': 'داكن',
    'settings.autoMode': 'تلقائي',
    'settings.backup': 'النسخ الاحتياطي التلقائي',
    'settings.backupEnabled': 'تمكين النسخ الاحتياطي التلقائي',
    'settings.backupInterval': 'فترة النسخ الاحتياطي',
    'settings.backupLast': 'آخر نسخ احتياطي تلقائي',
    'settings.notifications': 'أصوات الإشعارات',
    'settings.notificationsEnabled': 'تمكين أصوات الإشعارات',
    'settings.saved': 'تم حفظ الإعدادات بنجاح.',
    'nav.dashboard': 'لوحة القيادة',
    'nav.projects': 'المشاريع',
    'nav.boq': 'جدول الكميات',
    'nav.schedule': 'الجدول الزمني',
    'nav.progress': 'التقدم اليومي',
    'nav.analytics': 'التحليلات',
    'nav.reports': 'التقارير',
    'nav.photos': 'الصور',
    'nav.notifications': 'الإشعارات',
    'nav.stakeholders': 'أصحاب المصلحة',
    'nav.ai': 'المساعد الذكي',
    'nav.files': 'المستندات',
    'nav.settings': 'الإعدادات',
    'nav.about': 'حول',
    'nav.logout': 'تسجيل الخروج',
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
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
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

  const t = (key: string) => {
    return translations[language][key as keyof typeof translations["fr"]] || key;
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

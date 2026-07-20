const fs = require('fs');
let code = fs.readFileSync('src/components/Layout.tsx', 'utf8');

// Add import for useAuth
if (!code.includes("import { useAuth }")) {
  code = code.replace(
    "import { SettingsProvider, useSettings } from '../contexts/SettingsContext';",
    "import { SettingsProvider, useSettings } from '../contexts/SettingsContext';\nimport { useAuth } from '../contexts/AuthContext';"
  );
}

// Add const { user, logout } = useAuth();
code = code.replace(
  "const { status, lastSavedAt } = useAutoSave();",
  "const { status, lastSavedAt } = useAutoSave();\n  const { user, logout } = useAuth();"
);

// Replace logout handler
code = code.replace(
  /onClick=\{\(\) => \{ localStorage\.removeItem\("civiltrack_user"\); window\.location\.href = "\/auth\/login"; \}\}/,
  "onClick={logout}"
);

// Replace 'Espace de travail' with real workspace name if available
code = code.replace(
  /<span className="text-blue-600 dark:text-blue-500">Espace de travail<\/span>/,
  '<span className="text-blue-600 dark:text-blue-500">{user?.workspaceId === "1" ? "Espace Personnel" : (user?.workspaceId === "2" ? "Entreprise ABC" : "Espace de travail")}</span>'
);

// Replace User Profile fallback
code = code.replace(
  /<AvatarFallback className="bg-blue-600 text-white font-bold text-xs">AD<\/AvatarFallback>/,
  '<AvatarFallback className="bg-blue-600 text-white font-bold text-xs">{user?.name ? user.name.substring(0, 2).toUpperCase() : "AD"}</AvatarFallback>'
);

fs.writeFileSync('src/components/Layout.tsx', code);

const fs = require('fs');
let code = fs.readFileSync('src/contexts/SettingsContext.tsx', 'utf-8');

// Replace Language type
code = code.replace(
  /type Language = 'fr' \| 'en' \| 'ar';/,
  "type Language = 'fr' | 'en';"
);

// Remove the `ar` translation block
const arRegex = /,\s*ar:\s*\{\s*'settings\.title'[\s\S]*?'nav\.logout': 'تسجيل الخروج',\s*\}/;
code = code.replace(arRegex, '');

// Update dir logic
code = code.replace(
  /document\.documentElement\.dir = language === "ar" \? "rtl" : "ltr";/,
  "document.documentElement.dir = 'ltr';"
);

fs.writeFileSync('src/contexts/SettingsContext.tsx', code);
console.log("Patched SettingsContext.tsx");

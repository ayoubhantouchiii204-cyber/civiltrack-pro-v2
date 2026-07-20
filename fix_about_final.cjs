const fs = require('fs');
let content = fs.readFileSync('src/pages/About.tsx', 'utf8');

// Replace the card header
content = content.replace(
  /<User className="w-6 h-6" \/>\s*<\/div>\s*<h2 className="text-xl font-semibold text-slate-900 dark:text-dark-text-primary">Developer<\/h2>/,
  `<BookOpen className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-dark-text-primary">Publisher & Mission</h2>`
);

// Remove empty line if exists inside space-y-4
content = content.replace(
  /<InfoRow label="Developed & Published by" value=\{BRANDING\.companyName\} \/>\s*<\/div>/,
  `<InfoRow label="Developed & Published by" value={BRANDING.companyName} />
            </div>`
);

fs.writeFileSync('src/pages/About.tsx', content);

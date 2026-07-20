const fs = require('fs');
let content = fs.readFileSync('src/index.css', 'utf8');

// Replace .theme-card
content = content.replace(/\.theme-card \{(.*?)\}/s, `.theme-card {
    @apply bg-white dark:bg-[#1E1E1E] border-[1.5px] border-slate-200 dark:border-[#404040] rounded-[16px];
    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    transition: all 0.2s ease;
  }`);

content = content.replace(/\.theme-card:hover \{(.*?)\}/s, `.theme-card:hover {
    @apply border-slate-300 dark:border-[#5A5A5A];
    box-shadow: 0 0 0 1px rgba(59,130,246,0.15), 0 4px 12px rgba(0,0,0,0.1);
  }`);

content = content.replace(/html\.dark \.theme-card:hover \{(.*?)\}/s, `html.dark .theme-card:hover {
    box-shadow: 0 0 0 1px rgba(59,130,246,0.15), 0 4px 12px rgba(0,0,0,0.25);
  }`);

// Remove active state transforms
content = content.replace(/\.theme-card:active \{([\s\S]*?)\}/, `.theme-card:active {\n  }`);

content = content.replace(/\.theme-card\.selected,\n  \.theme-card\.active,\n  \.theme-card:focus-within \{(.*?)\}/s, `.theme-card.selected,
  .theme-card.active,
  .theme-card:focus-within {
    @apply border-blue-500 dark:border-[#3B82F6];
    box-shadow: 0 0 12px rgba(59,130,246,0.2), 0 10px 28px rgba(0,0,0,0.15);
  }`);

content = content.replace(/html\.dark \.theme-card\.selected,\n  html\.dark \.theme-card\.active,\n  html\.dark \.theme-card:focus-within \{(.*?)\}/s, `html.dark .theme-card.selected,
  html.dark .theme-card.active,
  html.dark .theme-card:focus-within {
    box-shadow: 0 0 12px rgba(59,130,246,0.25), 0 10px 28px rgba(0,0,0,0.35);
  }`);

content = content.replace(/\.theme-section \{(.*?)\}/s, `.theme-section {
    @apply bg-white dark:bg-[#1E1E1E] border-[1.5px] border-slate-200 dark:border-[#404040] p-6 rounded-[16px];
    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    transition: all 0.2s ease;
  }`);

content = content.replace(/\.theme-section:hover \{(.*?)\}/s, `.theme-section:hover {
    @apply border-slate-300 dark:border-[#5A5A5A];
    box-shadow: 0 0 0 1px rgba(59,130,246,0.15), 0 4px 12px rgba(0,0,0,0.1);
  }`);

content = content.replace(/html\.dark \.theme-section:hover \{(.*?)\}/s, `html.dark .theme-section:hover {
    box-shadow: 0 0 0 1px rgba(59,130,246,0.15), 0 4px 12px rgba(0,0,0,0.25);
  }`);

content = content.replace(/\.theme-section:active \{([\s\S]*?)\}/, `.theme-section:active {\n  }`);


// Fix button hover and active states
content = content.replace(/button:hover, \n  \[role="button"\]:hover,\n  a\[class\*="bg-blue-"\]:hover,\n  a\[class\*="bg-indigo-"\]:hover \{([\s\S]*?)\}/, `button:hover, 
  [role="button"]:hover,
  a[class*="bg-blue-"]:hover,
  a[class*="bg-indigo-"]:hover {
    filter: brightness(1.05);
  }`);

content = content.replace(/button:active, \n  \[role="button"\]:active,\n  a\[class\*="bg-blue-"\]:active,\n  a\[class\*="bg-indigo-"\]:active \{([\s\S]*?)\}/, `button:active, 
  [role="button"]:active,
  a[class*="bg-blue-"]:active,
  a[class*="bg-indigo-"]:active {
    box-shadow: none !important;
    transition: all 120ms ease;
  }`);


fs.writeFileSync('src/index.css', content);

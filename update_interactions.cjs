const fs = require('fs');

let content = fs.readFileSync('src/index.css', 'utf-8');

const newComponents = `
@layer components {
  /* Cards and Panels */
  .theme-card {
    @apply bg-white dark:bg-[#1E1E1E] border-[1.5px] border-slate-200 dark:border-[#404040] rounded-[16px];
    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    transition: all 0.25s ease;
  }
  html.dark .theme-card {
    box-shadow: 0 4px 12px rgba(0,0,0,0.22);
  }
  
  .theme-card:hover {
    @apply border-slate-300 dark:border-[#5A5A5A];
    box-shadow: 0 0 0 1px rgba(59,130,246,0.1), 0 8px 24px rgba(0,0,0,0.12);
    transform: translateY(-2px);
    filter: brightness(1.02);
  }
  html.dark .theme-card:hover {
    box-shadow: 0 0 0 1px rgba(59,130,246,0.15), 0 8px 24px rgba(0,0,0,0.28);
  }
  
  .theme-card:active {
    transform: scale(0.98);
    transition: all 120ms ease;
  }
  
  .theme-card.selected,
  .theme-card.active,
  .theme-card:focus-within {
    @apply border-blue-500 dark:border-[#3B82F6];
    box-shadow: 0 0 12px rgba(59,130,246,0.2), 0 10px 28px rgba(0,0,0,0.15);
  }
  html.dark .theme-card.selected,
  html.dark .theme-card.active,
  html.dark .theme-card:focus-within {
    box-shadow: 0 0 12px rgba(59,130,246,0.25), 0 10px 28px rgba(0,0,0,0.35);
  }

  /* Section Containers */
  .theme-section {
    @apply bg-white dark:bg-[#1E1E1E] border-[1.5px] border-slate-200 dark:border-[#404040] p-6 rounded-[16px];
    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    transition: all 0.25s ease;
  }
  html.dark .theme-section {
    box-shadow: 0 4px 12px rgba(0,0,0,0.22);
  }
  
  .theme-section:hover {
    @apply border-slate-300 dark:border-[#5A5A5A];
    box-shadow: 0 0 0 1px rgba(59,130,246,0.1), 0 8px 24px rgba(0,0,0,0.12);
    transform: translateY(-2px);
    filter: brightness(1.02);
  }
  html.dark .theme-section:hover {
    box-shadow: 0 0 0 1px rgba(59,130,246,0.15), 0 8px 24px rgba(0,0,0,0.28);
  }
  
  .theme-section:active {
    transform: scale(0.98);
    transition: all 120ms ease;
  }

  /* Inputs and Dropdowns */
  .theme-input {
    @apply bg-slate-50 dark:bg-[#252525] border-[1.5px] border-slate-200 dark:border-[#505050] text-slate-900 dark:text-[#F5F5F5] placeholder-slate-400 dark:placeholder-[#A1A1AA] rounded-lg px-3 py-2;
    transition: all 0.25s ease;
    outline: none;
  }
  .theme-input:hover {
    @apply border-slate-300 dark:border-[#5A5A5A];
  }
  .theme-input:focus,
  .theme-input:focus-within {
    @apply border-blue-500 dark:border-[#3B82F6];
    box-shadow: 0 0 0 3px rgba(59,130,246,0.15);
  }

  /* Modals */
  .theme-dialog {
    @apply bg-white dark:bg-[#232323] border-[1.5px] border-slate-200 dark:border-[#4B5563] rounded-[20px];
    box-shadow: 0 20px 60px rgba(0,0,0,0.15);
    transition: all 0.25s ease;
  }
  html.dark .theme-dialog {
    box-shadow: 0 20px 60px rgba(0,0,0,0.45);
  }
  .theme-dialog:focus-within,
  .theme-dialog.active {
    box-shadow: 0 0 12px rgba(59,130,246,0.15), 0 20px 60px rgba(0,0,0,0.25);
  }
  html.dark .theme-dialog:focus-within,
  html.dark .theme-dialog.active {
    box-shadow: 0 0 12px rgba(59,130,246,0.25), 0 20px 60px rgba(0,0,0,0.45);
  }

  /* Buttons */
  button, 
  [role="button"],
  a.bg-blue-600, 
  a.bg-indigo-600 {
    transition: all 0.25s ease;
  }

  /* Primary action buttons */
  button.bg-blue-600:hover, 
  button.bg-indigo-600:hover, 
  button.bg-green-600:hover,
  a.bg-blue-600:hover,
  a.bg-indigo-600:hover {
    transform: translateY(-1px);
    filter: brightness(1.05);
    box-shadow: 0 0 12px rgba(59,130,246,0.3), 0 4px 12px rgba(59,130,246,0.2);
  }

  /* Secondary action buttons */
  button.bg-white:hover,
  button.bg-slate-900:hover,
  button.bg-slate-800:hover,
  button.bg-slate-50:hover,
  html.dark button.bg-dark-surface:hover,
  html.dark button.bg-dark-input:hover {
    transform: translateY(-1px);
    filter: brightness(1.02);
    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  }
  
  html.dark button.bg-white:hover,
  html.dark button.bg-slate-900:hover,
  html.dark button.bg-slate-800:hover,
  html.dark button.bg-slate-50:hover,
  html.dark button.bg-dark-surface:hover,
  html.dark button.bg-dark-input:hover {
    box-shadow: 0 4px 12px rgba(0,0,0,0.25);
  }

  /* Pressed state for all interactive buttons */
  button:active, 
  [role="button"]:active,
  a.bg-blue-600:active,
  a.bg-indigo-600:active {
    transform: scale(0.98) translateY(0) !important;
    box-shadow: none !important;
    transition: all 120ms ease;
  }
}
`;

content = content.replace(/@layer components\s*\{[\s\S]*\}\s*$/, newComponents);

fs.writeFileSync('src/index.css', content);
console.log("Updated interactions in index.css");

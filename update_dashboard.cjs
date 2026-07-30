const fs = require('fs');
let code = fs.readFileSync('src/pages/Dashboard.tsx', 'utf-8');

const helpers = `
  const getStakeholderName = (role) => {
    if (project.stakeholders && project.stakeholders.length > 0) {
      const s = project.stakeholders.find((s) => s.organizationType === role);
      if (s && s.companyName) return s.companyName;
    }
    return null;
  };

  const displayClient = getStakeholderName("Maître d'Ouvrage") || project.client || "Non renseignée";
  const displayCompany = getStakeholderName("Entreprise") || project.company || "Non renseignée";

  const formatMonthYear = (dateString, rawDate) => {
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    const formatDate = (d) => {
      if (isNaN(d.getTime())) return null;
      return months[d.getMonth()] + ' ' + d.getFullYear();
    };
    if (rawDate) {
      const d = new Date(rawDate);
      const formatted = formatDate(d);
      if (formatted) return formatted;
    }
    if (!dateString) return null;
    const parts = dateString.split('/');
    if (parts.length === 3) {
      const d = new Date(parts[2] + '-' + parts[1] + '-' + parts[0]);
      const formatted = formatDate(d);
      if (formatted) return formatted;
    }
    const d = new Date(dateString);
    const formatted = formatDate(d);
    if (formatted) return formatted;
    return null;
  };

  const displayStartDate = formatMonthYear(project.startDate, project.rawStartDate) || 'N/A';
  const displayEndDate = formatMonthYear(project.endDate) || 'N/A';
  const displayDelays = (displayStartDate !== 'N/A' || displayEndDate !== 'N/A') ? (displayStartDate + ' - ' + displayEndDate) : 'N/A';
`;

code = code.replace(
  '  return (',
  helpers + '\\n  return ('
);

code = code.replace(
  /<div className="theme-card p-6 border-l-4 border-l-blue-600 dark:border-l-blue-500">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/,
  `<div className="theme-card p-6 border-l-4 border-l-blue-600 dark:border-l-blue-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="col-span-1 md:col-span-3 flex items-center gap-4 border-b border-slate-100 dark:border-dark-border pb-5">
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0 overflow-hidden">
                  {project.image ? (
                    <img src={project.image} alt={project.name || project.title} className="w-full h-full object-cover" />
                  ) : (
                    <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">{project.name || project.title}</h2>
                  <p className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled mt-0.5">Contrat N°: {project.contractNumber || 'Non défini'}</p>
                </div>
              </div>
              
              <div className="flex flex-col">
                <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Users className="w-3 h-3" /> Maître d'Ouvrage</p>
                <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">{displayClient}</p>
              </div>
              <div className="flex flex-col">
                <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Briefcase className="w-3 h-3" /> Entreprise</p>
                <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">{displayCompany}</p>
              </div>
              <div className="flex flex-col items-start">
                <p className="text-xs font-semibold text-slate-500 dark:text-dark-text-disabled uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><CalendarDays className="w-3 h-3" /> Délais</p>
                <p className="text-sm font-medium text-slate-900 dark:text-dark-text-primary">
                  {displayDelays}
                </p>
                {remainingDays > 0 && <p className="text-[11px] text-blue-600 dark:text-blue-400 font-bold mt-1 bg-blue-50 dark:bg-blue-900/30 inline-block px-1.5 py-0.5 rounded-sm">{remainingDays} jours restants</p>}
              </div>
            </div>
          </div>`
);

fs.writeFileSync('src/pages/Dashboard.tsx', code);

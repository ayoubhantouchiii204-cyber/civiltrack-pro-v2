const fs = require('fs');
let code = fs.readFileSync('src/pages/Dashboard.tsx', 'utf-8');

code = code.replace(
  /const getStakeholderName = \(\S+\) => \{[\s\S]*?\} \? \(displayStartDate \+ ' - ' \+ displayEndDate\) : 'N\/A';/,
  ''
);

const helpers = `
  const getStakeholderName = (role) => {
    if (project && project.stakeholders && project.stakeholders.length > 0) {
      const s = project.stakeholders.find((s) => s.organizationType === role);
      if (s && s.companyName) return s.companyName;
    }
    return null;
  };

  const displayClient = getStakeholderName("Maître d'Ouvrage") || (project ? project.client : null) || "Non renseignée";
  const displayCompany = getStakeholderName("Entreprise") || (project ? project.company : null) || "Non renseignée";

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

  const displayStartDate = project ? formatMonthYear(project.startDate, project.rawStartDate) : 'N/A';
  const displayEndDate = project ? formatMonthYear(project.endDate, null) : 'N/A';
  const displayDelays = (displayStartDate && displayStartDate !== 'N/A' && displayEndDate && displayEndDate !== 'N/A') ? (displayStartDate + ' - ' + displayEndDate) : 'N/A';
`;

code = code.replace(
  /if \(projects\.length === 0\) \{/g,
  helpers + '\n  if (projects.length === 0) {'
);

fs.writeFileSync('src/pages/Dashboard.tsx', code);

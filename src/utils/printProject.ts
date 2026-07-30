import { calculateRemainingDays } from "./dateUtils";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BRANDING } from '../config/branding';

export const generateProjectPDF = (initialProject: any, action: 'print' | 'download' = 'print') => {
  // Always fetch latest from localStorage
  const savedProjects = localStorage.getItem('civiltrack_projects');
  let project = initialProject;
  if (savedProjects) {
    const parsed = JSON.parse(savedProjects);
    const found = parsed.find((p: any) => String(p.id) === String(initialProject.id));
    if (found) {
      project = found;
    }
  }

  const doc = new jsPDF('p', 'pt', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Header
  doc.setFontSize(18);
  
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 42, 74); // Dark blue
  doc.text(BRANDING.appName, 40, 45);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(BRANDING.tagline, 40, 58);
  doc.setFontSize(16);
  doc.setTextColor(0);
  doc.text("Fiche d'Information du Projet", 40, 80);

  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Projet: ${project.name || project.title || 'N/A'}`, 40, 100);
  doc.text(`Client: ${project.client || 'N/A'}`, 40, 115);
  doc.text(`Date d'impression: ${new Date().toLocaleDateString('fr-FR')}`, pageWidth - 160, 45);

  // Helper to find stakeholder if not directly on project
  const getStakeholder = (type: string) => {
    const s = project.stakeholders?.find((st: any) => st.organizationType === type);
    return s ? s.companyName || s.contactPerson || 'Non défini' : 'Non défini';
  };

  // Section: Informations du Projet
  doc.setFontSize(14);
  doc.setTextColor(40);
  doc.text('1. Informations du Projet', 40, 120);

  const formatCurrency = (val: number | string | undefined | null) => {
    if (!val && val !== 0 && val !== '0') return 'Non défini';
    
    let num = typeof val === 'string' ? parseFloat(val.replace(/[^0-9.-]+/g,"")) : val;
    if (isNaN(num as number)) num = 0;
    
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: project.currency || 'MAD' }).format(num as number);
  };

  const duration = project.duration || project.durationDays;
  const noticeToProceed = project.serviceOrderDate || project.rawStartDate || '';

  const company = project.company || getStakeholder('Entreprise');
  const designOffice = project.designOffice || getStakeholder("Bureau d'Études");
  const controlBureau = project.controlBureau || getStakeholder('Bureau de Contrôle');
  const lab = project.laboratory || getStakeholder('Laboratoire');

  const contractAmount = project.contractAmount || project.budget || project.rawBudget || 0;

  autoTable(doc, {
    startY: 135,
    theme: 'grid',
    headStyles: { fillColor: [41, 128, 185], textColor: 255 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 150 } },
    body: [
      ['Titre du projet', project.name || project.title || ''],
      ['Numéro du marché', project.contractNumber || 'Non défini'],
      ['Objet du marché', project.subject || 'Non défini'],
      ["Maître d'Ouvrage (Client)", project.client || 'Non défini'],
      ['Entreprise', company],
      ["Bureau d'Études", designOffice],
      ['Bureau de Contrôle', controlBureau],
      ['Laboratoire', lab],
      ['Montant du marché', formatCurrency(contractAmount)],
      ["Date de l'ordre de service", noticeToProceed || 'Non définie'],
      ["Délai d'exécution", duration ? `${duration} jours` : 'Non défini'],
      ["Avancement des délais", (() => {
        const { remainingDays, isOverdue, hasStarted, overdueDays } = calculateRemainingDays(project);
        if (!hasStarted) return `Projet non démarré`;
        return isOverdue ? `Projet en retard (+${overdueDays} jours)` : `${remainingDays} jours restants`;
      })()],
      ['Date de fin prévue', project.endDate || 'Non définie'],
      ['Statut du projet', project.status || 'Non défini']
    ],
  });

  // Section: Résumé du Projet (Project Summary)
  // Compute some basic stats
  const totalBoq = project.boq?.reduce((sum: number, item: any) => sum + (Number(item.amount) || 0), 0) || 0;
  const execBoq = project.boq?.reduce((sum: number, item: any) => sum + (Number(item.execAmt) || 0), 0) || 0;
  const finProgress = totalBoq > 0 ? (execBoq / totalBoq) * 100 : 0;
  
  let totalTasks = 0;
  let completedTasks = 0;
  if (project.planning && project.planning.length > 0) {
    totalTasks = project.planning.length;
    completedTasks = project.planning.filter((t: any) => t.progress === 100).length;
  }

  const finalY = (doc as any).lastAutoTable.finalY || 135;
  doc.setFontSize(14);
  doc.setTextColor(40);
  doc.text('2. Résumé du Projet', 40, finalY + 30);

  autoTable(doc, {
    startY: finalY + 45,
    theme: 'grid',
    headStyles: { fillColor: [41, 128, 185], textColor: 255 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 150 } },
    body: [
      ['Montant Total BOQ', formatCurrency(totalBoq)],
      ['Avancement Financier Global', `${finProgress.toFixed(2)} %`],
      ['Avancement Physique Global', `${project.progress || 0} %`],
      ['Nombre total de tâches', String(totalTasks)],
      ['Tâches terminées', String(completedTasks)],
      ['Tâches restantes', String(totalTasks - completedTasks)]
    ],
  });

  // Section: Pièces Jointes (Attachments)
  const finalY2 = (doc as any).lastAutoTable.finalY || finalY + 45;
  doc.setFontSize(14);
  doc.text('3. Pièces Jointes', 40, finalY2 + 30);

  const docsList = project.documents?.length > 0 ? project.documents.map((d: any) => [d.name, d.type || 'Fichier']) : [['Aucun document', '-']];
  
  autoTable(doc, {
    startY: finalY2 + 45,
    theme: 'plain',
    head: [['Nom du document', 'Type']],
    headStyles: { fillColor: [240, 240, 240], textColor: 40 },
    body: docsList
  });

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`Page ${i} sur ${pageCount}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 20, { align: 'center' });
  }

  if (action === 'print') {
    doc.autoPrint();
    window.open(doc.output('bloburl'), '_blank');
  } else {
    doc.save(`Projet_${project.name || 'export'}.pdf`);
  }
};

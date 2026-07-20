import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BRANDING } from '../config/branding';

export const generateDailyReportPDF = (report: any, project: any, action: 'print' | 'download' = 'print') => {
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
    doc.text('Rapport Journalier de Chantier', 40, 80);
  
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Projet: ${project.name || 'N/A'}`, 40, 100);
  doc.text(`Rapport N°: ${report.reportNumber || 'N/A'}`, 40, 115);
  doc.text(`Date: ${new Date(report.date).toLocaleDateString('fr-FR')}`, 40, 130);
  doc.text(`Météo: ${report.weather || 'N/A'}`, pageWidth - 200, 100);
  doc.text(`Chef de Chantier: ${report.siteSupervisor || 'N/A'}`, pageWidth - 200, 115);
  
  let currentY = 160;
  
  // Progress Table
  doc.setFontSize(14);
  doc.setTextColor(40);
  doc.text('1. Avancement des Travaux', 40, currentY);
  
  const progressRows = report.progress.filter((p: any) => p.todayQty > 0).map((p: any) => [
    p.itemNumber,
    p.description,
    p.unit,
    p.contractQty,
    p.previousQty,
    p.todayQty,
    p.totalQty,
    `${p.progressPercentage.toFixed(2)} %`
  ]);
  
  if (progressRows.length > 0) {
    autoTable(doc, {
      startY: currentY + 15,
      theme: 'striped',
      headStyles: { fillColor: [52, 73, 94], textColor: 255 },
      head: [['N°', 'Désignation', 'Unité', 'Qté Marché', 'Qté Précédente', 'Qté du Jour', 'Qté Totale', 'Avancement']],
      body: progressRows,
      
      didDrawPage: (data) => {
        const str = 'Page ' + (doc as any).internal.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(str, data.settings.margin.left, doc.internal.pageSize.getHeight() - 20);
        doc.text(`Généré par ${BRANDING.appName} - ${BRANDING.tagline}`, doc.internal.pageSize.getWidth() - 300, doc.internal.pageSize.getHeight() - 20);
      },
      styles: { fontSize: 8 }
    });
    currentY = (doc as any).lastAutoTable.finalY + 30;
  } else {
    doc.setFontSize(10);
    doc.text("Aucune quantité exécutée ce jour.", 40, currentY + 20);
    currentY += 40;
  }
  
  // Labor
  if (report.labor && report.labor.length > 0) {
    doc.setFontSize(14);
    doc.text('2. Effectif', 40, currentY);
    
    autoTable(doc, {
      startY: currentY + 15,
      theme: 'grid',
      headStyles: { fillColor: [41, 128, 185], textColor: 255 },
      head: [['Poste', 'Entreprise', 'Nombre']],
      body: report.labor.map((l: any) => [l.jobTitle, l.company, l.workers]),
      styles: { fontSize: 9 }
    });
    currentY = (doc as any).lastAutoTable.finalY + 30;
  }

  // Equipment
  if (report.equipment && report.equipment.length > 0) {
    doc.setFontSize(14);
    doc.text('3. Matériel', 40, currentY);
    
    autoTable(doc, {
      startY: currentY + 15,
      theme: 'grid',
      headStyles: { fillColor: [41, 128, 185], textColor: 255 },
      head: [['Matériel', 'Quantité', 'Statut']],
      body: report.equipment.map((e: any) => [e.equipment, e.qty, e.status]),
      styles: { fontSize: 9 }
    });
    currentY = (doc as any).lastAutoTable.finalY + 30;
  }

  // Materials
  if (report.materials && report.materials.length > 0) {
    doc.setFontSize(14);
    doc.text('4. Matériaux', 40, currentY);
    
    autoTable(doc, {
      startY: currentY + 15,
      theme: 'grid',
      headStyles: { fillColor: [41, 128, 185], textColor: 255 },
      head: [['Matériau', 'Quantité', 'Unité']],
      body: report.materials.map((m: any) => [m.material, m.qty, m.unit]),
      styles: { fontSize: 9 }
    });
    currentY = (doc as any).lastAutoTable.finalY + 30;
  }
  
  // Observations
  if (report.observations) {
    if (currentY > doc.internal.pageSize.getHeight() - 100) {
      doc.addPage();
      currentY = 40;
    }
    doc.setFontSize(14);
    doc.text('5. Observations', 40, currentY);
    doc.setFontSize(10);
    const splitObs = doc.splitTextToSize(report.observations, pageWidth - 80);
    doc.text(splitObs, 40, currentY + 20);
    currentY += 20 + (splitObs.length * 15) + 20;
  }

  // Signatures
  if (currentY > doc.internal.pageSize.getHeight() - 150) {
    doc.addPage();
    currentY = 40;
  }
  
  doc.setFontSize(12);
  doc.text('Signatures:', 40, currentY);
  
  doc.setFontSize(10);
  doc.text('Le Chef de Chantier', 40, currentY + 30);
  doc.text(report.signatures?.siteSupervisor || '______________________', 40, currentY + 80);
  
  doc.text("Le Représentant de l'Entreprise", 220, currentY + 30);
  doc.text(report.signatures?.contractorRep || '______________________', 220, currentY + 80);
  
  doc.text('Le Bureau de Contrôle', 420, currentY + 30);
  doc.text(report.signatures?.controlOfficeRep || '______________________', 420, currentY + 80);
  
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
    doc.save(`Rapport_Journalier_${report.reportNumber || 'export'}.pdf`);
  }
};

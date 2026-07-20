import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BRANDING } from '../config/branding';
import html2canvas from 'html2canvas';

export const generatePlanningPDF = async (
  initialProject: any, 
  tasks: any[], 
  options: { taskList: boolean; ganttChart: boolean },
  action: 'print' | 'download' = 'print'
) => {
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
    doc.text('Rapport Journalier de Chantier', 40, 80);
  
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Projet: ${project.name || project.title || 'N/A'}`, 40, 100);
  doc.text(`Marché N°: ${project.contractNumber || 'N/A'}`, 40, 130);
  doc.text(`Client: ${project.client || 'N/A'}`, 40, 115);
  doc.text(`Date d'impression: ${new Date().toLocaleDateString('fr-FR')}`, pageWidth - 160, 70);

  let currentY = 110;

  // Planning Summary
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.progress === 100).length;
  const inProgressTasks = tasks.filter(t => t.progress > 0 && t.progress < 100).length;
  const notStartedTasks = tasks.filter(t => t.progress === 0).length;
  const delayedTasks = tasks.filter(t => {
    return t.progress < 100 && new Date(t.end) < new Date();
  }).length;
  const overallProgress = totalTasks > 0 ? (tasks.reduce((sum, t) => sum + t.progress, 0) / totalTasks).toFixed(2) : 0;

  doc.setFontSize(14);
  doc.setTextColor(40);
  doc.text('1. Résumé du Planning', 40, currentY);
  
  autoTable(doc, {
    startY: currentY + 15,
    theme: 'grid',
    headStyles: { fillColor: [41, 128, 185], textColor: 255 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 150 } },
    body: [
      ['Total des tâches', String(totalTasks)],
      ['Tâches terminées', String(completedTasks)],
      ['En cours', String(inProgressTasks)],
      ['Non commencées', String(notStartedTasks)],
      ['Tâches en retard', String(delayedTasks)],
      ['Avancement global', `${overallProgress} %`]
    ],
  });

  currentY = (doc as any).lastAutoTable.finalY + 30;

  let sectionNum = 2;

  // Task List
  if (options.taskList) {
    doc.setFontSize(14);
    doc.setTextColor(40);
    doc.text(`${sectionNum}. Liste des Tâches`, 40, currentY);
    sectionNum++;

    const taskRows = tasks.map(t => [
      t.displayNumber ? `${t.displayNumber} ${t.name}` : t.name,
      new Date(t.startDate || t.start).toLocaleDateString('fr-FR'),
      new Date(t.endDate || t.end).toLocaleDateString('fr-FR'),
      t.duration ? `${t.duration} j` : '-',
      `${t.progress || 0} %`,
      t.status || 'À faire',
      t.responsible || '-'
    ]);

    autoTable(doc, {
      startY: currentY + 15,
      theme: 'striped',
      headStyles: { fillColor: [52, 73, 94], textColor: 255 },
      head: [['Tâche', 'Début', 'Fin', 'Durée', 'Prog.', 'Statut', 'Responsable']],
      body: taskRows,
      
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
  }

  // Gantt Chart
  if (options.ganttChart) {
    // We need to find the DOM element containing the Gantt chart
    const ganttElement = document.getElementById('gantt-chart-container');
    if (ganttElement) {
      // Add a page break if we are too low on the page
      if (currentY > doc.internal.pageSize.getHeight() - 200) {
        doc.addPage();
        currentY = 40;
      }

      doc.setFontSize(14);
      doc.setTextColor(40);
      doc.text(`${sectionNum}. Diagramme de Gantt`, 40, currentY);
      sectionNum++;

      try {
        const canvas = await html2canvas(ganttElement as HTMLElement, { 
          scale: 2, 
          useCORS: true,
          logging: false
        });
        
        const imgData = canvas.toDataURL('image/jpeg', 1.0);
        const imgProps = doc.getImageProperties(imgData);
        
        // Calculate dimensions to fit A4 width
        const pdfWidth = pageWidth - 80; // 40pt margin on each side
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        
        // If the height is greater than the remaining page height, it will overflow
        // We can either scale it down more or let it split (jsPDF doesn't auto-split images)
        // For simplicity, we just add it scaled to fit width. If it's very tall, we might need to add logic,
        // but typically a Gantt chart is wide, not extremely tall, or we can scale to fit page if needed.
        let renderHeight = pdfHeight;
        let renderWidth = pdfWidth;
        const remainingHeight = doc.internal.pageSize.getHeight() - (currentY + 20) - 40; // 40pt bottom margin
        
        if (renderHeight > remainingHeight) {
           // If we're not at the top of the page, move to a new page to give it maximum room
           if (currentY > 80) {
             doc.addPage();
             currentY = 40;
           }
           
           // If it still doesn't fit, scale it to fit the page height
           const maxPageHeight = doc.internal.pageSize.getHeight() - 80;
           if (renderHeight > maxPageHeight) {
             renderHeight = maxPageHeight;
             renderWidth = (imgProps.width * renderHeight) / imgProps.height;
           }
        }
        
        // Center the image if it was scaled down in width
        const xOffset = 40 + (pdfWidth - renderWidth) / 2;

        doc.addImage(imgData, 'JPEG', xOffset, currentY + 15, renderWidth, renderHeight);
      } catch (err) {
        console.error("Error capturing Gantt chart:", err);
        doc.setFontSize(10);
        doc.setTextColor(200, 0, 0);
        doc.text("Erreur lors de la capture du diagramme de Gantt.", 40, currentY + 15);
      }
    }
  }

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
    doc.save(`Planning_${project.name || 'export'}.pdf`);
  }
};

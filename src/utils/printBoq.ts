import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BRANDING } from '../config/branding';

export const generateBoqPDF = (initialProject: any, data: any[], columns: any[], action: 'print' | 'download' = 'print') => {
  const savedProjects = localStorage.getItem('civiltrack_projects');
  let project = initialProject;
  if (savedProjects) {
    const parsed = JSON.parse(savedProjects);
    const found = parsed.find((p: any) => String(p.id) === String(initialProject.id));
    if (found) {
      project = found;
    }
  }
  const doc = new jsPDF('l', 'pt', 'a4'); // Landscape for BOQ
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
  doc.text("Bordereau des Prix (BOQ)", 40, 80);

  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Projet: ${project.name || project.title || 'N/A'}`, 40, 100);
  doc.text(`Client: ${project.client || 'N/A'}`, 40, 115);
  doc.text(`Marché N°: ${project.contractNumber || 'N/A'}`, 40, 130);
  doc.text(`Date d'impression: ${new Date().toLocaleDateString('fr-FR')}`, pageWidth - 160, 45);

  // Filter columns to only those protected (the core BOQ columns) or all? Let's just use the core ones or all.
  // The user wants: Item Number, Description, Unit, Contract Quantity, Unit Price, Contract Amount, Executed Quantity, Executed Amount, Remaining Quantity, Remaining Amount, Progress (%)
  const cols = [
    { header: 'N°', dataKey: 'id' },
    { header: 'Désignation', dataKey: 'desc' },
    { header: 'Unité', dataKey: 'unit' },
    { header: 'Qté Marché', dataKey: 'qty' },
    { header: 'Prix U.', dataKey: 'price' },
    { header: 'Montant', dataKey: 'amount' },
    { header: 'Qté Exéc.', dataKey: 'execQty' },
    { header: 'Montant Exéc.', dataKey: 'execAmt' },
    { header: 'Qté Rest.', dataKey: 'remQty' },
    { header: 'Montant Rest.', dataKey: 'remAmt' },
    { header: 'Prog.', dataKey: 'progress' }
  ];

  const formatCurrency = (val: any) => {
    const num = parseNum(val);
    if (num === 0 && val !== 0 && val !== "0" && val !== "") return "";
    return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);
  };

  const formatNum = (val: any) => {
    const num = parseNum(val);
    if (num === 0 && val !== 0 && val !== "0" && val !== "") return "";
    return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(num);
  };

  const parseNum = (val: any) => {
    if (typeof val === 'number') return val;
    if (!val) return 0;
    const str = String(val).replace(/\s/g, '').replace(',', '.');
    const num = parseFloat(str);
    return isNaN(num) ? 0 : num;
  };

  const tableData = data.map(row => {
    const qty = parseNum(row.qty);
    const price = parseNum(row.price);
    const amount = parseNum(row.amount) || (qty * price) || 0;
    const execQty = parseNum(row.execQty);
    const execAmt = parseNum(row.execAmt) || (execQty * price) || 0;
    
    let remQty = qty - execQty;
    let remAmt = amount - execAmt;
    if (remQty === 0 && qty !== execQty) {
      // In case qty and execQty are 0 but somehow shouldn't be
    }

    const progress = qty > 0 ? (execQty / qty) * 100 : 0;
    return {
      id: row.id,
      desc: row.desc,
      unit: row.unit,
      qty: formatNum(row.qty),
      price: formatCurrency(row.price),
      amount: formatCurrency(amount),
      execQty: formatNum(row.execQty),
      execAmt: formatCurrency(execAmt),
      remQty: remQty === 0 && qty !== execQty ? '' : formatNum(remQty),
      remAmt: remAmt === 0 && amount !== execAmt ? '' : formatCurrency(remAmt),
      progress: progress.toFixed(2) + ' %'
    };
  });

  autoTable(doc, {
    startY: 150,
    theme: 'grid',
    headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 8 },
    bodyStyles: { fontSize: 8 },
    columns: cols,
    body: tableData,
    columnStyles: {
      0: { cellWidth: 40 },
      1: { cellWidth: 'auto' }, // desc
      2: { cellWidth: 40 }, // unit
      3: { halign: 'right' }, // qty
      4: { halign: 'right' }, // price
      5: { halign: 'right' }, // amount
      6: { halign: 'right' }, // execQty
      7: { halign: 'right' }, // execAmt
      8: { halign: 'right' }, // remQty
      9: { halign: 'right' }, // remAmt
      10: { halign: 'right', cellWidth: 40 } // progress
    }
  });

  const finalY = (doc as any).lastAutoTable.finalY || 120;
  
  // Calculate Totals
  const sumContractAmount = data.reduce((sum, item) => {
    const amount = parseNum(item.amount) || (parseNum(item.qty) * parseNum(item.price)) || 0;
    return sum + amount;
  }, 0);
  
  const sumExecutedAmount = data.reduce((sum, item) => {
    const execAmt = parseNum(item.execAmt) || (parseNum(item.execQty) * parseNum(item.price)) || 0;
    return sum + execAmt;
  }, 0);
  
  const sumRemainingAmount = sumContractAmount - sumExecutedAmount;
  const sumContractQty = data.reduce((sum, item) => sum + (parseNum(item.qty) || 0), 0);
  const sumExecutedQty = data.reduce((sum, item) => sum + (parseNum(item.execQty) || 0), 0);
  const overallPhysicalProgress = sumContractQty > 0 ? (sumExecutedQty / sumContractQty) * 100 : 0;
  const overallFinancialProgress = sumContractAmount > 0 ? (sumExecutedAmount / sumContractAmount) * 100 : 0;

  // Add Summary
  if (finalY + 150 > doc.internal.pageSize.getHeight()) {
    doc.addPage();
  }

  const currentY = (doc as any).lastAutoTable.finalY ? (doc as any).lastAutoTable.finalY + 30 : 50;

  doc.setFontSize(14);
  doc.setTextColor(40);
  doc.text('Résumé Financier', 40, currentY);

  autoTable(doc, {
    startY: currentY + 15,
    theme: 'grid',
    headStyles: { fillColor: [52, 73, 94], textColor: 255 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 200 } },
    body: [
      ['Montant Total du Marché', formatCurrency(sumContractAmount) + ' ' + (project.currency || 'MAD')],
      ['Montant Total Exécuté', formatCurrency(sumExecutedAmount) + ' ' + (project.currency || 'MAD')],
      ['Montant Restant', formatCurrency(sumRemainingAmount) + ' ' + (project.currency || 'MAD')],
      ['Avancement Physique Global', overallPhysicalProgress.toFixed(2) + ' %'],
      ['Avancement Financier Global', overallFinancialProgress.toFixed(2) + ' %']
    ],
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
    doc.save(`BOQ_${project.name || 'export'}.pdf`);
  }
};

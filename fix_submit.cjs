const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

const startStr = 'const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {';
const endStr = 'return (\n    <div className="max-w-5xl mx-auto space-y-6 pb-12 relative">';

const newSubmit = `const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    try {
      // Formatting the end date for display
      let formattedStartDate = 'N/A';
      if (formData.serviceOrderDate) {
        const date = new Date(formData.serviceOrderDate);
        if (!isNaN(date.getTime())) {
          const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
          formattedStartDate = \`\${months[date.getMonth()]} \${date.getFullYear()}\`;
        }
      }

      let formattedEndDate = 'N/A';
      if (endDate) {
        const date = new Date(endDate);
        if (!isNaN(date.getTime())) {
          const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
          formattedEndDate = \`\${months[date.getMonth()]} \${date.getFullYear()}\`;
        }
      }

      const budgetValue = parseFloat(formData.budget);
      let formattedBudget = 'N/A';
      if (!isNaN(budgetValue)) {
        if (budgetValue >= 1000000) {
          formattedBudget = \`\${(budgetValue / 1000000).toLocaleString('fr-FR', {maximumFractionDigits: 1})} M \${formData.currency === 'USD' ? '$' : formData.currency === 'EUR' ? '€' : 'DH'}\`;
        } else {
          formattedBudget = \`\${budgetValue.toLocaleString('fr-FR')} \${formData.currency === 'USD' ? '$' : formData.currency === 'EUR' ? '€' : 'DH'}\`;
        }
      }

      const savedProjects = localStorage.getItem('civiltrack_projects');
      let projects = savedProjects ? JSON.parse(savedProjects) : [];
      if (!Array.isArray(projects)) {
        projects = [];
      }

      let finalProjectData: any = {};
      const currentId = isEditMode && id ? parseInt(id, 10) : Date.now();

      if (isEditMode) {
        const existingProject = projects.find((p: any) => String(p.id) === String(currentId));
        if (existingProject) {
          finalProjectData = { ...existingProject };
        }
      } else {
        finalProjectData.status = 'Planification';
        finalProjectData.progress = 0;
        finalProjectData.documents = [];
      }

      // Update fields with non-undefined values
      finalProjectData.id = currentId;
      if (formData.title !== undefined) finalProjectData.name = formData.title;
      if (formData.client !== undefined) finalProjectData.client = formData.client;
      finalProjectData.budget = formattedBudget;
      if (formData.budget !== undefined) finalProjectData.rawBudget = formData.budget;
      if (formData.currency !== undefined) finalProjectData.currency = formData.currency;
      if (formData.location !== undefined) finalProjectData.location = formData.location;
      finalProjectData.startDate = formattedStartDate;
      finalProjectData.endDate = formattedEndDate;
      if (formData.serviceOrderDate !== undefined) finalProjectData.rawStartDate = formData.serviceOrderDate;
      if (duration !== undefined) finalProjectData.duration = duration;
      if (projectImage !== undefined) finalProjectData.image = projectImage || 'https://images.unsplash.com/photo-1541888081628-912b7f300c3b?w=800&auto=format&fit=crop&q=60';
      if (boqFile !== undefined) finalProjectData.boqFile = boqFile;
      if (contractFile !== undefined) finalProjectData.contractFile = contractFile;
      if (formData.contractNumber !== undefined) finalProjectData.contractNumber = formData.contractNumber;
      if (formData.subject !== undefined) finalProjectData.subject = formData.subject;
      if (formData.company !== undefined) finalProjectData.company = formData.company;
      if (formData.controlBureau !== undefined) finalProjectData.controlBureau = formData.controlBureau;
      if (formData.designOffice !== undefined) finalProjectData.designOffice = formData.designOffice;
      if (formData.laboratory !== undefined) finalProjectData.laboratory = formData.laboratory;
      if (formData.gps !== undefined) finalProjectData.gps = formData.gps;
      if (formData.serviceOrderDate !== undefined) finalProjectData.serviceOrderDate = formData.serviceOrderDate;
      if (stakeholders !== undefined) finalProjectData.stakeholders = stakeholders;
      if (formData.status !== undefined) finalProjectData.status = formData.status;
      finalProjectData.contractAmount = formData.contractAmount ? parseFloat(formData.contractAmount) : (finalProjectData.contractAmount || 0);
      finalProjectData.durationDays = duration ? parseInt(duration) : (finalProjectData.durationDays || 0);

      // Handle documents for edit mode
      let newDocs = Array.isArray(finalProjectData.documents) ? [...finalProjectData.documents] : [];
      
      if (contractFile && contractFile.name) {
         const isNewContract = !finalProjectData.contractFile || contractFile.name !== finalProjectData.contractFile.name;
         if (isNewContract) {
             const existingContractIdx = newDocs.findIndex(d => d && d.documentType === 'contract');
             if (existingContractIdx !== -1) {
                const existingContract = { ...newDocs[existingContractIdx] };
                const history = Array.isArray(existingContract.history) ? [...existingContract.history] : [];
                history.push({
                   version: existingContract.version || 1,
                   uploadDate: existingContract.date,
                   uploadedBy: 'Système',
                   size: existingContract.size,
                   dataUrl: existingContract.data
                });
                newDocs[existingContractIdx] = {
                  ...existingContract,
                  history,
                  name: contractFile.name,
                  date: contractFile.date || new Date().toISOString(),
                  size: contractFile.size || 0,
                  data: contractFile.content,
                  version: (existingContract.version || 1) + 1
                };
             } else {
                newDocs.push({
                  id: \`contract-\${Date.now()}\`,
                  name: contractFile.name,
                  type: 'pdf',
                  date: contractFile.date || new Date().toISOString(),
                  size: contractFile.size || 0,
                  data: contractFile.content,
                  documentType: 'contract',
                  version: 1,
                  history: []
                });
             }
         }
      }
      
      if (boqFile && boqFile.name) {
         const isNewBoq = !finalProjectData.boqFile || boqFile.name !== finalProjectData.boqFile.name;
         if (isNewBoq) {
             const existingBoqIdx = newDocs.findIndex(d => d && d.documentType === 'boq');
             if (existingBoqIdx !== -1) {
                const existingBoq = { ...newDocs[existingBoqIdx] };
                const history = Array.isArray(existingBoq.history) ? [...existingBoq.history] : [];
                history.push({
                   version: existingBoq.version || 1,
                   uploadDate: existingBoq.date,
                   uploadedBy: 'Système',
                   size: existingBoq.size,
                   dataUrl: existingBoq.data
                });
                newDocs[existingBoqIdx] = {
                  ...existingBoq,
                  history,
                  name: boqFile.name,
                  date: boqFile.date || new Date().toISOString(),
                  size: boqFile.size || 0,
                  data: boqFile.content,
                  version: (existingBoq.version || 1) + 1
                };
             } else {
                newDocs.push({
                  id: \`boq-\${Date.now()}\`,
                  name: boqFile.name,
                  type: 'excel',
                  date: boqFile.date || new Date().toISOString(),
                  size: boqFile.size || 0,                  
                  data: boqFile.content,
                  documentType: 'boq',
                  version: 1,
                  history: []
                });
             }
         }
      }

      finalProjectData.documents = newDocs;

      if (isEditMode) {
        projects = projects.map((p: any) => String(p.id) === String(finalProjectData.id) ? finalProjectData : p);
      } else {
        projects = [finalProjectData, ...projects];
      }

      localStorage.setItem('civiltrack_projects', JSON.stringify(projects));
      
      try {
        window.dispatchEvent(new Event('projectsUpdated'));
        window.dispatchEvent(new CustomEvent('projectUpdated', { detail: { projectId: finalProjectData.id } }));
      } catch (evtErr) {
        console.warn("Event dispatch failed", evtErr);
      }
      
      setShowToast(true);
      setToastMessage(isEditMode ? 'Projet mis à jour avec succès.' : 'Projet créé avec succès.');
      setIsDirty(false); // Reset dirty state since we saved
      
      if (!isEditMode) {
        setTimeout(() => {
          navigate('/projects');
        }, 1500);
      } else {
        setTimeout(() => {
          setShowToast(false);
        }, 3000);
      }
    } catch (e) {
      console.error('Error saving project:', e);
      if (e instanceof DOMException && e.name === 'QuotaExceededError') {
         alert('Erreur : Espace de stockage insuffisant pour sauvegarder le projet avec ses documents (limite de 5 Mo dépassée). Veuillez réduire la taille de vos fichiers.');
      } else {
         alert('Une erreur inattendue est survenue lors de la sauvegarde : ' + (e instanceof Error ? e.message : 'Erreur inconnue'));
      }
    }
  };

  `;
  
const startIdx = content.indexOf(startStr);
const endIdx = content.indexOf(endStr);
content = content.substring(0, startIdx) + newSubmit + content.substring(endIdx);
fs.writeFileSync('src/pages/NewProject.tsx', content);

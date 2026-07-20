const fs = require('fs');
let content = fs.readFileSync('src/pages/NewProject.tsx', 'utf8');

const oldProjectData = `    const projectData = {
      id: isEditMode ? parseInt(id, 10) : Date.now(),
      name: formData.title,
      client: formData.client,
      status: 'Planification',
      progress: 0,
      budget: formattedBudget,
      rawBudget: formData.budget,
      currency: formData.currency,
      location: formData.location,
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      rawStartDate: formData.serviceOrderDate,
      duration: duration,
      image: projectImage || 'https://images.unsplash.com/photo-1541888081628-912b7f300c3b?w=800&auto=format&fit=crop&q=60',
      boqFile: boqFile,
      contractFile: contractFile,
      contractNumber: formData.contractNumber,
      subject: formData.subject,
      company: formData.company,
      controlBureau: formData.controlBureau,
      laboratory: formData.laboratory,
      gps: formData.gps,
      serviceOrderDate: formData.serviceOrderDate,
      stakeholders: stakeholders,
      documents: [] as any[],
    };`;

const newProjectData = `    const projectData: any = {
      id: isEditMode ? parseInt(id, 10) : Date.now(),
      name: formData.title,
      client: formData.client,
      budget: formattedBudget,
      rawBudget: formData.budget,
      currency: formData.currency,
      location: formData.location,
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      rawStartDate: formData.serviceOrderDate,
      duration: duration,
      image: projectImage || 'https://images.unsplash.com/photo-1541888081628-912b7f300c3b?w=800&auto=format&fit=crop&q=60',
      boqFile: boqFile,
      contractFile: contractFile,
      contractNumber: formData.contractNumber,
      subject: formData.subject,
      company: formData.company,
      controlBureau: formData.controlBureau,
      designOffice: formData.designOffice,
      laboratory: formData.laboratory,
      gps: formData.gps,
      serviceOrderDate: formData.serviceOrderDate,
      stakeholders: stakeholders,
    };

    if (!isEditMode) {
      projectData.status = 'Planification';
      projectData.progress = 0;
      projectData.documents = [];
    }`;

content = content.replace(oldProjectData, newProjectData);
fs.writeFileSync('src/pages/NewProject.tsx', content);

const formData = {
    title: 'New Title',
    client: 'New Client',
    status: 'Actif',
};
const stakeholders = [{ id: 1, name: 'Stakeholder' }];
const duration = '100';
const id = 123;
const isEditMode = true;

const savedProjects = [{ id: 123, name: 'Old Title', client: 'Old Client', status: 'Planification', stakeholders: [] }];
let projects = savedProjects;

let finalProjectData = {};
const currentId = isEditMode && id ? parseInt(id, 10) : Date.now();
if (isEditMode) {
  const existingProject = projects.find(p => String(p.id) === String(currentId));
  if (existingProject) {
    finalProjectData = { ...existingProject };
  }
}

finalProjectData.id = currentId;
if (formData.title !== undefined) finalProjectData.name = formData.title;
if (formData.client !== undefined) finalProjectData.client = formData.client;

console.log("finalProjectData", finalProjectData);

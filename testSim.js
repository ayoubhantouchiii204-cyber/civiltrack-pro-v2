const fs = require('fs');

const savedProjects = JSON.stringify([{ id: 1, name: 'Old' }]);
const isEditMode = true;
const id = "1";
const formData = { title: 'New', contractAmount: '1000' };

let projects = savedProjects ? JSON.parse(savedProjects) : [];
let finalProjectData = {};
const currentId = isEditMode && id ? parseInt(id, 10) : Date.now();

const existingProject = projects.find(p => String(p.id) === String(currentId));
if (existingProject) {
  finalProjectData = { ...existingProject };
} else {
  console.log("NOT FOUND!");
}

finalProjectData.id = currentId;
if (formData.title !== undefined) finalProjectData.name = formData.title;

if (isEditMode) {
  projects = projects.map(p => String(p.id) === String(finalProjectData.id) ? finalProjectData : p);
} else {
  projects = [finalProjectData, ...projects];
}

console.log("Updated projects:", projects);

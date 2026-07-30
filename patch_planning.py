import re

with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

import_statement = "import { syncOriginalDates } from '../utils/dateUtils';"
if "syncOriginalDates" not in content:
    content = content.replace("import { calculateRemainingDays } from \"../utils/dateUtils\";", "import { calculateRemainingDays, syncOriginalDates } from \"../utils/dateUtils\";")

# Patch saveTasksToProject
old_save = """  const saveTasksToProject = (project: any, tasksToSave: AppTask[], allProjects: any[] = projects, deletedBoqIds?: string[]) => {
    markSaved();
    const updatedProjects = allProjects.map(p => {
      if (p.id === project.id) {
        return { 
          ...p, 
          planningTasks: tasksToSave,"""

new_save = """  const saveTasksToProject = (project: any, tasksToSave: AppTask[], allProjects: any[] = projects, deletedBoqIds?: string[]) => {
    markSaved();
    
    // Sync original dates before saving
    const syncedTasks = tasksToSave.map(t => syncOriginalDates(t, project));
    
    const updatedProjects = allProjects.map(p => {
      if (p.id === project.id) {
        return { 
          ...p, 
          planningTasks: syncedTasks,"""

if old_save in content:
    content = content.replace(old_save, new_save)
else:
    print("Could not find old_save")

with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)


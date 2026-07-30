import re

with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

confirm_delete = """
  const confirmDeleteTask = () => {
    if (!taskToDelete) return;
    
    let newTasks = tasks.filter(t => t.id !== taskToDelete.id);
    newTasks = newTasks.map(t => ({
      ...t,
      dependencies: t.dependencies ? t.dependencies.filter(d => d !== taskToDelete.id) : []
    }));
    
    const sortedTasks = sortAndRenumberTasks(newTasks);
    
    if (taskToDelete.boqId) {
      const newDeletedIds = [...(selectedProject.deletedBoqTasks || []), taskToDelete.boqId];
      setTasks(sortedTasks);
      saveTasksToProject(selectedProject, sortedTasks, projects, newDeletedIds);
    } else {
      setTasks(sortedTasks);
      saveTasksToProject(selectedProject, sortedTasks);
    }
    
    setTaskToDelete(null);
    setToastMessage('Tâche supprimée avec succès.');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };
"""

content = re.sub(
    r'  const confirmDeleteTask = \(\) => \{.*?setTimeout\(\(\) => setShowToast\(false\), 3000\);\s*\};',
    confirm_delete.strip(),
    content,
    flags=re.DOTALL
)

multi_delete = """
  const handleDeleteSelectedTasks = () => {
    if (selectedTaskIds.length === 0) return;
    const initialLen = tasks.length;
    
    const tasksToRemove = tasks.filter(t => selectedTaskIds.includes(t.id));
    const newBoqIdsToRemove = tasksToRemove.filter(t => t.boqId).map(t => t.boqId);
    const newDeletedIds = [...(selectedProject.deletedBoqTasks || []), ...newBoqIdsToRemove];
    
    let remainingTasks = tasks.filter(t => !selectedTaskIds.includes(t.id));
    remainingTasks = remainingTasks.map(t => ({
      ...t,
      dependencies: t.dependencies ? t.dependencies.filter(d => !selectedTaskIds.includes(d)) : []
    }));
    
    const deletedCount = initialLen - remainingTasks.length;
    
    const sortedTasks = sortAndRenumberTasks(remainingTasks);
    setTasks(sortedTasks);
    
    if (newBoqIdsToRemove.length > 0) {
      saveTasksToProject(selectedProject, sortedTasks, projects, newDeletedIds);
    } else {
      saveTasksToProject(selectedProject, sortedTasks);
    }
    
    setIsSelectionMode(false);
    setSelectedTaskIds([]);
    setShowDeleteConfirm(false);
    
    setToastMessage(`${deletedCount} tâche(s) supprimée(s) avec succès.`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };
"""

content = re.sub(
    r'  const handleDeleteSelectedTasks = \(\) => \{.*?setTimeout\(\(\) => setShowToast\(false\), 3000\);\s*\};',
    multi_delete.strip(),
    content,
    flags=re.DOTALL
)

with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)


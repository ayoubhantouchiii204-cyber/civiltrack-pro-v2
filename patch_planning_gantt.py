import re

with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

old_map = "const ganttTasks: GanttTask[] = sortedAppTasks.map(t => {"
new_map = "  let ganttTasks: GanttTask[] = sortedAppTasks.map(t => {"
content = content.replace(old_map, new_map)

old_end = """    };
  });"""
new_end = """    };
  });

  if (selectedProject?.suspensionDate) {
    const susStart = new Date(selectedProject.suspensionDate);
    const susEnd = selectedProject.resumptionDate ? new Date(selectedProject.resumptionDate) : new Date(); 
    // If no resumption yet, we extend it to today, or maybe 30 days ahead so it shows clearly.
    // If we extend it 30 days ahead, the user will see a large red block.
    if (!selectedProject.resumptionDate) {
      susEnd.setDate(susStart.getDate() + 30);
    }
    
    // Check if we already have a task with id suspension_band
    const existing = ganttTasks.find(t => t.id === 'suspension_band');
    if (!existing) {
        ganttTasks.unshift({
          start: susStart,
          end: susEnd,
          name: "Ordre de Service d'Arrêt (Suspension)",
          id: 'suspension_band',
          type: 'project',
          progress: 0,
          isDisabled: true,
          styles: { backgroundColor: 'rgba(239, 68, 68, 0.4)', progressColor: 'transparent', backgroundSelectedColor: 'rgba(239, 68, 68, 0.5)' }
        });
    }
  }

  // If ganttTasks is empty, provide a dummy to avoid crash
  if (ganttTasks.length === 0) {
    ganttTasks.push({
      start: new Date(),
      end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      name: 'Aucune tâche',
      id: 'dummy',
      type: 'task',
      progress: 0,
      isDisabled: true,
      styles: { backgroundColor: '#94a3b8', progressColor: '#cbd5e1' }
    });
  }
"""
content = content.replace(old_end, new_end)

with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)


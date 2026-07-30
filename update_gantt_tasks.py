import re

with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

# Replace the Gantt tasks mapping block
pattern = re.compile(r'let ganttTasks: GanttTask\[\] = sortedAppTasks\.map\(t => \{.*?if \(selectedProject\?\.suspensionDate\) \{', re.DOTALL)

replacement = """
  const projectSuspensions = useMemo(() => {
    let suspensions: { start: Date, end: Date, duration: number }[] = [];
    if (selectedProject?.workOrders && Array.isArray(selectedProject.workOrders) && selectedProject.workOrders.length > 0) {
      const sortedWOs = [...selectedProject.workOrders].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      let suspensionStart: Date | null = null;
      
      for (const wo of sortedWOs) {
        if (wo.type === "Ordre d'Arrêt") {
          suspensionStart = new Date(wo.date);
          suspensionStart.setHours(0, 0, 0, 0);
        } else if (wo.type === "Ordre de Reprise" && suspensionStart !== null) {
          const resumptionDate = new Date(wo.date);
          resumptionDate.setHours(0, 0, 0, 0);
          const duration = Math.floor((resumptionDate.getTime() - suspensionStart.getTime()) / (1000 * 3600 * 24));
          if (duration > 0) {
            suspensions.push({ start: suspensionStart, end: resumptionDate, duration });
          }
          suspensionStart = null;
        }
      }
      if (suspensionStart !== null) {
         // Current suspension is ongoing
         const now = new Date();
         now.setHours(0,0,0,0);
         // Project 30 days ahead for visual representation
         const endDisp = new Date(now);
         endDisp.setDate(now.getDate() + 30);
         suspensions.push({ start: suspensionStart, end: endDisp, duration: Math.floor((endDisp.getTime() - suspensionStart.getTime()) / (1000 * 3600 * 24)) });
      }
    } else if (selectedProject?.suspensionDate) {
        const susDate = new Date(selectedProject.suspensionDate);
        susDate.setHours(0,0,0,0);
        const resDate = selectedProject.resumptionDate ? new Date(selectedProject.resumptionDate) : new Date(new Date().setDate(new Date().getDate() + 30));
        resDate.setHours(0,0,0,0);
        if (resDate >= susDate) {
          suspensions.push({ start: susDate, end: resDate, duration: Math.floor((resDate.getTime() - susDate.getTime()) / (1000 * 3600 * 24)) });
        }
    }
    return suspensions;
  }, [selectedProject]);

  let ganttTasks: GanttTask[] = sortedAppTasks.map(t => {
    let start = new Date(t.startDate);
    if (isNaN(start.getTime())) start = new Date();
    let end = new Date(t.endDate);
    if (isNaN(end.getTime())) {
      end = new Date(start);
      end.setDate(start.getDate() + (t.duration || 1));
    }
    
    // Check if task has any suspension overlaps
    const overlaps = projectSuspensions.some(sus => {
      return (start <= sus.end && end >= sus.start);
    });

    const hasGradient = overlaps && t.progress < 100;
    const baseColor = t.progress >= 100 ? '#22c55e' : '#3b82f6';

    return {
      id: t.id,
      name: t.displayNumber ? `${t.displayNumber} ${t.name}` : t.name,
      start,
      end,
      dependencies: t.dependencies,
      progress: t.progress,
      type: 'task',
      isDisabled: false,
      styles: {
        progressColor: hasGradient ? `url(#prog-grad-${t.id})` : baseColor,
        progressSelectedColor: hasGradient ? `url(#prog-grad-${t.id})` : (t.progress >= 100 ? '#16a34a' : '#2563eb'),
        backgroundColor: hasGradient ? `url(#bg-grad-${t.id})` : '#cbd5e1',
        backgroundSelectedColor: hasGradient ? `url(#bg-grad-${t.id})` : '#94a3b8',
      }
    };
  });

  if (selectedProject?.suspensionDate) {"""

if pattern.search(content):
    content = pattern.sub(replacement, content)
    print("Gantt mapping updated")
else:
    print("Pattern not found!")

with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)


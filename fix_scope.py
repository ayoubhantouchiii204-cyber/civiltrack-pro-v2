import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

# 1. Remove computedEndDate from its current location
compute_block = """  const computedEndDate = React.useMemo(() => {
    if (formData.serviceOrderDate && duration) {
      const days = parseInt(duration, 10);
      if (!isNaN(days)) {
        let totalSuspensionDays = 0;
        const sortedWOs = [...workOrders].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        let suspensionStart: number | null = null;
        
        for (const wo of sortedWOs) {
          if (wo.type === "Ordre d'Arrêt") {
            suspensionStart = new Date(wo.date).getTime();
          } else if (wo.type === "Ordre de Reprise" && suspensionStart !== null) {
            const resumptionDate = new Date(wo.date).getTime();
            totalSuspensionDays += Math.floor((resumptionDate - suspensionStart) / (1000 * 3600 * 24));
            suspensionStart = null;
          }
        }

        const start = new Date(formData.serviceOrderDate);
        start.setDate(start.getDate() + days + totalSuspensionDays);
        return start.toISOString().split('T')[0];
      }
    }
    return '';
  }, [formData.serviceOrderDate, duration, workOrders]);"""
content = content.replace(compute_block, "")

# 2. Insert it before the useEffects
insert_target = """  const { registerAutoSave, markSaved, markSaving, markError } = useAutoSave();"""
insert_replacement = compute_block + "\n  const { registerAutoSave, markSaved, markSaving, markError } = useAutoSave();"
content = content.replace(insert_target, insert_replacement)

with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)


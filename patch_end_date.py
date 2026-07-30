import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

# 1. Remove endDate state
state_target = """  const [duration, setDuration] = useState('');
  const [endDate, setEndDate] = useState('');"""
state_replacement = """  const [duration, setDuration] = useState('');"""
content = content.replace(state_target, state_replacement)

# 2. Compute endDate during render
compute_target = """  const [stakeholderToDelete, setStakeholderToDelete] = useState<number | null>(null);"""
compute_replacement = """  const computedEndDate = React.useMemo(() => {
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
  }, [formData.serviceOrderDate, duration, workOrders]);

  const [stakeholderToDelete, setStakeholderToDelete] = useState<number | null>(null);"""
content = content.replace(compute_target, compute_replacement)

# 3. Remove useEffect
effect_target = """  useEffect(() => {
    if (formData.serviceOrderDate && duration) {
      const start = new Date(formData.serviceOrderDate);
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

        start.setDate(start.getDate() + days + totalSuspensionDays);
        // Format to YYYY-MM-DD for input type="date"
        setEndDate(start.toISOString().split('T')[0]);
      }
    } else {
      setEndDate('');
    }
  }, [formData.serviceOrderDate, duration, workOrders]);"""
content = content.replace(effect_target, "")

# 4. Replace endDate with computedEndDate in save effect
save_target1 = """              endDate: endDate || 'N/A'"""
save_replacement1 = """              endDate: computedEndDate || 'N/A'"""
content = content.replace(save_target1, save_replacement1)

save_target2 = """  }, [isDirty, formData, duration, endDate, isEditMode, id]);"""
save_replacement2 = """  }, [isDirty, formData, duration, computedEndDate, isEditMode, id, workOrders]);"""
content = content.replace(save_target2, save_replacement2)

# 5. Replace in render logic
render_target1 = """      if (endDate) {
        const date = new Date(endDate);"""
render_replacement1 = """      if (computedEndDate) {
        const date = new Date(computedEndDate);"""
content = content.replace(render_target1, render_replacement1)

input_target1 = """                  value={endDate}
                  disabled"""
input_replacement1 = """                  value={computedEndDate}
                  disabled"""
content = content.replace(input_target1, input_replacement1)

# Ensure React import is there (it usually is)
with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)


import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

target = """  useEffect(() => {
    if (formData.serviceOrderDate && duration) {
      const start = new Date(formData.serviceOrderDate);
      const days = parseInt(duration, 10);
      if (!isNaN(days)) {
        start.setDate(start.getDate() + days);
        // Format to YYYY-MM-DD for input type="date"
        setEndDate(start.toISOString().split('T')[0]);
      }
    } else {
      setEndDate('');
    }
  }, [formData.serviceOrderDate, duration]);"""

replacement = """  useEffect(() => {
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

if target in content:
    content = content.replace(target, replacement)
    print("Effect updated")
else:
    print("Effect not found")

with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)

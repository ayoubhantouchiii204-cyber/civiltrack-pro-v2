import re

with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

target = re.compile(r'  const validateWOSequence = \(wos: any\[\]\) => \{.*?(?=  const handleSaveWO = \(\) => \{)', re.DOTALL)

replacement = """  const validateWOSequence = (wos: any[]) => {
    const sorted = [...wos].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    let inSuspension = false;
    let lastSuspensionDate = 0;
    
    if (!formData.serviceOrderDate && wos.length > 0) {
      return "L'ordre de service de démarrage doit être renseigné avant d'ajouter un historique.";
    }
    const startDate = formData.serviceOrderDate ? new Date(formData.serviceOrderDate).getTime() : 0;
    
    // Check if resumption exists without any suspension at all
    const hasSuspension = wos.some(w => w.type === "Ordre d'Arrêt");
    const hasResumption = wos.some(w => w.type === "Ordre de Reprise");
    if (hasResumption && !hasSuspension) {
      return "Un Ordre de Reprise nécessite un Ordre d'Arrêt préalable.";
    }

    for (const wo of sorted) {
      const woDate = new Date(wo.date).getTime();
      if (wo.type === "Ordre d'Arrêt") {
        if (woDate <= startDate) return "La date de l'Ordre d'Arrêt doit être ultérieure à la date de l'Ordre de Service (OS).";
        if (inSuspension) return "Deux ordres d'arrêt consécutifs ne sont pas autorisés.";
        inSuspension = true;
        lastSuspensionDate = woDate;
      } else if (wo.type === "Ordre de Reprise") {
        if (!inSuspension) {
           return "La date de l'Ordre de Reprise doit être ultérieure à la date de l'Ordre d'Arrêt.";
        }
        if (woDate <= lastSuspensionDate) {
           return "La date de l'Ordre de Reprise doit être ultérieure à la date de l'Ordre d'Arrêt.";
        }
        inSuspension = false;
      }
    }
    return null;
  };

"""

if target.search(content):
    content = target.sub(replacement, content)
else:
    print("Not found")

with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)


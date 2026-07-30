import re

with open('src/utils/dateUtils.ts', 'r') as f:
    content = f.read()

pattern = re.compile(r'const consumedWorkingDays = elapsedDays - totalSuspensionDays;\s*const remainingDays = duration - consumedWorkingDays;\s*const isOutOfTime = remainingDays <= 0;\s*let status = \'Projet non démarré\';')

replacement = """const consumedWorkingDays = elapsedDays - totalSuspensionDays;
  const remainingDays = duration - consumedWorkingDays;
  const isOutOfTime = remainingDays <= 0;
  
  let status = 'Projet non démarré';"""

if pattern.search(content):
    # Actually we just want to change the return object `elapsedDays` to `elapsedDays: consumedWorkingDays > 0 ? consumedWorkingDays : 0`
    pass


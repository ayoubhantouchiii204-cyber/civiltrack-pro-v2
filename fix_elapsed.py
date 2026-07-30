import re

with open('src/utils/dateUtils.ts', 'r') as f:
    content = f.read()

pattern = re.compile(r'return \{ \n    remainingDays: isOutOfTime \? 0 : remainingDays, \n    elapsedDays, \n    isOverdue: isOutOfTime, \n    hasStarted, \n    overdueDays: isOutOfTime \? Math\.abs\(remainingDays\) : 0,\n    isSuspended,\n    adjustedEndDate: endDate,\n    suspensionDays: totalSuspensionDays,\n    status\n  \};')

replacement = """return { 
    remainingDays: isOutOfTime ? 0 : remainingDays, 
    elapsedDays: consumedWorkingDays > 0 ? consumedWorkingDays : 0, 
    isOverdue: isOutOfTime, 
    hasStarted, 
    overdueDays: isOutOfTime ? Math.abs(remainingDays) : 0,
    isSuspended,
    adjustedEndDate: endDate,
    suspensionDays: totalSuspensionDays,
    status
  };"""

if pattern.search(content):
    content = pattern.sub(replacement, content)
    print("elapsedDays updated")
else:
    print("pattern not found")

with open('src/utils/dateUtils.ts', 'w') as f:
    f.write(content)


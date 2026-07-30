import re

with open('src/utils/dateUtils.ts', 'r') as f:
    content = f.read()

target = """  let status = 'Project Not Started';
  if (!hasStarted) {
    status = 'Project Not Started';
  } else if (isSuspended) {
    status = 'Project Suspended';
  } else if (isOverdue) {
    status = 'Project Overdue';
  } else {
    status = 'Project Active';
  }"""

replacement = """  let status = 'Project Not Started';
  const allTasksCompleted = project.planningTasks && project.planningTasks.length > 0 && project.planningTasks.every((t: any) => t.progress >= 100);

  if (allTasksCompleted) {
    status = 'Project Completed';
  } else if (!hasStarted) {
    status = 'Project Not Started';
  } else if (isSuspended) {
    status = 'Project Suspended';
  } else if (isOverdue) {
    status = 'Project Overdue';
  } else {
    status = 'Project Active';
  }"""

if target in content:
    content = content.replace(target, replacement)
else:
    print("Could not find status block")

with open('src/utils/dateUtils.ts', 'w') as f:
    f.write(content)


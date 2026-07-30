import re

with open('src/utils/dateUtils.ts', 'r') as f:
    content = f.read()

# Change isOverdue to include zero remaining days (current >= endDate if duration > 0)
# But wait, if they say "zero or below", they mean when remaining days hits 0, it's overdue.
# endDate is osDate + duration. 
# Let's adjust isOverdue logic to match the explicit instruction "If remaining contract days are zero or below: Status = 'Project Overdue'"

overdue_old = "const isOverdue = current > endDate;"
overdue_new = "const isOverdue = current >= endDate;"

if overdue_old in content:
    content = content.replace(overdue_old, overdue_new)

with open('src/utils/dateUtils.ts', 'w') as f:
    f.write(content)


import re

with open('src/pages/Notifications.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    '<p className="text-sm text-slate-600 dark:text-dark-text-disabled mt-2">',
    '<p className="text-sm text-slate-600 dark:text-dark-text-disabled mt-2 whitespace-pre-wrap">'
)

with open('src/pages/Notifications.tsx', 'w') as f:
    f.write(content)

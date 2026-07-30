import re
with open('src/pages/NewProject.tsx', 'r') as f:
    content = f.read()

content = content.replace('setWoError("Date is required.");', 'setWoError("La date est requise.");')

with open('src/pages/NewProject.tsx', 'w') as f:
    f.write(content)

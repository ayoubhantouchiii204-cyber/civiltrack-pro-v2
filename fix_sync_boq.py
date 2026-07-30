import re

with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

pattern = re.compile(r'    // 2\. Add or Update BOQ tasks\s*boqData\.forEach\(\(boqItem: any\) => \{\s*const qty = parseNum\(boqItem\.qty\);')

replacement = """    // 2. Add or Update BOQ tasks
    boqData.forEach((boqItem: any) => {
      if (deletedBoqIds.includes(String(boqItem.id))) return;
      
      const qty = parseNum(boqItem.qty);"""

if pattern.search(content):
    content = pattern.sub(replacement, content)
    print("Sync BoQ updated")
else:
    print("Pattern not found!")

with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)


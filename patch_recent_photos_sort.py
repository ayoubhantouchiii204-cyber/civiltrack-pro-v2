import re
with open('src/pages/Dashboard.tsx', 'r') as f:
    content = f.read()

old_sort = "recentPhotos.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());"
new_sort = "recentPhotos.sort((a, b) => new Date(b.uploadDate || b.date).getTime() - new Date(a.uploadDate || a.date).getTime());"

if old_sort in content:
    content = content.replace(old_sort, new_sort)
    with open('src/pages/Dashboard.tsx', 'w') as f:
        f.write(content)
    print("Patched Dashboard sort")
else:
    print("Not found")

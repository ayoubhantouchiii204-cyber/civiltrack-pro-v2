import re
with open('src/pages/Photos.tsx', 'r') as f:
    content = f.read()

old_div = """                      <div 
                         key={i} 
                         className="group flex flex-col bg-white dark:bg-dark-surface border-[1.5px] border-slate-100 dark:border-dark-border rounded-xl overflow-hidden  transition-all cursor-pointer print:shadow-none print:border-slate-200 dark:border-dark-border print:break-inside-avoid"
                         onClick={() => setSelectedPhotoIndex(globalIndex)}
                      >"""

new_div = """                      <div 
                         key={photo.id || i}
                         id={photo.id ? `photo-${photo.id}` : undefined}
                         className="group flex flex-col bg-white dark:bg-dark-surface border-[1.5px] border-slate-100 dark:border-dark-border rounded-xl overflow-hidden  transition-all cursor-pointer print:shadow-none print:border-slate-200 dark:border-dark-border print:break-inside-avoid"
                         onClick={() => setSelectedPhotoIndex(globalIndex)}
                      >"""

if old_div in content:
    content = content.replace(old_div, new_div)
    with open('src/pages/Photos.tsx', 'w') as f:
        f.write(content)
    print("Patched photo div")
else:
    print("Could not find photo div!")

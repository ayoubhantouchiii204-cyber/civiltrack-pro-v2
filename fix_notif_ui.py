import re

with open('src/pages/Notifications.tsx', 'r') as f:
    content = f.read()

resolved_badge = """                     <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                       <div className="flex items-center gap-2">
                           <h3 className={`text-base tracking-tight ${!n.isRead ? 'font-bold text-slate-900 dark:text-dark-text-primary' : 'font-semibold text-slate-700 dark:text-dark-text-secondary'}`}>
                             {n.title}
                           </h3>
                           {n.isResolved && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400 border border-green-200 dark:border-green-800">
                                RÉSOLU
                              </span>
                           )}
                       </div>"""

content = content.replace(
    """                     <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                       <h3 className={`text-base tracking-tight ${!n.isRead ? 'font-bold text-slate-900 dark:text-dark-text-primary' : 'font-semibold text-slate-700 dark:text-dark-text-secondary'}`}>
                         {n.title}
                       </h3>""",
    resolved_badge
)

with open('src/pages/Notifications.tsx', 'w') as f:
    f.write(content)

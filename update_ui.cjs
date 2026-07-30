const fs = require('fs');
let code = fs.readFileSync('src/pages/Notifications.tsx', 'utf-8');

// Replace standard Icon rendering to use the emoji icon from AppNotification if available
code = code.replace(
    /\{getPriorityIcon\(n\.priority\)\}/g,
    "{n.icon ? <span className=\"text-xl\">{n.icon}</span> : getPriorityIcon(n.priority)}"
);

// We need to add 'Mark all as read' and 'Delete all read' actions to the header.
// First, find the closing </div> of the filters.
const filtersEndStr = `          <div className="flex items-center gap-2">
            <button onClick={handlePrint}`;
            
const headerActions = `          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                const unreadIds = filteredAndSorted.filter(n => !n.isRead).map(n => n.id);
                if (unreadIds.length) markAsRead(unreadIds);
              }} 
              className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border text-slate-700 dark:text-dark-text-secondary rounded-lg text-sm font-medium hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 transition-colors"
            >
              <MailOpen className="w-4 h-4" />
              Tout marquer comme lu
            </button>
            <button 
              onClick={() => {
                const readIds = filteredAndSorted.filter(n => n.isRead).map(n => n.id);
                if (readIds.length) deleteNotifs(readIds);
              }} 
              className="flex items-center gap-2 px-3 py-2 bg-red-50 text-red-600 border-[1.5px] border-red-100 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors dark:bg-red-900/20 dark:border-red-900/30 dark:text-red-400 dark:hover:bg-red-900/30"
            >
              <Trash2 className="w-4 h-4" />
              Supprimer les notifications lues
            </button>
            
            <button onClick={handlePrint}`;

code = code.replace(filtersEndStr, headerActions);

// Update English texts in buttons
code = code.replace(/'Mark as Unread' : 'Mark as Read'/g, "'Marquer comme non lu' : 'Marquer comme lu'");
code = code.replace(/Archive <\/button>/g, "Archiver </button>");
code = code.replace(/Delete <\/button>/g, "Supprimer </button>");
code = code.replace(/>Print</g, ">Imprimer<");
code = code.replace(/>Export</g, ">Exporter<");
code = code.replace(/You're all caught up! There are no notifications matching your filters\./g, "Vous êtes à jour ! Aucune notification ne correspond à vos filtres.");
code = code.replace(/No notifications<\/h3>/g, "Aucune notification</h3>");
code = code.replace(/Project:<\/span>/g, "Projet :</span>");
code = code.replace(/<Trash2 className="w-4 h-4" \/> Delete/g, "<Trash2 className=\"w-4 h-4\" /> Supprimer");

// Ensure MailOpen is imported
if (!code.includes('MailOpen')) {
    code = code.replace(/Mail,/g, 'Mail, MailOpen,');
}

fs.writeFileSync('src/pages/Notifications.tsx', code);
console.log("UI Updated");

import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Check, Trash2, ArrowRight } from 'lucide-react';
import { useNotificationsData } from '../hooks/useNotificationsData';
import { cn } from '../lib/utils';
import { AppNotification } from '../hooks/useNotificationsData';

export function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [prevUnread, setPrevUnread] = useState(0);
  const [isBouncing, setIsBouncing] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { notifications, markAsRead, deleteNotifs } = useNotificationsData();
  const navigate = useNavigate();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    if (unreadCount > prevUnread) {
      setIsBouncing(true);
      setPrevUnread(unreadCount);
      const timer = setTimeout(() => setIsBouncing(false), 2000);
      return () => clearTimeout(timer);
    } else if (unreadCount < prevUnread) {
      setPrevUnread(unreadCount);
    }
  }, [unreadCount, prevUnread]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = () => {
    const unreadIds = notifications.filter(n => !n.isRead).map(n => n.id);
    if (unreadIds.length) markAsRead(unreadIds);
  };

  const handleDeleteRead = () => {
    const readIds = notifications.filter(n => n.isRead).map(n => n.id);
    if (readIds.length) deleteNotifs(readIds);
  };

  const handleNotificationClick = (n: AppNotification) => {
    if (!n.isRead) markAsRead([n.id]);
    setIsOpen(false);
    navigate(n.linkTo);
  };

  const displayNotifications = notifications.slice(0, 5); // Show only top 5

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "relative p-2 text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface rounded-full transition-colors",
          isOpen && "bg-slate-100 dark:bg-slate-900/30 text-slate-600 dark:text-slate-400"
        )}
      >
        <Bell className={cn("w-5 h-5 transition-transform", isBouncing && "scale-110 text-blue-500")} />
        {unreadCount > 0 && (
          <span className={cn(
            "absolute top-0 right-0 w-4 h-4 bg-red-500 dark:bg-red-600 rounded-full border-2 border-white dark:border-dark-topbar flex items-center justify-center text-[9px] font-bold text-white transition-all duration-300",
            isBouncing && "scale-[1.3] shadow-[0_0_8px_rgba(239,68,68,0.6)]"
          )}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-dark-surface border-[1.5px] border-slate-100 dark:border-dark-border rounded-xl shadow-xl z-50 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 dark:border-dark-border flex flex-col gap-3 bg-slate-50/50 dark:bg-dark-bg/50">
            <h3 className="font-bold text-slate-900 dark:text-dark-text-primary">Notifications</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handleMarkAllRead}
                className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                Tout marquer comme lu
              </button>
              <button
                onClick={handleDeleteRead}
                className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Supprimer les lues
              </button>
            </div>
          </div>

          <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
            {displayNotifications.length > 0 ? (
              <div className="flex flex-col">
                {displayNotifications.map(n => (
                  <button
                    key={n.id}
                    onClick={() => handleNotificationClick(n)}
                    className={cn(
                      "flex items-start gap-3 p-4 border-b border-slate-50 dark:border-dark-border/50 text-left transition-colors hover:bg-slate-50 dark:hover:bg-dark-bg/50 relative",
                      !n.isRead && "bg-blue-50/30 dark:bg-blue-900/10"
                    )}
                  >
                    {!n.isRead && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r-full" />
                    )}
                    
                    <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 dark:bg-dark-border text-lg">
                      {n.icon || '🔔'}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        "text-sm tracking-tight mb-0.5",
                        !n.isRead ? "font-bold text-slate-900 dark:text-dark-text-primary" : "font-medium text-slate-700 dark:text-dark-text-secondary"
                      )}>
                        {n.title}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-dark-text-disabled line-clamp-2 leading-relaxed">
                        {n.description}
                      </p>
                      <span className="text-[10px] font-medium text-slate-400 dark:text-dark-text-placeholder mt-2 block">
                        {new Date(n.date).toLocaleString('fr-FR', {
                          day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center flex flex-col items-center justify-center">
                <Bell className="w-8 h-8 text-slate-300 dark:text-dark-text-placeholder mb-2" />
                <p className="text-sm font-medium text-slate-500 dark:text-dark-text-disabled">
                  Aucune notification
                </p>
              </div>
            )}
          </div>

          <div className="p-2 border-t border-slate-100 dark:border-dark-border bg-slate-50 dark:bg-dark-bg">
            <Link
              to="/app/notifications"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-2 text-sm font-medium text-blue-600 dark:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
            >
              Voir toutes les notifications
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

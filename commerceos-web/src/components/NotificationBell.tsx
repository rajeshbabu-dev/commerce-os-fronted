/* =============================================================================
   CommerceOS — Notification Bell
   =============================================================================
   Shared bell + dropdown with dark mode support and live unread badge.
   ============================================================================= */

import { useEffect, useRef, useState } from 'react';
import { Bell, X } from 'lucide-react';
import {
  useMarkNotificationReadMutation,
  useNotificationsQuery,
  useUnreadCountQuery,
} from '../hooks/useNotificationQuery';
import type { NotificationResponse } from '../api/notification';

function formatTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function NotificationItem({
  notification,
  onMarkRead,
}: {
  notification: NotificationResponse;
  onMarkRead: (id: string) => void;
}) {
  return (
    <div
      className={`px-4 py-3 border-b border-slate-100 dark:border-slate-800 ${
        notification.read ? 'opacity-60 bg-transparent' : 'bg-white dark:bg-slate-900'
      }`}
      data-testid="notification-item"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-900 dark:text-white">{notification.title}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
            {notification.message}
          </p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
            {formatTime(notification.createdAt)}
          </p>
        </div>
        {!notification.read && (
          <button
            onClick={() => onMarkRead(notification.id)}
            className="text-[11px] font-semibold text-primary-600 dark:text-primary-400 hover:underline shrink-0"
            data-testid={`mark-read-${notification.id}`}
          >
            Mark read
          </button>
        )}
      </div>
    </div>
  );
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: notifications } = useNotificationsQuery();
  const { data: unreadCount = 0 } = useUnreadCountQuery();
  const markReadMutation = useMarkNotificationReadMutation();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
        title="Notifications"
        data-testid="notification-bell"
        aria-label={`Notifications (${unreadCount} unread)`}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span
            className="absolute 1 top-1.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center shadow-xs"
            data-testid="unread-count"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200/90 dark:border-slate-800 z-50 animate-slide-down overflow-hidden"
          data-testid="notification-dropdown"
        >
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">Notifications</h3>
            <button
              onClick={() => setOpen(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Close notification menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications?.content.length ? (
              notifications.content.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkRead={(id) => markReadMutation.mutate(id)}
                />
              ))
            ) : (
              <p className="px-4 py-8 text-center text-xs text-slate-400 dark:text-slate-500">
                No notifications yet.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

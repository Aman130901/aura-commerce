import React from 'react';
import { NotificationItem } from '../types';
import { Bell, Check, Clock, Package, ShoppingBag, Sparkles, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
  onSelectTarget: (target?: string) => void;
}

export const NotificationDrawer: React.FC<Props> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onSelectTarget
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-neutral-200 flex items-center justify-between bg-neutral-50/50">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-neutral-900" />
              <h2 className="text-base font-bold text-neutral-900">Notifications & Alerts</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-200/50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {notifications.length === 0 ? (
              <div className="py-20 text-center space-y-2">
                <Bell className="w-10 h-10 text-neutral-300 mx-auto" />
                <h4 className="text-xs font-semibold text-neutral-900">No new notifications</h4>
                <p className="text-[11px] text-neutral-500">Order updates and flash sales will be delivered here.</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => {
                    if (!notif.read) onMarkAsRead(notif.id);
                    if (notif.linkTarget) onSelectTarget(notif.linkTarget);
                    onClose();
                  }}
                  className={`p-3.5 rounded-2xl border text-xs cursor-pointer transition-all space-y-1 ${
                    notif.read
                      ? 'bg-neutral-50/70 border-neutral-200 text-neutral-600'
                      : 'bg-amber-50/40 border-amber-200 text-neutral-900 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold flex items-center gap-1.5">
                      {!notif.read && <span className="w-2 h-2 rounded-full bg-amber-500" />}
                      {notif.title}
                    </span>
                    <span className="text-[10px] text-neutral-400 font-mono">
                      {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-600 leading-relaxed">{notif.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Bell, Calendar } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface Notification {
  id: string;
  title: string;
  message: string;
  event_id: string;
  type: string;
  is_unread: boolean;
  created_at: string;
}

export default function NotificationBell() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const fetchNotifications = async () => {
      try {
        const res = await fetch('/api/notifications');
        const data = await res.json();
        if (data.success) {
          setNotifications(data.data);
          setUnreadCount(data.unreadCount);
        }
      } catch (err) {
        console.error('Failed to fetch notifications', err);
      }
    };
    fetchNotifications();
    
    // Poll every 1 minute
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpen = async () => {
    setIsOpen(!isOpen);
    if (!isOpen && unreadCount > 0) {
      try {
        await fetch('/api/notifications', { method: 'POST' });
        setUnreadCount(0);
        setNotifications(notifications.map(n => ({ ...n, is_unread: false })));
      } catch (err) {
        console.error('Failed to mark notifications as read', err);
      }
    }
  };

  if (!user) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={handleOpen}
        className="relative p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-full transition-colors"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 max-h-[400px] overflow-y-auto bg-white rounded-2xl shadow-xl border border-slate-100 z-50 animate-fade-in-up">
          <div className="p-4 border-b border-slate-100 sticky top-0 bg-white z-10 flex justify-between items-center">
            <h3 className="text-sm font-bold text-[#0a3a2f]">Notifications</h3>
            {unreadCount > 0 && (
              <span className="text-[10px] font-bold bg-red-50 text-red-600 px-2 py-0.5 rounded-full">{unreadCount} New</span>
            )}
          </div>
          <div className="divide-y divide-slate-50">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs font-semibold">
                <Bell className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                No notifications yet
              </div>
            ) : (
              notifications.map((notif) => (
                <Link 
                  href={`/events/${notif.event_id}`} 
                  key={notif.id}
                  onClick={() => setIsOpen(false)}
                  className={`block p-4 hover:bg-slate-50 transition-colors ${notif.is_unread ? 'bg-emerald-50/30' : ''}`}
                >
                  <div className="flex gap-3">
                    <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${notif.is_unread ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                      {notif.type === 'event_announcement' ? <Calendar className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className={`text-sm ${notif.is_unread ? 'font-bold text-[#0a3a2f]' : 'font-semibold text-slate-700'}`}>{notif.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{notif.message}</p>
                      <p className="text-[10px] text-slate-400 mt-2 font-medium">
                        {new Date(notif.created_at).toLocaleDateString()} at {new Date(notif.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

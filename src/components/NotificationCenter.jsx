import React, { useEffect, useRef } from 'react';
import { Bell, Check, Info, Sparkles, X, Trash2 } from 'lucide-react';

const NotificationCenter = ({ 
  notifications = [], 
  onMarkAsRead, 
  onClearAll,
  isOpen, 
  onClose 
}) => {
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };

    const handleEscKey = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div ref={dropdownRef} className="absolute top-16 right-0 z-50 w-80 md:w-96 animate-fade-in-up">
      {/* Removed separate backdrop div as we now use global click listener */}
      
      <div className="relative z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 dark:border-white/5 overflow-hidden ring-1 ring-black/5">
        {/* Header */}
        <div className="p-4 border-b border-neutral-100 dark:border-neutral-800 flex justify-between items-center bg-white/50 dark:bg-white/5">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-accent" />
            <h3 className="font-bold text-neutral-800 dark:text-white text-sm">Bildirimler</h3>
            {notifications.length > 0 && (
              <span className="bg-accent/10 text-accent text-xs font-bold px-2 py-0.5 rounded-full">
                {notifications.length}
              </span>
            )}
          </div>
          {notifications.length > 0 && (
            <button 
              onClick={onClearAll}
              className="p-1.5 hover:bg-red-50 text-neutral-400 hover:text-red-500 rounded-lg transition-colors text-xs flex items-center gap-1 font-medium"
            >
              <Trash2 size={14} /> Temizle
            </button>
          )}
        </div>

        {/* List */}
        <div className="max-h-[400px] overflow-y-auto custom-scrollbar p-2">
          {notifications.length > 0 ? (
            <div className="space-y-2">
              {notifications.map((notification) => (
                <div 
                  key={notification.id}
                  onClick={() => onMarkAsRead(notification)}
                  className="group relative p-3 rounded-2xl hover:bg-neutral-50 dark:hover:bg-white/5 transition-all cursor-pointer border border-transparent hover:border-neutral-100 dark:hover:border-white/5 flex gap-3"
                >
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    notification.type === 'success' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' :
                    notification.type === 'synthesis' ? 'bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400' :
                    'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400'
                  }`}>
                    {notification.type === 'success' ? <Check size={18} /> :
                     notification.type === 'synthesis' ? <Sparkles size={18} /> :
                     <Info size={18} />}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm text-neutral-800 dark:text-white mb-0.5 truncate pr-6">
                      {notification.title}
                    </h4>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                      {notification.desc}
                    </p>
                    <span className="text-[10px] text-neutral-400 mt-1 block font-medium">
                      {new Date(notification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Unread Indicator */}
                  {!notification.read && (
                    <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-accent animate-pulse"></div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-center text-neutral-400">
              <div className="w-16 h-16 bg-neutral-50 dark:bg-white/5 rounded-full flex items-center justify-center mb-4">
                 <Bell size={24} className="opacity-20" />
              </div>
              <p className="text-sm font-medium">Henüz bildirim yok</p>
              <p className="text-xs opacity-60 mt-1 max-w-[150px]">Sensei senin için önemli gelişmeleri buraya not edecek.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationCenter;

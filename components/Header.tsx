
import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, Search, Menu, Check, Trash2, X } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

interface HeaderProps {
  onMenuToggle?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const pageTitle = pathSegments.length > 1 ? pathSegments[pathSegments.length - 1] : 'Dashboard';
  
  const { history, markAsRead, clearHistory } = useNotification();
  const [showNotifs, setShowNotifs] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = history.filter(n => !n.read).length;

  useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
          if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
              setShowNotifs(false);
          }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleNotifs = () => {
      if (!showNotifs) {
          setShowNotifs(true);
      } else {
          setShowNotifs(false);
      }
  };

  const handleMarkRead = () => {
      markAsRead();
  };

  return (
    <div className="flex justify-between items-center py-4 px-6 bg-[#09090b]/80 backdrop-blur-xl border border-white/5 rounded-[2rem] shadow-xl">
        <div className="flex items-center gap-4">
            {/* Mobile Menu Button */}
            <button 
                onClick={onMenuToggle}
                className="lg:hidden p-2 rounded-xl bg-white/5 text-white hover:bg-white/10 border border-white/10 transition-colors"
            >
                <Menu size={24} />
            </button>

            <div>
                <h2 className="text-xl md:text-2xl font-black text-white capitalize tracking-tight">{pageTitle}</h2>
                <div className="hidden md:flex items-center gap-2 text-[10px] text-gray-400 font-mono mt-0.5 uppercase tracking-widest">
                    <span>Admin</span>
                    <span className="text-respect-blue">/</span>
                    <span>Panel</span>
                    <span className="text-respect-blue">/</span>
                    <span className="text-white">{pageTitle}</span>
                </div>
            </div>
        </div>

        <div className="flex items-center gap-3 md:gap-4">
            <div className="relative hidden md:block group">
                <input 
                    type="text" 
                    placeholder="بحث سريع..." 
                    className="bg-[#121217] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:border-respect-blue focus:shadow-[0_0_15px_rgba(59,130,246,0.1)] focus:outline-none transition-all w-48 lg:w-64 font-medium"
                />
                <Search size={16} className="absolute left-3 top-3 text-gray-500 group-focus-within:text-respect-blue transition-colors" />
            </div>
            
            <div className="relative" ref={notifRef}>
                <button 
                    onClick={handleToggleNotifs}
                    className={`p-2.5 rounded-xl border transition-all relative ${showNotifs ? 'bg-white/10 border-white/20 text-white shadow-lg' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'}`}
                >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                        <span className="absolute top-2 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_#ef4444]"></span>
                    )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifs && (
                    <div className="absolute top-full right-0 mt-4 w-80 md:w-96 bg-[#09090b] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 animate-zoom-in origin-top-right">
                        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-[#121217]">
                            <h4 className="font-bold text-white text-sm">الإشعارات ({unreadCount})</h4>
                            <div className="flex gap-2">
                                <button onClick={handleMarkRead} className="p-1.5 text-gray-400 hover:text-green-400 hover:bg-white/5 rounded-lg transition-colors" title="تحديد كمقروء">
                                    <Check size={14} />
                                </button>
                                <button onClick={clearHistory} className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-white/5 rounded-lg transition-colors" title="مسح الكل">
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                        
                        <div className="max-h-[350px] overflow-y-auto custom-scrollbar p-2 space-y-1">
                            {history.length === 0 ? (
                                <div className="p-8 text-center text-gray-500 text-sm">
                                    لا توجد إشعارات حالياً
                                </div>
                            ) : (
                                history.map((n) => (
                                    <div key={n.id} className={`p-3 rounded-xl border border-transparent hover:bg-white/5 hover:border-white/5 transition-all flex gap-3 group ${!n.read ? 'bg-white/[0.02]' : ''}`}>
                                        <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                                            n.type === 'success' ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 
                                            n.type === 'error' ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : 
                                            'bg-blue-500 shadow-[0_0_8px_#3b82f6]'
                                        }`}></div>
                                        <div className="flex-1">
                                            <p className="text-sm text-gray-200 leading-snug font-medium group-hover:text-white transition-colors">{n.message}</p>
                                            <span className="text-[10px] text-gray-600 mt-1 block">
                                                {n.timestamp ? new Date(n.timestamp).toLocaleTimeString() : 'Just now'}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};


import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CheckCircle, XCircle, Info, AlertTriangle, X, Bell } from 'lucide-react';

type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  timestamp?: number;
  read?: boolean;
}

interface NotificationContextType {
  notifications: Notification[]; // Active toasts
  history: Notification[]; // All history
  addNotification: (type: NotificationType, message: string) => void;
  clearHistory: () => void;
  markAsRead: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotification must be used within a NotificationProvider');
  return context;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [history, setHistory] = useState<Notification[]>([]);

  // Load history on mount
  useEffect(() => {
      const saved = localStorage.getItem('newpixel_notification_history');
      if (saved) {
          setHistory(JSON.parse(saved));
      }
  }, []);

  const addNotification = useCallback((type: NotificationType, message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newNotif: Notification = { 
        id, 
        type, 
        message, 
        timestamp: Date.now(),
        read: false 
    };

    // Add to toasts
    setNotifications((prev) => [...prev, newNotif]);
    
    // Add to history and persist
    setHistory((prev) => {
        const updated = [newNotif, ...prev].slice(0, 50); // Keep last 50
        localStorage.setItem('newpixel_notification_history', JSON.stringify(updated));
        return updated;
    });

    // Auto remove toast after 5 seconds
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 5000);
  }, []);

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearHistory = () => {
      setHistory([]);
      localStorage.removeItem('newpixel_notification_history');
  };

  const markAsRead = () => {
      const updated = history.map(n => ({...n, read: true}));
      setHistory(updated);
      localStorage.setItem('newpixel_notification_history', JSON.stringify(updated));
  };

  return (
    <NotificationContext.Provider value={{ notifications, history, addNotification, clearHistory, markAsRead }}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-6 left-6 z-[110] flex flex-col gap-3 pointer-events-none">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`pointer-events-auto flex items-center gap-3 p-4 pr-12 rounded-xl shadow-2xl border backdrop-blur-md transition-all animate-slide-in min-w-[320px] relative overflow-hidden group
              ${notification.type === 'success' ? 'bg-[#0d0f12]/95 border-green-500/30 text-green-400 shadow-green-500/10' :
                notification.type === 'error' ? 'bg-[#0d0f12]/95 border-red-500/30 text-red-400 shadow-red-500/10' :
                notification.type === 'warning' ? 'bg-[#0d0f12]/95 border-yellow-500/30 text-yellow-400 shadow-yellow-500/10' :
                'bg-[#0d0f12]/95 border-blue-500/30 text-blue-400 shadow-blue-500/10'
              }`}
          >
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${
               notification.type === 'success' ? 'bg-green-500' :
               notification.type === 'error' ? 'bg-red-500' :
               notification.type === 'warning' ? 'bg-yellow-500' :
               'bg-blue-500'
            }`}></div>

            {notification.type === 'success' && <CheckCircle size={24} />}
            {notification.type === 'error' && <XCircle size={24} />}
            {notification.type === 'warning' && <AlertTriangle size={24} />}
            {notification.type === 'info' && <Info size={24} />}
            
            <p className="text-sm font-bold text-white leading-relaxed">{notification.message}</p>
            
            <button 
                onClick={() => removeNotification(notification.id)} 
                className="absolute right-2 top-2 p-1 text-gray-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

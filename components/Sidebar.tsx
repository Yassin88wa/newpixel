
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';
import { 
  LayoutDashboard, 
  Users, 
  LifeBuoy, 
  Settings, 
  LogOut,
  ClipboardList,
  Globe,
  Briefcase,
  FileText,
  Book,
  Video,
  X,
  Star,
  ExternalLink,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { WebUser } from '../types';
import { authService } from '../services/auth';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const [notifications, setNotifications] = useState<Record<string, boolean>>({});
  const [logo, setLogo] = useState('https://cdn.discordapp.com/attachments/1443299922177691839/1443352787231703050/Logo.png?ex=6934a008&is=69334e88&hm=efafbc57ca256e5b3c3c55790dd8ef0750c8ed107d362f8dcd35dd27ca32f4bd&');

  useEffect(() => {
    const checkNotifications = () => {
        try {
            const notifs = JSON.parse(localStorage.getItem('newpixel_admin_notifs') || '{}');
            setNotifications(notifs);
            
            const assets = JSON.parse(localStorage.getItem('newpixel_assets') || '{}');
            if (assets.logo) setLogo(assets.logo);
        } catch(e) {
            console.error("Error parsing local storage in sidebar");
        }
    };

    checkNotifications();
    const interval = setInterval(checkNotifications, 2000); 
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (window.innerWidth < 1024) {
        onClose();
    }
  }, [location.pathname]);

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    await authService.logout();
    addNotification('info', 'تم تسجيل الخروج بنجاح');
    navigate('/login', { replace: true });
  };

  const getNotificationKey = (path: string) => {
      if (path.includes('applications')) return 'applications';
      if (path.includes('tickets')) return 'tickets';
      if (path.includes('users')) return 'users';
      return null;
  };

  const currentUser = authService.getCurrentUser() || {} as WebUser;
  const permissions = currentUser.permissions?.menus;
  const isAdmin = currentUser.role === 'admin';

  const menuGroups = [
    {
      title: 'نظرة عامة',
      items: [
        { icon: LayoutDashboard, label: 'الرئيسية', path: '/admin', allowed: isAdmin || (permissions?.dashboard ?? true) },
      ]
    },
    {
      title: 'إدارة المجتمع',
      items: [
        { icon: Users, label: 'المستخدمين', path: '/admin/users', allowed: isAdmin || (permissions?.users ?? false) },
        { icon: Briefcase, label: 'التقديمات', path: '/admin/applications', allowed: isAdmin || (permissions?.applications ?? false) },
        { icon: ClipboardList, label: 'الاختبارات', path: '/admin/quizzes', allowed: isAdmin || (permissions?.quizzes ?? false) },
      ]
    },
    {
      title: 'المحتوى',
      items: [
        { icon: FileText, label: 'الأخبار والمقالات', path: '/admin/content', allowed: isAdmin || (permissions?.content ?? false) },
        { icon: Star, label: 'صناع المحتوى', path: '/admin/creators', allowed: isAdmin || (permissions?.creators ?? false) },
        { icon: Video, label: 'الشروحات', path: '/admin/tutorials', allowed: isAdmin || (permissions?.tutorials ?? false) },
        { icon: Book, label: 'الدستور والقوانين', path: '/admin/rules', allowed: isAdmin || (permissions?.rules ?? false) },
      ]
    },
    {
      title: 'النظام',
      items: [
        { icon: LifeBuoy, label: 'الدعم الفني', path: '/admin/tickets', allowed: isAdmin || (permissions?.tickets ?? false) },
        { icon: ShoppingCart, label: 'الطلبات', path: '/admin/orders', allowed: isAdmin || (permissions?.orders ?? false) },
        { icon: Crown, label: 'المنتجات', path: '/admin/products', allowed: isAdmin || (permissions?.products ?? false) },
        { icon: Settings, label: 'الإعدادات', path: '/admin/settings', allowed: isAdmin || (permissions?.settings ?? false) },
      ]
    }
  ];

  function Crown(props: any) {
      return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/></svg>
  }
  
  function ShoppingCart(props: any) {
      return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
  }

  return (
    <>
        {/* Mobile Backdrop */}
        {isOpen && (
            <div 
                className="fixed inset-0 bg-black/60 z-[49] lg:hidden backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />
        )}

        <aside 
          className={`
            fixed top-4 right-4 bottom-4 w-72 
            bg-[#09090b]/90 backdrop-blur-2xl border border-white/5 rounded-[2rem] shadow-2xl
            z-50 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]
            lg:translate-x-0 overflow-hidden
            ${isOpen ? 'translate-x-0' : 'translate-x-[120%] lg:translate-x-0'}
          `}
        >
          {/* Header */}
          <div className="h-24 flex items-center px-8 border-b border-white/5 relative shrink-0 bg-gradient-to-b from-white/5 to-transparent">
            <Link to="/" className="flex items-center gap-3 group w-full">
                <div className="relative shrink-0">
                    <div className="absolute inset-0 bg-respect-blue/20 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <img src={logo} alt="Logo" className="w-10 h-10 object-contain relative z-10 transition-transform duration-500 group-hover:rotate-12" />
                </div>
                <div className="flex flex-col overflow-hidden">
                    <span className="font-black text-xl text-white tracking-wider truncate">NEWPIXEL</span>
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] group-hover:text-respect-blue transition-colors truncate">Admin Panel</span>
                </div>
            </Link>
            <button onClick={onClose} className="lg:hidden absolute top-1/2 -translate-y-1/2 left-4 p-2 text-gray-400 hover:text-white transition-colors bg-white/5 rounded-lg">
                <X size={18} />
            </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 custom-scrollbar">
            {menuGroups.map((group, groupIndex) => {
                const visibleItems = group.items.filter(item => item.allowed);
                if (visibleItems.length === 0) return null;

                return (
                  <div key={groupIndex}>
                    <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-4 mb-3 opacity-60">
                      {group.title}
                    </h3>
                    <div className="space-y-1">
                      {visibleItems.map((item) => {
                        const notifKey = getNotificationKey(item.path);
                        const hasNotification = notifKey ? notifications[notifKey] : false;
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        
                        return (
                          <Link
                            key={item.path}
                            to={item.path}
                            className={`
                                relative flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group overflow-hidden border
                                ${isActive 
                                  ? 'bg-white/10 text-white border-white/10 shadow-[0_0_20px_rgba(255,255,255,0.05)]' 
                                  : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent'
                                }
                            `}
                          >
                                <Icon size={18} className={`transition-colors relative z-10 ${isActive ? 'text-respect-blue' : 'text-gray-500 group-hover:text-gray-300'}`} />
                                <span className="text-sm font-bold relative z-10 flex-1">{item.label}</span>
                                
                                {hasNotification && (
                                    <span className="relative z-10 w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]"></span>
                                )}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
            })}
          </div>

          {/* Footer Area */}
          <div className="p-4 border-t border-white/5 bg-[#0c0c0f] space-y-3 shrink-0">
            
            {/* View Site Button */}
            <Link 
                to="/" 
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/5 text-gray-400 hover:text-white transition-all group text-xs font-bold uppercase tracking-wider"
            >
                <Globe size={14} className="group-hover:text-respect-blue transition-colors" />
                <span>عرض الموقع</span>
                <ExternalLink size={12} className="opacity-50" />
            </Link>

            {/* Logout Button */}
            <button 
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-red-500/10 hover:bg-red-500 border border-red-500/20 hover:border-red-500 text-red-500 hover:text-white transition-all group text-xs font-bold uppercase tracking-wider shadow-lg shadow-red-500/5 hover:shadow-red-500/20"
            >
                <LogOut size={14} />
                <span>تسجيل خروج</span>
            </button>

            {/* Profile Card */}
            <Link to="/profile" className="bg-[#121217] rounded-xl p-3 border border-white/5 flex items-center gap-3 group transition-colors hover:border-white/10 block mt-2">
                <div className="relative shrink-0">
                    <img src={currentUser.avatar || "https://via.placeholder.com/100"} alt="User" className="w-10 h-10 rounded-lg object-cover border border-white/5" />
                    <div className="absolute -bottom-1 -right-1 bg-[#09090b] p-0.5 rounded-full">
                        <div className="w-2.5 h-2.5 bg-green-500 rounded-full border border-[#09090b]"></div>
                    </div>
                </div>
                <div className="flex flex-col min-w-0">
                    <span className="text-sm font-bold text-white truncate group-hover:text-respect-blue transition-colors">
                        {currentUser.username || 'Admin'}
                    </span>
                    <div className="flex items-center gap-1 text-[10px] text-gray-500 uppercase font-bold tracking-wider">
                        {currentUser.role === 'admin' && <ShieldCheck size={10} className="text-respect-purple" />}
                        <span className="truncate">{currentUser.role || 'User'}</span>
                    </div>
                </div>
            </Link>
          </div>
        </aside>
    </>
  );
};

export default Sidebar;

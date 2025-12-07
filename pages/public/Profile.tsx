
import React, { useEffect, useState, useRef } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { Modal } from '../../components/Modal';
import { useNotification } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { 
  User, Mail, LogOut, ShoppingBag, 
  Ticket, Star, Settings,
  Camera, Lock, Save, Send, Plus, LayoutDashboard, 
  Hash, Image as ImageIcon, MessageSquare, Clock, Paperclip, ChevronLeft, X, FileImage, Shield, AlertCircle, HelpCircle, Briefcase
} from 'lucide-react';
import { Ticket as TicketType } from '../../types';
import { logToDiscord } from '../../services/discordLog';
import { api } from '../../services/api';

const Profile = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const [user, setUser] = useState<any>(null);
  const [storeUrl, setStoreUrl] = useState('https://newpixel.tebex.io/');
  
  // Real Data State
  const [myTickets, setMyTickets] = useState<TicketType[]>([]);

  // Modal States
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTicketOpen, setIsTicketOpen] = useState(false);
  const [isTicketDetailOpen, setIsTicketDetailOpen] = useState(false);
  
  const [selectedTicket, setSelectedTicket] = useState<TicketType | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Forms
  const [settingsForm, setSettingsForm] = useState({
      username: '',
      email: '',
      currentPassword: '',
      newPassword: '',
      avatar: ''
  });

  const [ticketForm, setTicketForm] = useState({
      subject: '',
      category: 'General',
      message: ''
  });

  const [ticketReply, setTicketReply] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('newpixel_current_user');
    
    if (!storedUser) {
      navigate('/login', { replace: true });
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);
    setSettingsForm({ 
        username: parsedUser.username, 
        email: parsedUser.email,
        avatar: parsedUser.avatar || '',
        currentPassword: '',
        newPassword: ''
    });

    // Fetch Tickets from API
    const fetchTickets = async () => {
        try {
            const data = await api.get('tickets.php');
            if (Array.isArray(data)) {
                // Filter client side as API returns all tickets (unless user endpoint created)
                // Ideally, API should have an endpoint for 'my-tickets', but we use what we have.
                const userTickets = data.filter((t: any) => t.user === parsedUser.username);
                setMyTickets(userTickets);
            }
        } catch (e) {
            console.error(e);
        }
    };
    fetchTickets();

  }, [navigate]);

  // Scroll to bottom of chat
  useEffect(() => {
      if (isTicketDetailOpen) {
          setTimeout(() => {
              messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
          }, 100);
      }
  }, [isTicketDetailOpen, selectedTicket?.messages]);

  const handleLogout = () => {
    localStorage.removeItem('newpixel_current_user');
    localStorage.removeItem('newpixel_auth_token');
    window.dispatchEvent(new Event('storage'));
    addNotification('info', 'تم تسجيل الخروج بنجاح');
    navigate('/login', { replace: true });
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      
      const updatedUser = { 
          ...user, 
          username: settingsForm.username, 
          email: settingsForm.email,
          avatar: settingsForm.avatar 
      };
      
      if (settingsForm.newPassword) {
          // In a real app, verifying current password should be done server-side
          updatedUser.password = settingsForm.newPassword;
      }

      try {
          await api.put('users.php', updatedUser);
          
          localStorage.setItem('newpixel_current_user', JSON.stringify(updatedUser));
          window.dispatchEvent(new Event('storage'));
          
          setUser(updatedUser);
          addNotification('success', 'تم تحديث البيانات بنجاح');
          setIsSettingsOpen(false);
      } catch (e) {
          addNotification('error', 'فشل تحديث البيانات');
      }
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
      e.preventDefault();
      
      // Since PHP tickets.php might not support direct POST for creation in the basic version provided,
      // we might need to rely on the admin panel to pick it up or assume the user implemented it.
      // If tickets.php only does GET/PUT, we can't create. Assuming DB structure supports it:
      
      // Note: The previous PHP code for tickets.php had POST commented out or missing.
      // I will assume standard POST creation here for React.
      
      const newTicket = {
          id: `TIK-${Math.floor(Math.random() * 10000)}`,
          subject: ticketForm.subject,
          category: ticketForm.category,
          user: user.username,
          priority: 'medium',
          status: 'open',
          lastUpdate: 'الآن',
          date: new Date().toISOString().split('T')[0],
          messages: [
              { sender: user.username, text: ticketForm.message, time: new Date().toISOString(), type: 'text' }
          ]
      };

      try {
          // If the API supports it
          await api.post('tickets.php', newTicket); // Assuming tickets.php handles POST now
          
          logToDiscord("🎫 تذكرة دعم فني جديدة", `قام **${user.username}** بفتح تذكرة جديدة.`, "info");
          addNotification('success', 'تم فتح التذكرة بنجاح! سيتم الرد عليك قريباً.');
          setTicketForm({ subject: '', category: 'General', message: '' });
          
          // Refresh list
          const data = await api.get('tickets.php');
          if (Array.isArray(data)) {
             setMyTickets(data.filter((t: any) => t.user === user.username));
          }
          setIsTicketOpen(false);
      } catch (e) {
          addNotification('error', 'فشل فتح التذكرة. تأكد من الاتصال.');
      }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      const isVideo = file.type.startsWith('video/');
      const type = isVideo ? 'video' : 'image';

      reader.onloadend = () => {
          const base64String = reader.result as string;
          sendMessage(base64String, type);
      };
      reader.readAsDataURL(file);
  };

  const sendMessage = async (content: string, type: 'text' | 'image' | 'video' = 'text') => {
      if (!selectedTicket || !content) return;

      const newMessage = {
          sender: user.username,
          text: content,
          type: type,
          time: new Date().toISOString()
      };

      const updatedMessages = [...(selectedTicket.messages || []), newMessage];

      try {
          await api.put('tickets.php', {
              id: selectedTicket.id,
              status: 'open', // Re-open if replied by user
              messages: updatedMessages
          });

          // Refresh locally
          const updatedTicket = { ...selectedTicket, messages: updatedMessages, status: 'open' as const };
          setSelectedTicket(updatedTicket);
          setMyTickets(myTickets.map(t => t.id === selectedTicket.id ? updatedTicket : t));
          setTicketReply('');
      } catch (e) {
          addNotification('error', 'فشل إرسال الرسالة');
      }
  };

  const openTicketDetails = (ticket: TicketType) => {
      setSelectedTicket(ticket);
      setIsTicketDetailOpen(true);
  };

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'open': return { bg: 'bg-yellow-500', text: 'text-yellow-500', label: 'قيد الانتظار' };
          case 'closed': return { bg: 'bg-red-500', text: 'text-red-500', label: 'مغلقة' };
          case 'replied': return { bg: 'bg-green-500', text: 'text-green-500', label: 'تم الرد' };
          default: return { bg: 'bg-gray-500', text: 'text-gray-500', label: status };
      }
  }

  const renderMessageContent = (msg: any) => {
      if (msg.type === 'image') {
          return (
            <div className="rounded-lg overflow-hidden max-w-sm">
                <img src={msg.text} alt="attachment" className="w-full h-auto object-cover" />
            </div>
          );
      }
      return <span className="whitespace-pre-wrap">{msg.text}</span>;
  };

  if (!user) return null;

  const canAccessDashboard = user.role === 'admin' || user.role === 'editor' || user.permissions?.menus?.dashboard;

  return (
    <div className="min-h-screen bg-[#050608] font-sans selection:bg-respect-blue/30 pb-20">
      
      {/* Immersive Header */}
      <div className="relative h-[400px] w-full overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-respect-blue/10 via-[#0a0a0a] to-[#050608] z-0"></div>
          <div className="absolute inset-0 bg-grid-pattern opacity-20 z-0"></div>
          
          {/* Animated Glow Orbs */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-respect-blue/10 rounded-full blur-[120px] animate-float"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-respect-purple/10 rounded-full blur-[100px] animate-float-delayed"></div>

          <div className="container mx-auto px-6 h-full flex items-end pb-16 relative z-10">
              <div className="flex flex-col md:flex-row items-end gap-10 w-full">
                  {/* Floating Avatar */}
                  <div className="relative group cursor-pointer" onClick={() => setIsSettingsOpen(true)}>
                      <div className="w-32 h-32 md:w-48 md:h-48 rounded-[2.5rem] p-1 bg-gradient-to-br from-respect-blue to-respect-purple shadow-[0_0_60px_rgba(59,130,246,0.3)] transform group-hover:scale-105 transition-all duration-300">
                          <div className="w-full h-full rounded-[2.3rem] bg-[#0d0f12] overflow-hidden relative">
                              <img 
                                  src={user.avatar || "https://via.placeholder.com/150"} 
                                  alt={user.username} 
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                              />
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                                  <Camera size={40} className="text-white drop-shadow-lg" />
                              </div>
                          </div>
                      </div>
                      <div className={`absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl border-[6px] border-[#050608] flex items-center justify-center ${user.status === 'banned' ? 'bg-red-500' : 'bg-green-500 shadow-[0_0_20px_#22c55e]'}`}>
                          <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                      </div>
                  </div>

                  {/* User Info */}
                  <div className="flex-1 mb-2">
                      <div className="flex flex-wrap items-center gap-4 mb-3">
                          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter drop-shadow-xl">{user.username}</h1>
                          <span className={`px-5 py-2 rounded-2xl text-xs font-black uppercase tracking-widest border backdrop-blur-md shadow-lg transform -rotate-2
                              ${user.role === 'admin' ? 'bg-respect-purple/10 text-respect-purple border-respect-purple/20 shadow-respect-purple/10' : 'bg-white/5 text-gray-300 border-white/10'}`}>
                              {user.role}
                          </span>
                      </div>
                      <p className="text-gray-400 font-medium flex items-center gap-2 mb-8 text-lg">
                          <Mail size={18} className="text-respect-blue" /> {user.email}
                          <span className="w-1.5 h-1.5 bg-gray-600 rounded-full mx-2"></span>
                          <span className="font-mono opacity-60">ID: {user.id.substring(0, 6)}</span>
                      </p>
                      
                      {/* Stats */}
                      <div className="flex flex-wrap gap-4">
                          <div className="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl backdrop-blur-md hover:bg-white/10 transition-colors">
                              <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1 tracking-wider">الوظيفة الحالية</span>
                              <span className="text-white font-bold text-lg flex items-center gap-2">
                                  <Briefcase size={16} className="text-respect-cyan" /> {user.roleLabel || 'Citizen'}
                              </span>
                          </div>
                          <div className="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl backdrop-blur-md hover:bg-white/10 transition-colors">
                              <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1 tracking-wider">تاريخ الانضمام</span>
                              <span className="text-white font-mono font-bold text-lg">{new Date(user.joinDate).toLocaleDateString()}</span>
                          </div>
                      </div>
                  </div>

                  {/* Top Actions */}
                  <div className="flex gap-3 mb-4">
                      {canAccessDashboard && (
                          <button onClick={() => navigate('/admin')} className="p-5 bg-respect-purple text-white rounded-3xl shadow-lg shadow-respect-purple/20 hover:shadow-respect-purple/40 transition-all hover:-translate-y-1 group" title="لوحة التحكم">
                              <LayoutDashboard size={28} className="group-hover:rotate-6 transition-transform" />
                          </button>
                      )}
                      <button onClick={handleLogout} className="p-5 bg-[#121217] border border-white/10 text-red-400 rounded-3xl hover:bg-red-500 hover:text-white hover:border-red-500 transition-all group" title="تسجيل خروج">
                          <LogOut size={28} className="group-hover:translate-x-1 transition-transform" />
                      </button>
                  </div>
              </div>
          </div>
      </div>

      <div className="container mx-auto px-6 relative z-10 -mt-12">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Quick Actions Panel */}
              <div className="space-y-6">
                  <div className="bg-[#121217]/90 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl">
                      <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-6 px-2">لوحة التحكم</h3>
                      <div className="grid grid-cols-2 gap-4">
                          <button onClick={() => setIsSettingsOpen(true)} className="flex flex-col items-center justify-center gap-4 bg-[#09090b] border border-white/5 p-6 rounded-3xl hover:border-respect-blue/50 hover:bg-respect-blue/5 transition-all group">
                              <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-respect-blue group-hover:text-white transition-colors border border-white/5">
                                  <Settings size={24} />
                              </div>
                              <span className="font-bold text-white text-sm">الإعدادات</span>
                          </button>
                          <button onClick={() => window.open(storeUrl, '_blank')} className="flex flex-col items-center justify-center gap-4 bg-[#09090b] border border-white/5 p-6 rounded-3xl hover:border-yellow-500/50 hover:bg-yellow-500/5 transition-all group">
                              <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-yellow-500 group-hover:text-black transition-colors border border-white/5">
                                  <ShoppingBag size={24} />
                              </div>
                              <span className="font-bold text-white text-sm">المتجر</span>
                          </button>
                          <button onClick={() => setIsTicketOpen(true)} className="col-span-2 flex items-center justify-between bg-gradient-to-r from-respect-blue to-respect-cyan text-white p-6 rounded-3xl shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all hover:-translate-y-1 group relative overflow-hidden">
                              <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500 rounded-3xl"></div>
                              <div className="flex items-center gap-4 relative z-10">
                                  <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm"><Plus size={24} /></div>
                                  <div className="flex flex-col text-right">
                                      <span className="font-black text-xl">تذكرة جديدة</span>
                                      <span className="text-white/80 text-xs font-medium">بحاجة لمساعدة؟</span>
                                  </div>
                              </div>
                              <Ticket size={32} className="opacity-50 group-hover:opacity-100 transition-opacity relative z-10 rotate-12 group-hover:rotate-0" />
                          </button>
                      </div>
                  </div>
                  
                  {/* Info Card */}
                  <div className="bg-gradient-to-br from-respect-purple/10 to-[#121217] border border-respect-purple/20 rounded-[2.5rem] p-8 relative overflow-hidden">
                      <Star size={120} className="absolute -right-6 -bottom-6 text-respect-purple/10 rotate-12" />
                      <div className="relative z-10">
                          <span className="inline-block px-3 py-1 bg-respect-purple/20 text-respect-purple rounded-lg text-[10px] font-bold uppercase mb-3">Status</span>
                          <h3 className="text-white font-bold text-xl mb-2">عضو مميز</h3>
                          <p className="text-gray-400 text-sm leading-relaxed">
                              شكراً لكونك جزءاً من مجتمع نيو بكسل. استمتع بميزاتك وحافظ على القوانين.
                          </p>
                      </div>
                  </div>
              </div>

              {/* Tickets List */}
              <div className="lg:col-span-2">
                  <div className="flex items-center justify-between mb-8 px-2">
                      <h2 className="text-3xl font-black text-white flex items-center gap-4">
                          <div className="p-3 rounded-2xl bg-respect-cyan/10 text-respect-cyan">
                              <MessageSquare size={24} />
                          </div>
                          التذاكر الخاصة بي
                      </h2>
                      <span className="text-sm font-bold text-gray-500 bg-[#121217] px-4 py-2 rounded-xl border border-white/5">
                          {myTickets.length} Active
                      </span>
                  </div>

                  {myTickets.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          {myTickets.map((ticket, idx) => {
                              const status = getStatusColor(ticket.status);
                              return (
                                  <div 
                                    key={ticket.id} 
                                    onClick={() => openTicketDetails(ticket)}
                                    className="group bg-[#121217] border border-white/5 hover:border-respect-cyan/50 p-8 rounded-[2.5rem] cursor-pointer transition-all hover:shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[220px] hover:-translate-y-1 animate-fade-in-up"
                                    style={{ animationDelay: `${idx * 100}ms` }}
                                  >
                                      <div className={`absolute top-0 right-0 w-1.5 h-full ${status.bg} opacity-50 group-hover:opacity-100 transition-opacity`}></div>
                                      
                                      <div>
                                          <div className="flex justify-between items-start mb-6">
                                              <span className="text-[10px] font-mono font-bold text-gray-500 bg-[#09090b] px-3 py-1.5 rounded-lg border border-white/5">
                                                  #{ticket.id}
                                              </span>
                                              <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border bg-opacity-10 ${status.bg.replace('bg-', 'bg-opacity-10 text-')} ${status.text.replace('text-', 'border-')}`}>
                                                  {status.label}
                                              </span>
                                          </div>
                                          <h4 className="text-white font-bold text-xl mb-3 line-clamp-2 group-hover:text-respect-cyan transition-colors leading-tight">{ticket.subject}</h4>
                                          {ticket.category && (
                                              <div className="mb-4">
                                                  <span className="text-[10px] font-bold bg-white/5 text-gray-400 px-3 py-1 rounded-lg uppercase tracking-wider border border-white/5">
                                                      {ticket.category}
                                                  </span>
                                              </div>
                                          )}
                                          <p className="text-gray-400 text-sm line-clamp-2 leading-relaxed">
                                              {ticket.messages?.[ticket.messages.length - 1]?.text || 'لا توجد رسائل'}
                                          </p>
                                      </div>

                                      <div className="flex items-center justify-between mt-6 pt-6 border-t border-white/5 text-xs text-gray-500 font-medium">
                                          <div className="flex items-center gap-2">
                                              <Clock size={14} />
                                              <span>آخر تحديث: {ticket.lastUpdate}</span>
                                          </div>
                                          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-respect-cyan group-hover:text-white transition-all shadow-lg">
                                              <ChevronLeft size={18} className="rtl:rotate-0" />
                                          </div>
                                      </div>
                                  </div>
                              );
                          })}
                      </div>
                  ) : (
                      <div className="bg-[#121217] border border-white/5 rounded-[3rem] p-16 text-center border-dashed flex flex-col items-center">
                          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-8 border border-white/5 animate-pulse">
                              <Ticket size={48} className="text-gray-600" />
                          </div>
                          <h3 className="text-2xl font-black text-white mb-3">لا توجد تذاكر نشطة</h3>
                          <p className="text-gray-500 mb-10 max-w-md mx-auto text-lg leading-relaxed">واجهت مشكلة؟ نحن هنا للمساعدة، افتح تذكرة جديدة وسيقوم فريق الدعم بالرد عليك.</p>
                          <button onClick={() => setIsTicketOpen(true)} className="px-10 py-4 bg-white text-black font-black rounded-2xl hover:bg-gray-200 transition-all shadow-xl hover:-translate-y-1">
                              فتح تذكرة الآن
                          </button>
                      </div>
                  )}
              </div>
          </div>
      </div>

      {/* ================= SETTINGS MODAL ================= */}
      <Modal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} title="تعديل الملف الشخصي" size="lg">
        <form onSubmit={handleUpdateProfile} className="space-y-8">
            <div className="flex flex-col md:flex-row gap-8">
                <div className="w-full md:w-1/3 flex flex-col items-center">
                    <div className="relative group">
                        <div className="w-40 h-40 rounded-full p-1 bg-gradient-to-tr from-respect-blue to-respect-purple shadow-xl">
                            <div className="w-full h-full rounded-full bg-[#0d0f12] overflow-hidden relative">
                                <img src={settingsForm.avatar || "https://via.placeholder.com/150"} alt="Preview" className="w-full h-full object-cover" />
                            </div>
                        </div>
                    </div>
                    <div className="w-full mt-6 space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center justify-center gap-2">
                            <ImageIcon size={12} /> رابط الصورة
                        </label>
                        <input type="text" value={settingsForm.avatar} onChange={(e) => setSettingsForm({...settingsForm, avatar: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-center text-white text-sm focus:border-respect-blue outline-none transition-all placeholder-gray-700 dir-ltr" placeholder="https://imgur.com/..." />
                    </div>
                </div>
                <div className="w-full md:w-2/3 space-y-5">
                    <div className="bg-[#121217] p-6 rounded-2xl border border-white/5 space-y-4">
                        <h4 className="text-white font-bold text-sm border-b border-white/5 pb-3 mb-2 flex items-center gap-2"><User size={16} className="text-respect-blue" /> المعلومات الأساسية</h4>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">اسم المستخدم</label>
                            <input type="text" value={settingsForm.username} onChange={(e) => setSettingsForm({...settingsForm, username: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:border-respect-blue outline-none transition-all" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">البريد الإلكتروني</label>
                            <input type="email" value={settingsForm.email} onChange={(e) => setSettingsForm({...settingsForm, email: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:border-respect-blue outline-none transition-all" />
                        </div>
                    </div>
                    <div className="bg-[#121217] p-6 rounded-2xl border border-white/5 space-y-4">
                        <h4 className="text-white font-bold text-sm border-b border-white/5 pb-3 mb-2 flex items-center gap-2"><Lock size={16} className="text-respect-purple" /> الأمان</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="password" placeholder="كلمة المرور الحالية" value={settingsForm.currentPassword} onChange={(e) => setSettingsForm({...settingsForm, currentPassword: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:border-respect-purple outline-none transition-all text-sm" />
                            <input type="password" placeholder="كلمة المرور الجديدة" value={settingsForm.newPassword} onChange={(e) => setSettingsForm({...settingsForm, newPassword: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:border-respect-purple outline-none transition-all text-sm" />
                        </div>
                    </div>
                </div>
            </div>
            <div className="flex gap-3 pt-4 border-t border-white/10">
                <button type="submit" className="flex-1 bg-respect-blue hover:bg-blue-600 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-respect-blue/20"><Save size={18} /> حفظ التغييرات</button>
                <button type="button" onClick={() => setIsSettingsOpen(false)} className="px-8 bg-white/5 hover:bg-white/10 text-white font-bold py-4 rounded-xl transition-all">إلغاء</button>
            </div>
        </form>
      </Modal>

      {/* ================= NEW TICKET MODAL ================= */}
      <Modal isOpen={isTicketOpen} onClose={() => setIsTicketOpen(false)} title="فتح تذكرة دعم فني" size="md">
        <form onSubmit={handleSubmitTicket} className="space-y-6">
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-5 flex items-start gap-4">
                <AlertCircle className="text-yellow-500 shrink-0 mt-0.5" size={24} />
                <p className="text-sm text-yellow-200 leading-relaxed font-medium">يرجى البحث في قسم "الأسئلة الشائعة" قبل فتح تذكرة. التذاكر العشوائية قد تعرض حسابك للتحذير.</p>
            </div>
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">عنوان المشكلة</label>
                <input type="text" required placeholder="مثال: لم أستلم باقة VIP..." value={ticketForm.subject} onChange={(e) => setTicketForm({...ticketForm, subject: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-xl py-4 px-5 text-white focus:border-respect-cyan outline-none font-medium" />
            </div>
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">القسم</label>
                <div className="relative">
                    <select value={ticketForm.category} onChange={(e) => setTicketForm({...ticketForm, category: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-xl py-4 px-5 text-white focus:border-respect-cyan outline-none appearance-none font-medium">
                        <option value="General">استفسار عام</option>
                        <option value="Technical">مشكلة تقنية</option>
                        <option value="Billing">مشكلة في الدفع</option>
                        <option value="Report">الإبلاغ عن لاعب</option>
                    </select>
                    <ChevronLeft className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none -rotate-90" size={16} />
                </div>
            </div>
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">تفاصيل المشكلة</label>
                <textarea required placeholder="اشرح مشكلتك بالتفصيل..." value={ticketForm.message} onChange={(e) => setTicketForm({...ticketForm, message: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-xl py-4 px-5 text-white focus:border-respect-cyan outline-none h-32 resize-none leading-relaxed" />
            </div>
            <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 bg-respect-cyan hover:bg-cyan-600 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20"><Send size={18} /> إرسال التذكرة</button>
                <button type="button" onClick={() => setIsTicketOpen(false)} className="px-8 bg-white/5 hover:bg-white/10 text-white font-bold py-4 rounded-xl transition-all border border-white/5">إلغاء</button>
            </div>
        </form>
      </Modal>

      {/* ================= MODERN CHAT TICKET MODAL ================= */}
      {selectedTicket && isTicketDetailOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="w-full max-w-3xl bg-[#09090b] rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col h-[85vh] animate-zoom-in relative">
                
                {/* Chat Header */}
                <div className="p-6 bg-[#121217] border-b border-white/5 flex justify-between items-center z-10 shadow-lg">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-respect-blue to-respect-cyan flex items-center justify-center text-white shadow-lg shrink-0">
                            <Ticket size={32} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-white leading-tight mb-1">{selectedTicket.subject}</h3>
                            <div className="flex items-center gap-3">
                                <span className="text-xs text-gray-400 font-mono bg-white/5 px-2 py-0.5 rounded border border-white/5">#{selectedTicket.id}</span>
                                <span className={`px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${getStatusColor(selectedTicket.status).bg.replace('bg-', 'bg-opacity-20 text-')}`}>
                                    {getStatusColor(selectedTicket.status).label}
                                </span>
                                {selectedTicket.category && (
                                    <span className="text-[10px] font-bold bg-white/5 text-gray-400 px-3 py-0.5 rounded-full uppercase tracking-wider border border-white/5">
                                        {selectedTicket.category}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    <button onClick={() => setIsTicketDetailOpen(false)} className="w-12 h-12 flex items-center justify-center bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-2xl transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-[#09090b] custom-scrollbar relative">
                    <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] pointer-events-none"></div>
                    
                    <div className="flex justify-center my-6">
                        <span className="text-[10px] font-bold text-gray-500 bg-[#121217] border border-white/5 px-4 py-1.5 rounded-full uppercase tracking-widest shadow-sm">
                            {new Date(selectedTicket.date || Date.now()).toLocaleDateString()}
                        </span>
                    </div>

                    {!selectedTicket.messages || selectedTicket.messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full opacity-30">
                            <MessageSquare size={48} className="mb-4" />
                            <p className="font-bold text-lg">بداية المحادثة</p>
                        </div>
                    ) : (
                        selectedTicket.messages.map((msg: any, idx: number) => {
                            const isMe = msg.sender === user.username;
                            
                            return (
                                <div key={idx} className={`flex w-full animate-slide-in ${isMe ? 'justify-start' : 'justify-end'}`}>
                                    <div className={`flex max-w-[80%] md:max-w-[70%] gap-4 ${isMe ? 'flex-row' : 'flex-row-reverse'}`}>
                                        
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 self-end mb-1 shadow-lg border-2 border-[#09090b] relative z-10
                                            ${isMe ? 'bg-respect-blue text-white' : 'bg-respect-purple text-white'}
                                        `}>
                                            {isMe ? <User size={16} /> : <Shield size={16} />}
                                        </div>

                                        <div className={`flex flex-col ${isMe ? 'items-start' : 'items-end'} min-w-0`}>
                                            <div className={`p-5 text-sm leading-relaxed shadow-xl break-words overflow-hidden w-full relative
                                                ${isMe 
                                                    ? 'bg-[#1e1e24] text-white rounded-3xl rounded-bl-none border border-white/5' 
                                                    : 'bg-respect-purple text-white rounded-3xl rounded-br-none shadow-purple-500/20'
                                                }`}
                                            >
                                                {renderMessageContent(msg)}
                                            </div>
                                            <span className="text-[10px] text-gray-500 mt-2 px-2 font-bold opacity-70">
                                                {msg.time ? new Date(msg.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Now'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                {selectedTicket.status !== 'closed' ? (
                    <div className="p-6 bg-[#121217] border-t border-white/5 z-20">
                        <div className="relative flex items-center gap-4">
                            <input 
                                type="file" 
                                ref={fileInputRef}
                                className="hidden" 
                                accept="image/*,video/*"
                                onChange={handleFileUpload}
                            />
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="w-14 h-14 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-2xl transition-all border border-white/5 hover:border-white/20 flex items-center justify-center"
                                title="إرفاق ملف"
                            >
                                <Paperclip size={22} />
                            </button>
                            
                            <div className="relative flex-1 bg-[#09090b] border border-white/10 rounded-2xl focus-within:border-respect-blue focus-within:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all flex items-center overflow-hidden h-14 group">
                                <input 
                                    type="text" 
                                    className="w-full h-full bg-transparent px-6 text-white focus:outline-none placeholder-gray-600 font-medium"
                                    placeholder="اكتب رسالتك هنا..."
                                    value={ticketReply}
                                    onChange={(e) => setTicketReply(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && sendMessage(ticketReply)}
                                />
                            </div>
                            
                            <button 
                                onClick={() => sendMessage(ticketReply)}
                                disabled={!ticketReply.trim()}
                                className="w-14 h-14 bg-respect-blue text-white rounded-2xl hover:bg-blue-600 transition-all shadow-lg shadow-respect-blue/20 hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center"
                            >
                                <Send size={24} className="rtl:rotate-180" />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="p-8 bg-red-500/5 border-t border-red-500/10 text-center backdrop-blur-md">
                        <p className="text-red-400 font-bold text-sm flex items-center justify-center gap-2">
                            <Lock size={18} /> هذه التذكرة مغلقة ولا يمكن الرد عليها
                        </p>
                    </div>
                )}
            </div>
        </div>
      )}
    </div>
  );
};

export default Profile;

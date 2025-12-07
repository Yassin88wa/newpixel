
import React, { useState, useEffect } from 'react';
import { Modal } from '../components/Modal';
import { useNotification } from '../context/NotificationContext';
import { Search, Edit, Ban, User, AlertOctagon, Save, Shield, CheckCircle2, Mail, Calendar, Briefcase, Trash2, UserX } from 'lucide-react';
import { WebUser, UserPermissions } from '../types';
import { logToDiscord, USER_LOGS_WEBHOOK_URL, DELETE_WEBHOOK_URL } from '../services/discordLog';
import { authService } from '../services/auth';
import { api } from '../services/api'; 
import { useLocation } from 'react-router-dom';

const DEFAULT_PERMISSIONS: UserPermissions = {
    menus: {
        dashboard: true,
        users: false,
        orders: false,
        products: false,
        tickets: false,
        settings: false,
        quizzes: false,
        applications: false,
        content: false,
        creators: false, 
        rules: false,
        tutorials: false
    },
    actions: {
        canBanUsers: false,
        canDeleteProducts: false,
        canViewRevenue: false,
        canReplyTickets: false,
        canEditSettings: false
    },
    manageableDepts: []
};

const Users = () => {
  const [users, setUsers] = useState<WebUser[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { addNotification } = useNotification();
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  // Modals State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isBanModalOpen, setIsBanModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  const [selectedUser, setSelectedUser] = useState<WebUser | null>(null);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

  // Fetch Users from API
  const fetchData = async () => {
      try {
          const data = await api.get('users.php');
          if (Array.isArray(data)) {
              setUsers(data);
          } else {
              setUsers([]);
          }
      } catch (error) {
          console.error("Failed to fetch data", error);
          addNotification('error', 'فشل جلب البيانات من الخادم');
      } finally {
          setLoading(false);
      }
  };

  useEffect(() => {
      fetchData();
      const params = new URLSearchParams(location.search);
      const querySearch = params.get('search');
      if (querySearch) {
          setSearchTerm(querySearch);
      }
  }, [location.search]);

  // Create/Edit User Form State
  const [editFormData, setEditFormData] = useState({
    id: '',
    username: '',
    email: '',
    role: 'customer', 
    roleLabel: '',    
    status: 'active' as 'active' | 'banned' | 'pending',
    password: ''
  });

  const [permissions, setPermissions] = useState<UserPermissions>(JSON.parse(JSON.stringify(DEFAULT_PERMISSIONS)));

  const handleBanClick = (user: WebUser) => {
    setSelectedUser(user);
    setIsBanModalOpen(true);
  };

  const handleDeleteClick = (user: WebUser) => {
    setSelectedUser(user);
    setDeleteConfirmationText('');
    setIsDeleteModalOpen(true);
  };

  const handleEditClick = (user: WebUser) => {
    setEditFormData({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role, 
        roleLabel: user.roleLabel || user.role, 
        status: user.status || 'active',
        password: '' 
    });
    
    if (user.permissions) {
        setPermissions(user.permissions);
    } else {
        setPermissions(JSON.parse(JSON.stringify(DEFAULT_PERMISSIONS)));
    }

    setIsEditModalOpen(true);
  };

  const confirmBan = async () => {
    if (selectedUser) {
        try {
            await api.put('users.php', { ...selectedUser, status: 'banned' });
            
            // Refresh local state
            setUsers(users.map(u => u.id === selectedUser.id ? { ...u, status: 'banned' as const } : u));
            
            const admin = authService.getCurrentUser();
            logToDiscord("🚫 حظر مستخدم", `قام المسؤول **${admin?.username}** بحظر **${selectedUser.username}**.`, "error", [], USER_LOGS_WEBHOOK_URL);
            addNotification('warning', `تم حظر المستخدم ${selectedUser.username} بنجاح`);
            setIsBanModalOpen(false);
        } catch (e) {
            addNotification('error', 'حدث خطأ أثناء الحظر');
        }
    }
  };

  const confirmDelete = async () => {
      if (selectedUser) {
          if (deleteConfirmationText.toLowerCase() !== 'delete' && deleteConfirmationText !== 'حذف') {
              addNotification('error', 'كلمة التأكيد غير صحيحة');
              return;
          }

          try {
              await api.delete('users.php', selectedUser.id);
              
              setUsers(users.filter(u => u.id !== selectedUser.id));
              
              const admin = authService.getCurrentUser();
              logToDiscord("🗑️ حذف حساب", `قام المسؤول **${admin?.username}** بحذف حساب **${selectedUser.username}** نهائياً.`, "error", [], DELETE_WEBHOOK_URL);
              
              addNotification('success', `تم حذف حساب ${selectedUser.username} نهائياً`);
              setIsDeleteModalOpen(false);
              setSelectedUser(null);
          } catch (e) {
              addNotification('error', 'حدث خطأ أثناء الحذف');
          }
      }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        const user = await authService.register(editFormData.email, editFormData.password, editFormData.username);
        setUsers([user, ...users]);
        addNotification('success', `تم إنشاء المستخدم ${editFormData.username} بنجاح`);
        setIsCreateModalOpen(false);
    } catch (e: any) {
        addNotification('error', 'فشل إنشاء المستخدم: ' + e.message);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
          // Prepare data for API
          const updateData: any = {
              id: editFormData.id,
              username: editFormData.username,
              email: editFormData.email,
              role: editFormData.role,
              roleLabel: editFormData.roleLabel,
              status: editFormData.status,
              permissions: permissions // Ensure permissions are sent
          };

          // Only send password if user entered a new one
          if (editFormData.password && editFormData.password.trim() !== '') {
              updateData.password = editFormData.password;
          }

          const response = await api.put('users.php', updateData);
          
          if (response && response.error) {
              throw new Error(response.error);
          }

          // Update Local State
          setUsers(users.map(u => u.id === editFormData.id ? { ...u, ...updateData } as WebUser : u));
          
          addNotification('success', `تم تحديث المستخدم ${editFormData.username}`);
          setIsEditModalOpen(false);
      } catch (e: any) {
          console.error("Update Error:", e);
          const msg = e.message?.includes("Invalid Server") ? "استجابة غير صالحة من السيرفر (تأكد من ملفات API)" : e.message;
          addNotification('error', `فشل التحديث: ${msg || 'خطأ غير معروف'}`);
      }
  };

  const filteredUsers = users.filter(user => {
      const s = searchTerm.toLowerCase();
      return user.username.toLowerCase().includes(s) || user.email.toLowerCase().includes(s);
  });

  const getRoleBadgeStyle = (role: string) => {
      switch(role) {
          case 'admin': return 'bg-respect-purple/10 text-respect-purple border-respect-purple/20';
          case 'editor': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
          default: return 'bg-white/5 text-gray-400 border-white/10';
      }
  };

  const getRoleGradient = (role: string) => {
      switch(role) {
          case 'admin': return 'from-respect-purple/20 to-respect-blue/20';
          case 'editor': return 'from-blue-500/20 to-cyan-500/20';
          default: return 'from-white/5 to-white/5';
      }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div></div>;

  return (
    <div className="space-y-6">
      
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-[#121217] p-4 rounded-2xl border border-white/5 shadow-xl">
        <div className="relative w-full md:w-96 group">
          <Search className="absolute right-4 top-3.5 text-gray-500 group-focus-within:text-respect-blue transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="بحث عن مستخدم (الاسم، البريد)..." 
            className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 pr-12 pl-4 text-white focus:outline-none focus:border-respect-blue transition-colors placeholder-gray-600 font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex gap-3">
            <button 
                onClick={() => {
                    setEditFormData({ id: '', username: '', email: '', password: '', role: 'customer', roleLabel: '', status: 'active' });
                    setIsCreateModalOpen(true);
                }}
                className="px-6 py-3 bg-respect-blue hover:bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-respect-blue/20 transition-all flex items-center gap-2 hover:-translate-y-1"
            >
                <User size={20} />
                <span>إضافة مستخدم</span>
            </button>
        </div>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredUsers.length === 0 ? (
            <div className="col-span-full text-center py-20 text-gray-500 bg-[#121217] rounded-2xl border border-dashed border-white/10">
                <User size={48} className="mx-auto mb-4 opacity-50" />
                <p>لا توجد نتائج مطابقة</p>
            </div>
        ) : (
            filteredUsers.map((user, idx) => (
                <div 
                    key={user.id} 
                    className="group bg-[#121217] border border-white/5 hover:border-white/10 rounded-3xl overflow-hidden transition-all hover:-translate-y-1 hover:shadow-2xl relative animate-fade-in-up"
                    style={{ animationDelay: `${idx * 50}ms` }}
                >
                    {/* Header Banner */}
                    <div className={`h-24 bg-gradient-to-r ${getRoleGradient(user.role)} relative`}>
                        <div className="absolute top-4 right-4 flex gap-2">
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-lg border uppercase backdrop-blur-md ${getRoleBadgeStyle(user.role)}`}>
                                {user.role}
                            </span>
                            {user.status === 'banned' && (
                                <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-red-500 text-white shadow-lg animate-pulse">
                                    BANNED
                                </span>
                            )}
                        </div>
                        
                        {/* Actions Menu (Visible on Hover) */}
                        <div className="absolute top-4 left-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0 duration-300">
                             <button 
                                onClick={() => handleEditClick(user)}
                                className="p-2 bg-black/40 hover:bg-white/10 text-white rounded-lg backdrop-blur-md transition-colors"
                                title="تعديل"
                             >
                                <Edit size={14} />
                             </button>
                             <button 
                                onClick={() => handleDeleteClick(user)}
                                className="p-2 bg-black/40 hover:bg-red-500/20 text-red-400 rounded-lg backdrop-blur-md transition-colors"
                                title="حذف نهائي"
                             >
                                <Trash2 size={14} />
                             </button>
                        </div>
                    </div>

                    {/* Profile Content */}
                    <div className="px-6 pb-6 relative">
                        <div className="flex justify-between items-end -mt-10 mb-4">
                            <div className="relative">
                                <img 
                                    src={user.avatar || "https://via.placeholder.com/150"} 
                                    alt={user.username} 
                                    className="w-20 h-20 rounded-2xl object-cover border-4 border-[#121217] shadow-xl group-hover:scale-105 transition-transform" 
                                />
                                <div className={`absolute bottom-0 right-0 w-4 h-4 border-4 border-[#121217] rounded-full ${user.status === 'banned' ? 'bg-red-500' : 'bg-green-500'}`}></div>
                            </div>
                            
                            {/* Ban Button (Quick Action) */}
                            {user.status !== 'banned' && (
                                <button 
                                    onClick={() => handleBanClick(user)}
                                    className="text-gray-500 hover:text-red-400 transition-colors p-2 bg-white/5 rounded-xl hover:bg-white/10"
                                    title="حظر المستخدم"
                                >
                                    <Ban size={18} />
                                </button>
                            )}
                        </div>

                        <div className="mb-6">
                            <h3 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
                                {user.username}
                                {user.role === 'admin' && <Shield size={16} className="text-respect-purple fill-respect-purple/20" />}
                            </h3>
                            <div className="flex items-center gap-2 text-xs text-gray-500 font-mono">
                                <Mail size={12} />
                                <span className="truncate">{user.email}</span>
                            </div>
                        </div>

                        {/* Quick Stats Grid */}
                        <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                                <span className="block text-[10px] text-gray-500 font-bold uppercase mb-1">الوظيفة</span>
                                <div className="flex items-center gap-2 text-sm text-gray-300">
                                    <Briefcase size={14} className="text-respect-blue" />
                                    <span>{user.job || 'Unemployed'}</span>
                                </div>
                            </div>
                            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                                <span className="block text-[10px] text-gray-500 font-bold uppercase mb-1">تاريخ الانضمام</span>
                                <div className="flex items-center gap-2 text-sm text-gray-300">
                                    <Calendar size={14} className="text-gray-500" />
                                    <span>{new Date(user.joinDate).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))
        )}
      </div>

      {/* Edit User Modal */}
      <Modal 
        isOpen={isEditModalOpen || isCreateModalOpen} 
        onClose={() => { setIsEditModalOpen(false); setIsCreateModalOpen(false); }} 
        title={isCreateModalOpen ? "إنشاء مستخدم جديد" : "تعديل بيانات المستخدم"}
        size="lg"
      >
        <form onSubmit={isCreateModalOpen ? handleCreateSubmit : handleEditSubmit} className="space-y-8">
            <div className="space-y-6">
                
                {/* Basic Info Section */}
                <div className="bg-[#121217] p-6 rounded-2xl border border-white/5">
                    <h4 className="text-white font-bold mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
                        <User size={16} className="text-respect-blue" /> البيانات الأساسية
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">اسم المستخدم</label>
                            <input type="text" required value={editFormData.username} onChange={(e) => setEditFormData({...editFormData, username: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-respect-blue" />
                        </div>
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">البريد الإلكتروني</label>
                            <input type="email" required value={editFormData.email} onChange={(e) => setEditFormData({...editFormData, email: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-respect-blue" />
                        </div>
                        
                        {/* Access Level */}
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">الصلاحية (Access Level)</label>
                            <select 
                                value={editFormData.role}
                                onChange={(e) => setEditFormData({...editFormData, role: e.target.value})}
                                className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-respect-blue"
                            >
                                <option value="customer">مستخدم عادي (User)</option>
                                <option value="editor">مشرف (Editor)</option>
                                <option value="admin">مسؤول كامل (Admin)</option>
                            </select>
                        </div>

                        {/* Role Label */}
                        <div>
                            <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">المسمى الوظيفي</label>
                            <input 
                                type="text" 
                                placeholder="مثال: قائد الشرطة"
                                value={editFormData.roleLabel}
                                onChange={(e) => setEditFormData({...editFormData, roleLabel: e.target.value})}
                                className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-respect-blue font-bold"
                            />
                        </div>

                        <div>
                             <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">الحالة</label>
                             <select value={editFormData.status} onChange={(e) => setEditFormData({...editFormData, status: e.target.value as any})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-respect-blue">
                                <option value="active">نشط (Active)</option>
                                <option value="banned">محظور (Banned)</option>
                                <option value="pending">معلق (Pending)</option>
                             </select>
                        </div>

                        <div className="col-span-1 md:col-span-2">
                            <label className="block text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">كلمة المرور</label>
                            <input type="password" value={editFormData.password} onChange={(e) => setEditFormData({...editFormData, password: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-respect-blue" placeholder={isCreateModalOpen ? "مطلوب" : "اتركه فارغاً إذا كنت لا تريد التغيير"} required={isCreateModalOpen} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-6 flex gap-3 border-t border-white/10">
                <button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-green-600/20 flex items-center justify-center gap-2"><Save size={20} /> حفظ البيانات</button>
                <button type="button" onClick={() => { setIsEditModalOpen(false); setIsCreateModalOpen(false); }} className="px-8 bg-white/5 hover:bg-white/10 text-white font-bold py-3.5 rounded-xl transition-all border border-white/5">إلغاء</button>
            </div>
        </form>
      </Modal>

      {/* Ban User Modal */}
      <Modal
        isOpen={isBanModalOpen}
        onClose={() => setIsBanModalOpen(false)}
        title="تأكيد حظر المستخدم"
        size="sm"
      >
        <div className="text-center py-4">
            <div className="w-20 h-20 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse border border-red-500/20">
                <AlertOctagon size={40} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">هل أنت متأكد؟</h3>
            <p className="text-gray-400 mb-8 leading-relaxed">أنت على وشك حظر المستخدم <span className="text-white font-bold bg-white/5 px-2 rounded">{selectedUser?.username}</span>.<br/> لن يتمكن من الدخول للموقع بعد الآن.</p>
            <div className="flex gap-3">
                <button onClick={confirmBan} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-red-500/20">حظر المستخدم</button>
                <button onClick={() => setIsBanModalOpen(false)} className="flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-3 rounded-xl transition-all border border-white/5">إلغاء</button>
            </div>
        </div>
      </Modal>

      {/* DELETE USER MODAL */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="حذف الحساب نهائياً"
        size="md"
      >
        <div className="relative overflow-hidden rounded-2xl bg-[#0f0f13] border border-red-500/10 p-8 text-center">
            {/* Background Effect */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-red-500/5 blur-3xl pointer-events-none"></div>
            
            <div className="relative z-10">
                <div className="w-24 h-24 bg-[#1a1a20] rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.1)] group">
                    <UserX size={48} className="text-red-500 animate-pulse" />
                </div>
                
                <h3 className="text-2xl font-black text-white mb-3">هل أنت متأكد تماماً؟</h3>
                
                <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-4 mb-8">
                    <p className="text-red-200/80 text-sm leading-relaxed">
                        أنت على وشك حذف حساب <span className="text-white font-bold bg-red-500/20 px-2 py-0.5 rounded mx-1">{selectedUser?.username}</span>.
                        هذا الإجراء <span className="font-bold underline text-red-400">نهائي</span> وسيؤدي إلى مسح جميع البيانات، السجلات، والممتلكات المرتبطة بهذا المستخدم.
                    </p>
                </div>
                
                <div className="mb-8 text-right">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-3 pr-1">أكتب <span className="text-white">delete</span> أو <span className="text-white">حذف</span> للتأكيد</label>
                    <div className="relative">
                        <input 
                            type="text" 
                            value={deleteConfirmationText}
                            onChange={(e) => setDeleteConfirmationText(e.target.value)}
                            placeholder="اكتب كلمة التأكيد هنا..."
                            className="w-full bg-[#09090b] border border-white/10 focus:border-red-500 rounded-xl py-4 px-4 text-white text-lg font-bold focus:outline-none focus:ring-4 focus:ring-red-500/10 transition-all placeholder-gray-700 text-center tracking-widest"
                        />
                        {/* Visual feedback icon if matched */}
                        {(deleteConfirmationText.toLowerCase() === 'delete' || deleteConfirmationText.toLowerCase() === 'حذف') && (
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-green-500 animate-scale-in">
                                <CheckCircle2 size={24} />
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row gap-3">
                    <button 
                        onClick={() => setIsDeleteModalOpen(false)} 
                        className="flex-1 bg-[#18181b] hover:bg-[#202025] text-white font-bold py-4 rounded-xl transition-all border border-white/5"
                    >
                        إلغاء العملية
                    </button>
                    <button 
                        onClick={confirmDelete} 
                        disabled={deleteConfirmationText.toLowerCase() !== 'delete' && deleteConfirmationText.toLowerCase() !== 'حذف'}
                        className="flex-1 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-red-900/20 flex items-center justify-center gap-2 group"
                    >
                        <Trash2 size={20} className="group-hover:rotate-12 transition-transform" />
                        <span>حذف الحساب</span>
                    </button>
                </div>
            </div>
        </div>
      </Modal>
    </div>
  );
};

export default Users;

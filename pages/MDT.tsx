
import React, { useEffect, useState } from 'react';
import { GlassCard } from '../components/GlassCard';
import { FileText, Car, Users, Search, FolderOpen, PenTool, Lock, AlertTriangle } from 'lucide-react';
import { WebUser } from '../types';

const MDT = () => {
  const [currentUser, setCurrentUser] = useState<WebUser | null>(null);

  useEffect(() => {
      const user = JSON.parse(localStorage.getItem('newpixel_current_user') || 'null');
      setCurrentUser(user);
  }, []);

  const authorizedJobs = ['police', 'doj', 'admin']; // Admin included for oversight

  if (!currentUser || (!authorizedJobs.includes(currentUser.job || '') && currentUser.role !== 'admin')) {
      return (
          <div className="h-[calc(100vh-140px)] flex flex-col items-center justify-center text-center p-4">
              <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mb-6 animate-pulse border border-red-500/20">
                  <Lock size={48} className="text-red-500" />
              </div>
              <h2 className="text-3xl font-black text-white mb-2">وصول مقيد</h2>
              <p className="text-gray-400 max-w-md mb-8">
                  عذراً، هذا النظام مخصص فقط لأفراد الشرطة ووزارة العدل. يرجى مراجعة الإدارة إذا كنت تعتقد أن هذا خطأ.
              </p>
              <div className="bg-red-900/20 border border-red-500/20 p-4 rounded-xl flex items-center gap-3">
                  <AlertTriangle className="text-red-500" />
                  <span className="text-red-200 text-sm font-bold">Error Code: 403_FORBIDDEN_MDT</span>
              </div>
          </div>
      );
  }

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-6 animate-zoom-in">
      {/* MDT Header styled like a dashboard within a dashboard */}
      <div className="flex justify-between items-center bg-respect-blue/10 p-4 rounded-2xl border border-respect-blue/20">
         <div className="flex items-center gap-4">
            <div className="bg-respect-blue text-white p-3 rounded-xl shadow-lg shadow-respect-blue/30">
                <FileText size={24} />
            </div>
            <div>
                <h1 className="text-2xl font-bold text-white">نظام الشرطة المركزي</h1>
                <p className="text-respect-blue font-mono text-sm">Los Santos Police Department</p>
            </div>
         </div>
         <div className="flex gap-4 text-white/70">
            <div className="text-center">
                <span className="block text-2xl font-bold text-white">12</span>
                <span className="text-xs">ضابط متواجد</span>
            </div>
            <div className="text-center border-r border-white/10 pr-4">
                <span className="block text-2xl font-bold text-red-400">5</span>
                <span className="text-xs">بلاغات نشطة</span>
            </div>
         </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-6">
        {/* Navigation Grid */}
        <div className="col-span-12 md:col-span-3 grid grid-cols-2 md:grid-cols-1 gap-4 auto-rows-min content-start">
            <GlassCard className="cursor-pointer group hover:bg-respect-blue/20 border-respect-blue/10">
                <Users size={32} className="text-respect-blue mb-2 group-hover:scale-110 transition-transform" />
                <h3 className="text-lg font-bold text-white">بحث المواطنين</h3>
                <p className="text-xs text-gray-400 mt-1">سجل جنائي، ممتلكات، رخص</p>
            </GlassCard>
            
            <GlassCard className="cursor-pointer group hover:bg-respect-purple/20 border-respect-purple/10">
                <Car size={32} className="text-respect-purple mb-2 group-hover:scale-110 transition-transform" />
                <h3 className="text-lg font-bold text-white">بحث المركبات</h3>
                <p className="text-xs text-gray-400 mt-1">لوحات، مالك، بلاغات سرقة</p>
            </GlassCard>

             <GlassCard className="cursor-pointer group hover:bg-red-500/20 border-red-500/10">
                <FolderOpen size={32} className="text-red-500 mb-2 group-hover:scale-110 transition-transform" />
                <h3 className="text-lg font-bold text-white">القضايا النشطة</h3>
                <p className="text-xs text-gray-400 mt-1">إنشاء تقرير، أدلة، مطلوبين</p>
            </GlassCard>
        </div>

        {/* Main Content Area */}
        <div className="col-span-12 md:col-span-9">
            <GlassCard className="h-full flex flex-col">
                <div className="flex items-center gap-4 bg-black/40 p-2 rounded-xl border border-white/10 mb-6">
                    <Search className="text-gray-400 ml-2" />
                    <input type="text" placeholder="أدخل اسم، رقم هوية، أو رقم لوحة للبحث السريع..." className="bg-transparent w-full text-white focus:outline-none" />
                    <button className="bg-respect-blue hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-colors">بحث</button>
                </div>

                <div className="flex-1 overflow-auto">
                    <h3 className="text-white font-bold mb-4 border-b border-white/10 pb-2">أحدث البلاغات (Warrants & BOLOs)</h3>
                    
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-red-500/50 transition-colors">
                                <div className="w-24 h-24 bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                                    <img src={`https://picsum.photos/200/200?random=${i}`} className="w-full h-full object-cover" alt="suspect" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between">
                                        <h4 className="text-lg font-bold text-red-400">سطو مسلح - متجر 24/7</h4>
                                        <span className="text-xs text-gray-400 bg-black/50 px-2 py-1 rounded">منذ 15 دقيقة</span>
                                    </div>
                                    <p className="text-sm text-gray-300 mt-1">المشتبه به يرتدي قناع أسود، سيارة رياضة زرقاء. مسلح بمسدس ثقيل.</p>
                                    <div className="mt-3 flex gap-2">
                                        <span className="text-xs bg-respect-blue/20 text-respect-blue px-2 py-1 rounded">BOLO</span>
                                        <span className="text-xs bg-red-500/20 text-red-500 px-2 py-1 rounded">مسلح وخطير</span>
                                    </div>
                                </div>
                                <button className="self-center p-3 rounded-lg bg-white/5 hover:bg-white/10 text-white">
                                    <PenTool size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default MDT;
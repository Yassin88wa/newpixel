
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Modal } from '../components/Modal';
import { useNotification } from '../context/NotificationContext';
import { Search, Briefcase, CheckCircle, XCircle, Clock, FileText, User, Hash, ChevronLeft } from 'lucide-react';
import { JobApplication, WebUser } from '../types';
import { api } from '../services/api';

const JobApplications = () => {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentUser, setCurrentUser] = useState<WebUser | null>(null);
  
  // Modals
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);

  const { addNotification } = useNotification();

  useEffect(() => {
      // API FETCH instead of localStorage
      api.get('applications.php').then(data => {
          if (Array.isArray(data)) setApplications(data);
      });

      const user = JSON.parse(localStorage.getItem('newpixel_current_user') || 'null');
      setCurrentUser(user);
  }, []);

  const handleViewApp = (app: JobApplication) => {
    setSelectedApp(app);
    setIsAppModalOpen(true);
  };

  const filteredApps = applications.filter(app => {
      return app.applicantName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">التقديمات الوظيفية</h1>
      </div>

      <div className="space-y-6 animate-fade-in-up">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-[#121217] p-4 rounded-2xl border border-white/5">
            <div className="relative w-full md:w-96 group">
                <Search className="absolute right-4 top-3.5 text-gray-500 group-focus-within:text-respect-blue transition-colors" size={20} />
                <input 
                    type="text" 
                    placeholder="بحث بالاسم أو ID..." 
                    className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 pr-12 pl-4 text-white focus:outline-none focus:border-respect-blue transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
            {filteredApps.length === 0 ? (
                <div className="text-center py-20 text-gray-500 bg-[#121217] rounded-2xl border border-dashed border-white/10">
                    <Briefcase size={40} className="mx-auto mb-4 opacity-50" />
                    <p>لا توجد طلبات</p>
                </div>
            ) : (
                filteredApps.map((app) => (
                    <div 
                        key={app.id} 
                        onClick={() => handleViewApp(app)}
                        className="group relative bg-[#121217] border border-white/5 hover:border-respect-blue/30 rounded-xl p-4 flex flex-col md:flex-row items-center gap-6 cursor-pointer transition-all hover:bg-white/[0.02] overflow-hidden"
                    >
                        <div className="flex items-center gap-4 w-full md:w-auto flex-1">
                            <div>
                                <div className="flex items-center gap-3">
                                    <h3 className="text-white font-bold">{app.applicantName}</h3>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${app.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-white/10 text-gray-400'}`}>
                                        {app.status}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                                    <span className="flex items-center gap-1 text-respect-blue font-bold"><Briefcase size={12} /> {app.jobRole}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>
      </div>

      {/* ================= APP DETAILS MODAL ================= */}
      <Modal
        isOpen={isAppModalOpen}
        onClose={() => setIsAppModalOpen(false)}
        title="ملف التقديم"
        size="lg"
      >
        {selectedApp && (
            <div className="space-y-6">
                {/* Header Profile */}
                <div className="flex items-center gap-5 bg-[#121217] p-5 rounded-2xl border border-white/5">
                    <div className="flex-1">
                        <h2 className="text-2xl font-bold text-white mb-1">{selectedApp.applicantName}</h2>
                        <div className="flex items-center gap-3 text-sm text-gray-400">
                            <span>{selectedApp.age} سنة</span>
                        </div>
                    </div>
                </div>

                {/* Answers Section */}
                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-respect-blue uppercase tracking-wider flex items-center gap-2">
                        <FileText size={16} /> إجابات المقابلة
                    </h3>
                    {selectedApp.answers?.map((item, idx) => (
                        <div key={idx} className="bg-[#121217] p-4 rounded-xl border border-white/5">
                            <p className="text-gray-500 text-xs font-bold uppercase mb-2">{item.question}</p>
                            <p className="text-gray-200 text-sm leading-relaxed">{item.answer}</p>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </Modal>
    </div>
  );
};

export default JobApplications;

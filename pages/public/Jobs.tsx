
import React, { useState, useEffect } from 'react';
import { Modal } from '../../components/Modal';
import { useNotification } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, Users, CheckCircle2, Star, FileText, Send, User, Hash, 
  Briefcase, Search, X, DollarSign, 
  ShieldAlert, HeartPulse, Wrench, Car, Zap, Target, 
  ArrowUpRight, Building2, LayoutDashboard, Activity, Check, Clock, ChevronRight
} from 'lucide-react';
import { JobApplication, JobListing } from '../../types';
import { logToDiscord } from '../../services/discordLog';
import { api } from '../../services/api';

const IconMap: any = {
    Siren: ShieldAlert,
    Stethoscope: HeartPulse,
    Wrench: Wrench,
    Car: Car,
    DollarSign: DollarSign,
    Briefcase: Briefcase,
    Shield, Users, Zap, Star, Target
};

const Jobs = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedJobs, setAppliedJobs] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [content, setContent] = useState({
      title: 'JOIN THE FORCE',
      subtitle: 'ابحث عن دورك في المدينة. نحن نوفر فرص عمل احترافية في مختلف القطاعات.',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2670&auto=format&fit=crop'
  });

  const [formData, setFormData] = useState({
    realName: '',
    discordId: '',
    age: '',
    experience: '',
    motivation: ''
  });

  useEffect(() => {
      // In a real scenario, you'd fetch jobs from API. If not available, use local/static.
      // Assuming jobs are static for now or fetched from settings/products
      const storedJobs = JSON.parse(localStorage.getItem('newpixel_jobs') || '[]');
      setJobs(storedJobs);
      
      const user = JSON.parse(localStorage.getItem('newpixel_current_user') || 'null');
      if (user) {
          const savedApplied = localStorage.getItem(`newpixel_applied_jobs_${user.id}`);
          if (savedApplied) setAppliedJobs(JSON.parse(savedApplied));
      } else {
          setAppliedJobs([]);
      }

      // Fetch Content
      const savedContent = localStorage.getItem('newpixel_content');
      if (savedContent) {
          const parsed = JSON.parse(savedContent);
          if (parsed.jobs) setContent(prev => ({...prev, ...parsed.jobs}));
      }
  }, []);

  const filteredJobs = jobs.filter(j => {
      const matchesFilter = activeFilter === 'all' || j.type === activeFilter;
      const matchesSearch = j.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            j.dept.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
  });

  const handleApplyClick = (job: JobListing) => {
      const user = JSON.parse(localStorage.getItem('newpixel_current_user') || 'null');
      if (!user) {
          addNotification('info', 'يرجى تسجيل الدخول للتقديم على الوظائف');
          navigate('/login');
          return;
      }
      if (appliedJobs.includes(job.id)) {
          addNotification('warning', 'تم استلام طلبك لهذه الوظيفة مسبقاً.');
          return;
      }
      setSelectedJob(job);
      setFormData({
        realName: '',
        discordId: user.discordId || user.username || '', 
        age: '',
        experience: '',
        motivation: ''
      });
      setIsModalOpen(true);
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      
      const user = JSON.parse(localStorage.getItem('newpixel_current_user') || '{}');
      const newApp: JobApplication = {
          id: `APP-${Date.now()}`,
          applicantName: formData.realName || user.username,
          discordId: formData.discordId,
          jobRole: selectedJob?.title || 'Unknown',
          age: formData.age,
          submissionDate: new Date().toISOString().split('T')[0],
          quizScore: 0,
          status: 'pending',
          avatar: user.avatar,
          answers: [
              { question: 'الخبرة السابقة', answer: formData.experience },
              { question: 'لماذا نحن؟', answer: formData.motivation }
          ]
      };

      try {
          await api.post('applications.php', newApp);
          
          if (selectedJob) {
              const newAppliedList = [...appliedJobs, selectedJob.id];
              setAppliedJobs(newAppliedList);
              localStorage.setItem(`newpixel_applied_jobs_${user.id}`, JSON.stringify(newAppliedList));
          }
          
          logToDiscord("📄 طلب توظيف جديد", `المتقدم **${newApp.applicantName}** للوظيفة: **${newApp.jobRole}**`, "info");
          addNotification('success', 'تم إرسال طلبك بنجاح! سيتم مراجعته وحفظه في قاعدة البيانات.');
          setIsModalOpen(false);
      } catch (e) {
          addNotification('error', 'فشل إرسال الطلب. تأكد من الاتصال.');
      } finally {
          setIsSubmitting(false);
      }
  };

  const getTheme = (color: string) => {
      switch(color) {
          case 'blue': return { border: 'border-blue-500/20', hover: 'hover:border-blue-500', glow: 'shadow-blue-900/20', text: 'text-blue-400', bg: 'bg-blue-600', iconBg: 'bg-blue-500/10' };
          case 'red': return { border: 'border-red-500/20', hover: 'hover:border-red-500', glow: 'shadow-red-900/20', text: 'text-red-400', bg: 'bg-red-600', iconBg: 'bg-red-500/10' };
          default: return { border: 'border-white/10', hover: 'hover:border-white/50', glow: 'shadow-white/5', text: 'text-white', bg: 'bg-gray-600', iconBg: 'bg-white/10' };
      }
  };

  return (
    <div className="min-h-screen bg-[#030303] text-right font-sans relative overflow-x-hidden selection:bg-respect-blue/30 selection:text-white">
       <div className="fixed inset-0 pointer-events-none z-0">
           <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] brightness-100 contrast-150"></div>
           <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-respect-blue/5 rounded-full blur-[150px]"></div>
           <div className="absolute bottom-[-20%] left-[-10%] w-[800px] h-[800px] bg-respect-purple/5 rounded-full blur-[150px]"></div>
       </div>

       {/* Cinematic Header */}
       <div className="relative h-[60vh] flex items-center justify-center overflow-hidden">
           <div className="absolute inset-0 z-0">
               <div className="absolute inset-0 bg-gradient-to-b from-[#030303]/90 via-[#030303]/70 to-[#030303] z-10"></div>
               <img src={content.image} className="w-full h-full object-cover scale-105 animate-pulse-slow" alt="City" />
           </div>
           
           <div className="container relative z-20 px-4 text-center">
               <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-white/5 border border-white/10 text-white text-xs font-bold uppercase tracking-[0.3em] mb-8 backdrop-blur-md shadow-2xl animate-fade-in-up">
                   <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                   RECRUITMENT OPEN
               </div>
               <h1 className="text-6xl md:text-8xl font-black text-white leading-[0.9] tracking-tighter mb-6 drop-shadow-[0_0_30px_rgba(0,0,0,0.5)] animate-fade-in-up delay-100 uppercase">
                   {content.title}
               </h1>
               <p className="text-gray-300 text-xl font-medium max-w-2xl mx-auto animate-fade-in-up delay-200 leading-relaxed">
                   {content.subtitle}
               </p>
           </div>
       </div>

       {/* Filter Bar */}
       <div className="sticky top-24 z-30 container mx-auto px-4 -mt-20 mb-16">
           <div className="bg-[#09090b]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-3 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4 animate-slide-in">
               <div className="flex bg-white/5 rounded-xl p-1 w-full md:w-auto border border-white/5">
                   {[{ id: 'all', label: 'الكل', icon: LayoutDashboard }, { id: 'gov', label: 'حكومي', icon: Building2 }, { id: 'civ', label: 'خاص', icon: Briefcase }].map((tab) => {
                       const Icon = tab.icon;
                       const isActive = activeFilter === tab.id;
                       return (
                           <button key={tab.id} onClick={() => setActiveFilter(tab.id)} className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-sm transition-all ${isActive ? 'bg-white text-black shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                               <Icon size={16} /> {tab.label}
                           </button>
                       )
                   })}
               </div>
               <div className="relative w-full md:w-80 group">
                   <Search className="absolute right-4 top-3.5 text-gray-500 group-focus-within:text-respect-blue transition-colors" size={18} />
                   <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="بحث..." className="w-full bg-[#050608] border border-white/10 rounded-xl py-3 pr-12 pl-4 text-white placeholder-gray-600 focus:outline-none focus:border-respect-blue/50 transition-all font-medium" />
               </div>
           </div>
       </div>

       <div className="container mx-auto px-4 pb-24">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
               {filteredJobs.map((job, idx) => {
                   const isApplied = appliedJobs.includes(job.id);
                   const Icon = IconMap[job.icon] || Briefcase;
                   const theme = getTheme(job.color);
                   return (
                       <div key={job.id} className={`group relative h-[520px] rounded-[2.5rem] bg-[#0d0f12] border ${theme.border} overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl ${theme.hover} shadow-lg`} style={{ animationDelay: `${idx * 100}ms` }}>
                           
                           {/* Background Image */}
                           <div className="absolute inset-0 h-3/5 overflow-hidden rounded-t-[2.5rem]">
                               <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0d0f12] z-10"></div>
                               <img src={job.image} alt={job.title} className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-70 group-hover:opacity-100" />
                           </div>

                           {/* Status Badge */}
                           <div className="absolute top-6 left-6 z-20">
                               {job.slots === 'مغلق' ? (
                                   <span className="bg-red-500/90 text-white text-[10px] font-bold px-3 py-1.5 rounded-full backdrop-blur-md shadow-lg border border-white/10 flex items-center gap-1.5">
                                       <span className="w-1.5 h-1.5 bg-white rounded-full"></span> مغلق
                                   </span>
                               ) : (
                                   <span className="bg-green-500/90 text-white text-[10px] font-bold px-3 py-1.5 rounded-full backdrop-blur-md shadow-lg border border-white/10 flex items-center gap-1.5 animate-pulse">
                                       <span className="w-1.5 h-1.5 bg-white rounded-full"></span> متاح
                                   </span>
                               )}
                           </div>

                           {/* Icon Box */}
                           <div className="absolute top-6 right-6 z-20">
                               <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl backdrop-blur-xl border border-white/20 ${theme.iconBg} ${theme.text}`}>
                                   <Icon size={28} />
                               </div>
                           </div>

                           {/* Content Area */}
                           <div className="absolute bottom-0 w-full p-8 z-20 flex flex-col justify-end h-3/5 bg-gradient-to-t from-[#0d0f12] via-[#0d0f12] to-transparent">
                               <div className="mb-auto mt-8 transform transition-all duration-500 group-hover:-translate-y-2">
                                   <span className={`text-xs font-black uppercase tracking-[0.2em] mb-2 block ${theme.text}`}>{job.dept}</span>
                                   <h3 className="text-3xl font-black text-white leading-none mb-4">{job.title}</h3>
                                   <p className="text-gray-400 text-sm leading-relaxed line-clamp-2 mb-6 border-l-2 border-white/10 pl-4">{job.description}</p>
                                   
                                   <div className="flex gap-4 mb-6">
                                       <div className="flex flex-col">
                                           <span className="text-[10px] text-gray-500 uppercase font-bold">الراتب</span>
                                           <span className="text-white font-mono font-bold text-lg">{job.salary}</span>
                                       </div>
                                       <div className="w-px h-8 bg-white/10"></div>
                                       <div className="flex flex-col">
                                           <span className="text-[10px] text-gray-500 uppercase font-bold">الأماكن</span>
                                           <span className="text-white font-bold text-lg">{job.slots}</span>
                                       </div>
                                   </div>
                               </div>

                               {/* Action Button */}
                               <button 
                                   onClick={() => handleApplyClick(job)} 
                                   disabled={isApplied || job.slots === 'مغلق'} 
                                   className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 transition-all shadow-lg transform translate-y-2 group-hover:translate-y-0 opacity-90 group-hover:opacity-100 ${isApplied ? 'bg-green-600 text-white' : job.slots === 'مغلق' ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-white text-black hover:bg-gray-200'}`}
                               >
                                   {isApplied ? (
                                       <>تم التقديم <CheckCircle2 size={18} /></>
                                   ) : job.slots === 'مغلق' ? (
                                       <>التقديم مغلق <X size={18} /></>
                                   ) : (
                                       <>تقديم طلب الآن <ArrowUpRight size={18} /></>
                                   )}
                               </button>
                           </div>
                       </div>
                   )
               })}
           </div>
       </div>

       {/* Application Modal */}
       <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="" size="xl">
           {selectedJob && (
               <div className="flex flex-col lg:flex-row h-auto lg:h-[650px] -m-6 bg-[#050505] overflow-hidden">
                   <div className="w-full lg:w-[40%] relative bg-[#09090b] border-l border-white/5 flex flex-col">
                       <div className="absolute inset-0 z-0">
                           <img src={selectedJob.image} className="w-full h-full object-cover opacity-20 filter grayscale" alt="bg" />
                           <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/80 to-transparent"></div>
                       </div>
                       <div className="relative z-10 p-8 flex flex-col h-full justify-between">
                           <div>
                               <div className={`w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 shadow-2xl backdrop-blur-md`}>
                                   {(() => { const Icon = IconMap[selectedJob.icon] || Briefcase; return <Icon size={32} className="text-white" />; })()}
                               </div>
                               <h2 className="text-4xl font-black text-white leading-none mb-2 uppercase">{selectedJob.title}</h2>
                               <span className={`font-bold text-sm tracking-widest uppercase ${getTheme(selectedJob.color).text}`}>{selectedJob.dept}</span>
                           </div>
                           <div className="space-y-6">
                               <div className="bg-white/5 rounded-2xl p-5 border border-white/5 backdrop-blur-sm">
                                   <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2"><FileText size={12} /> المهام المطلوبة</h4>
                                   <p className="text-gray-300 text-sm leading-relaxed font-medium">{selectedJob.description}</p>
                               </div>
                               <div className="grid grid-cols-2 gap-4">
                                   <div className="bg-black/40 rounded-xl p-4 border border-white/5"><span className="block text-[10px] text-gray-500 font-bold uppercase mb-1">الراتب الأساسي</span><span className="text-xl font-mono font-bold text-white">{selectedJob.salary}</span></div>
                                   <div className="bg-black/40 rounded-xl p-4 border border-white/5"><span className="block text-[10px] text-gray-500 font-bold uppercase mb-1">المتطلبات</span><span className="text-white font-bold text-sm flex items-center gap-1"><Check size={14} className="text-green-500" /> +16 سنة</span></div>
                               </div>
                           </div>
                       </div>
                   </div>
                   <div className="flex-1 bg-[#050505] p-8 lg:p-12 overflow-y-auto custom-scrollbar relative">
                       <div className="flex justify-between items-center mb-8 sticky top-0 bg-[#050505] z-10 py-2">
                           <h3 className="text-2xl font-bold text-white flex items-center gap-3"><span className={`w-1 h-8 rounded-full ${getTheme(selectedJob.color).bg}`}></span>نموذج التقديم</h3>
                           <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all border border-white/5"><X size={20} /></button>
                       </div>
                       <form onSubmit={handleSubmitApplication} className="space-y-6">
                           <div className="grid grid-cols-2 gap-6">
                               <div className="space-y-2 group">
                                   <label className="text-xs font-bold text-gray-500 uppercase group-focus-within:text-white transition-colors">الاسم الكامل (IC)</label>
                                   <div className="relative"><input type="text" required value={formData.realName} onChange={e => setFormData({...formData, realName: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-4 px-4 text-white focus:outline-none focus:border-respect-blue focus:bg-white/5 transition-all placeholder-gray-700 font-medium" placeholder="الاسم الثلاثي" /><User size={16} className="absolute left-4 top-4.5 text-gray-600" /></div>
                               </div>
                               <div className="space-y-2 group">
                                   <label className="text-xs font-bold text-gray-500 uppercase group-focus-within:text-white transition-colors">العمر (IC)</label>
                                   <div className="relative"><input type="number" required value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-4 px-4 text-white focus:outline-none focus:border-respect-blue focus:bg-white/5 transition-all placeholder-gray-700 font-medium" placeholder="سنة" /><Activity size={16} className="absolute left-4 top-4.5 text-gray-600" /></div>
                               </div>
                           </div>
                           <div className="space-y-2 group">
                               <label className="text-xs font-bold text-gray-500 uppercase group-focus-within:text-white transition-colors">Discord ID</label>
                               <div className="relative"><input type="text" required value={formData.discordId} onChange={e => setFormData({...formData, discordId: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-4 px-4 text-white focus:outline-none focus:border-respect-blue focus:bg-white/5 transition-all font-mono placeholder-gray-700 font-medium" placeholder="Username" /><Hash size={16} className="absolute left-4 top-4.5 text-gray-600" /></div>
                           </div>
                           <div className="space-y-2 group">
                               <label className="text-xs font-bold text-gray-500 uppercase group-focus-within:text-white transition-colors">الخبرات السابقة</label>
                               <textarea required value={formData.experience} onChange={e => setFormData({...formData, experience: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-respect-blue focus:bg-white/5 transition-all h-28 resize-none leading-relaxed placeholder-gray-700 font-medium" placeholder="هل عملت في وظائف مشابهة؟" />
                           </div>
                           <div className="space-y-2 group">
                               <label className="text-xs font-bold text-gray-500 uppercase group-focus-within:text-white transition-colors">لماذا تريد الانضمام؟</label>
                               <textarea required value={formData.motivation} onChange={e => setFormData({...formData, motivation: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-respect-blue focus:bg-white/5 transition-all h-28 resize-none leading-relaxed placeholder-gray-700 font-medium" placeholder="أخبرنا لماذا أنت الشخص المناسب..." />
                           </div>
                           <div className="pt-4">
                               <button type="submit" disabled={isSubmitting} className="relative w-full overflow-hidden bg-white text-black py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-gray-200 transition-all flex items-center justify-center gap-3 disabled:opacity-70 group shadow-[0_0_40px_rgba(255,255,255,0.1)] hover:-translate-y-1">
                                   {isSubmitting ? 'جاري الإرسال...' : (<>إرسال الطلب الآن <Send size={18} className="transition-transform group-hover:translate-x-[-5px] group-hover:-translate-y-[5px]" /></>)}
                               </button>
                           </div>
                       </form>
                   </div>
               </div>
           )}
       </Modal>
    </div>
  );
};

export default Jobs;

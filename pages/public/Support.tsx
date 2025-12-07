
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { useNotification } from '../../context/NotificationContext';
import { Link, useNavigate } from 'react-router-dom';
import { 
  HelpCircle, MessageSquare, LifeBuoy, FileQuestion, 
  ChevronDown, Send, ShieldCheck, MessageCircle, Search, ChevronUp, ExternalLink
} from 'lucide-react';
import { FAQ } from '../../types';
import { api } from '../../services/api';

const DiscordIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419z"/>
  </svg>
);

const Support = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const user = JSON.parse(localStorage.getItem('newpixel_current_user') || 'null');
  
  const [content, setContent] = useState({
      title: 'كيف يمكننا مساعدتك؟',
      subtitle: 'فريق الدعم الفني جاهز للإجابة على استفساراتكم وحل مشاكلكم على مدار الساعة.'
  });
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [faqSearch, setFaqSearch] = useState('');

  useEffect(() => {
      // Fetch Content
      const savedContent = localStorage.getItem('newpixel_content');
      if (savedContent) {
          const parsed = JSON.parse(savedContent);
          if (parsed.support) setContent(prev => ({...prev, ...parsed.support}));
      }

      // Fetch FAQs from API
      api.get('faqs.php').then(data => {
          if (Array.isArray(data)) setFaqs(data);
      });
  }, []);

  const handleOpenTicket = () => {
      if (!user) {
          addNotification('info', 'يرجى تسجيل الدخول لفتح تذكرة');
          navigate('/login');
          return;
      }
      navigate('/profile'); 
  };

  const toggleFaq = (id: string) => {
      setOpenFaq(openFaq === id ? null : id);
  };

  const filteredFaqs = faqs.filter(f => 
      f.question.toLowerCase().includes(faqSearch.toLowerCase()) || 
      f.answer.toLowerCase().includes(faqSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen pt-32 pb-20 bg-[#050608] relative overflow-hidden font-sans">
       <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
       <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-respect-blue/10 rounded-full blur-[150px] pointer-events-none animate-pulse-slow"></div>
       <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-respect-cyan/10 rounded-full blur-[150px] pointer-events-none animate-float"></div>

       <div className="container mx-auto px-4 relative z-10 animate-fade-in-up">
           
           {/* Header */}
           <div className="text-center mb-16 max-w-4xl mx-auto">
               <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-respect-blue text-sm font-bold uppercase tracking-widest mb-6 backdrop-blur-md">
                  <LifeBuoy size={16} /> مركز المساعدة
               </span>
               <h1 className="text-5xl md:text-7xl font-black text-white mb-6">
                   {content.title}
               </h1>
               <p className="text-gray-400 text-lg leading-relaxed mb-10">
                   {content.subtitle}
               </p>

               {/* Hero Search */}
               <div className="relative max-w-2xl mx-auto group">
                   <div className="absolute -inset-1 bg-gradient-to-r from-respect-blue to-respect-cyan rounded-2xl opacity-30 group-hover:opacity-50 blur-lg transition duration-500"></div>
                   <div className="relative flex items-center bg-[#121217] rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
                       <Search className="mr-5 text-gray-500 group-focus-within:text-white transition-colors" size={24} />
                       <input 
                            type="text" 
                            placeholder="ابحث عن مشكلة، سؤال، أو مقال..." 
                            className="w-full bg-transparent py-5 px-4 text-white text-lg placeholder-gray-500 focus:outline-none"
                            value={faqSearch}
                            onChange={(e) => {
                                setFaqSearch(e.target.value);
                                if (e.target.value) document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' });
                            }}
                        />
                   </div>
               </div>
           </div>

           {/* Cards Grid */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-24">
               {/* Card 1: Open Ticket */}
               <div className="group relative bg-[#0d0f12] rounded-[2rem] p-8 border border-white/5 hover:border-respect-blue/50 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_-10px_rgba(59,130,246,0.1)]">
                   <div className="w-16 h-16 rounded-2xl bg-respect-blue/10 flex items-center justify-center text-respect-blue mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-respect-blue/10">
                       <MessageSquare size={32} />
                   </div>
                   <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-respect-blue transition-colors">فتح تذكرة</h3>
                   <p className="text-gray-400 text-sm mb-8 leading-relaxed">
                       واجهت مشكلة في الموقع، المتجر، أو داخل اللعبة؟ افتح تذكرة وسيتم الرد عليك في أقرب وقت.
                   </p>
                   <button 
                        onClick={handleOpenTicket}
                        className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-all flex items-center justify-center gap-2 group/btn"
                   >
                       {user ? 'تذكرة جديدة' : 'تسجيل الدخول'}
                       <ExternalLink size={16} className="rtl:rotate-180 transition-transform group-hover/btn:translate-x-[-2px] group-hover/btn:-translate-y-[2px]" />
                   </button>
               </div>

               {/* Card 2: Discord */}
               <div className="group relative bg-[#0d0f12] rounded-[2rem] p-8 border border-white/5 hover:border-[#5865F2]/50 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_-10px_rgba(88,101,242,0.15)]">
                   <div className="w-16 h-16 rounded-2xl bg-[#5865F2]/10 flex items-center justify-center text-[#5865F2] mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-[#5865F2]/10">
                       <DiscordIcon className="w-8 h-8" />
                   </div>
                   <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-[#5865F2] transition-colors">مجتمع الديسكورد</h3>
                   <p className="text-gray-400 text-sm mb-8 leading-relaxed">
                       انضم لمجتمعنا للتحدث مع الإدارة مباشرة، تقديم الاقتراحات، ومتابعة التنبيهات.
                   </p>
                   <a 
                        href="https://discord.gg/ncly" 
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-4 bg-[#5865F2] text-white font-bold rounded-xl hover:bg-[#4752c4] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#5865F2]/20"
                   >
                       Join Discord
                   </a>
               </div>

               {/* Card 3: FAQs */}
               <div className="group relative bg-[#0d0f12] rounded-[2rem] p-8 border border-white/5 hover:border-respect-purple/50 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_-10px_rgba(139,92,246,0.15)]">
                   <div className="w-16 h-16 rounded-2xl bg-respect-purple/10 flex items-center justify-center text-respect-purple mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-respect-purple/10">
                       <FileQuestion size={32} />
                   </div>
                   <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-respect-purple transition-colors">الأسئلة الشائعة</h3>
                   <p className="text-gray-400 text-sm mb-8 leading-relaxed">
                       قبل فتح تذكرة، تحقق من قائمة الأسئلة الشائعة، قد تجد حلاً لمشكلتك بشكل أسرع.
                   </p>
                   <button 
                        onClick={() => document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' })}
                        className="w-full py-4 bg-white/5 text-white font-bold rounded-xl hover:bg-white/10 transition-all border border-white/10"
                   >
                       عرض الأسئلة
                   </button>
               </div>
           </div>

           {/* FAQ Section */}
           <div id="faq-section" className="max-w-3xl mx-auto">
               <h2 className="text-3xl font-bold text-white mb-10 text-center flex items-center justify-center gap-3">
                   <HelpCircle className="text-respect-cyan" /> الأسئلة الأكثر تكراراً
               </h2>
               
               <div className="space-y-4">
                   {filteredFaqs.length === 0 ? (
                       <p className="text-center text-gray-500">لا توجد نتائج مطابقة لبحثك.</p>
                   ) : (
                       filteredFaqs.map((faq, idx) => (
                           <div 
                                key={faq.id} 
                                className={`bg-[#121217] border border-white/5 rounded-2xl overflow-hidden transition-all duration-300 ${openFaq === faq.id ? 'border-respect-blue/30 shadow-lg' : 'hover:border-white/10'}`}
                            >
                               <button 
                                    onClick={() => toggleFaq(faq.id)}
                                    className="w-full p-6 text-right flex justify-between items-center outline-none"
                               >
                                   <div className="flex items-center gap-3">
                                       <h4 className={`text-lg font-bold transition-colors ${openFaq === faq.id ? 'text-respect-blue' : 'text-white'}`}>
                                           {faq.question}
                                       </h4>
                                       {faq.category && (
                                           <span className="text-[10px] bg-white/5 text-gray-500 uppercase tracking-wider px-2 py-0.5 rounded border border-white/5">
                                               {faq.category}
                                           </span>
                                       )}
                                   </div>
                                   <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${openFaq === faq.id ? 'bg-respect-blue text-white rotate-180' : 'bg-white/5 text-gray-400'}`}>
                                       <ChevronDown size={18} />
                                   </div>
                               </button>
                               
                               <div className={`px-6 text-gray-400 leading-relaxed overflow-hidden transition-all duration-300 ease-in-out ${openFaq === faq.id ? 'max-h-40 pb-6 opacity-100' : 'max-h-0 opacity-0'}`}>
                                   <div className="pt-2 border-t border-white/5">
                                       {faq.answer}
                                   </div>
                               </div>
                           </div>
                       ))
                   )}
               </div>
           </div>

           <div className="mt-24 text-center">
                <div className="inline-flex items-center gap-3 text-green-400 bg-green-500/5 border border-green-500/20 px-8 py-4 rounded-2xl text-sm font-bold backdrop-blur-sm animate-fade-in-up delay-200">
                    <ShieldCheck size={20} />
                    نحن هنا لخدمتكم وتوفير أفضل تجربة لعب آمنة وممتعة
                </div>
           </div>

       </div>
    </div>
  );
};

export default Support;

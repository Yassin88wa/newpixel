
import React, { useState, useEffect } from 'react';
import { 
  Shield, Book, Gavel, Skull, MapPin, AlertTriangle, 
  Search, ChevronRight, Scale, AlertOctagon, CheckCircle2, Siren, 
  FileText, Zap, Info, Hash, Car, DollarSign, Stethoscope
} from 'lucide-react';
import { Rule } from '../../types';
import { api } from '../../services/api';

const Rules = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [rulesData, setRulesData] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      const fetchRules = async () => {
          try {
              const data = await api.get('rules.php');
              if (Array.isArray(data)) {
                  setRulesData(data);
              }
          } catch (e) {
              console.error(e);
          } finally {
              setLoading(false);
          }
      };
      fetchRules();
  }, []);

  const categories = [
    { id: 'All', label: 'الكل', icon: Book, color: 'text-white', bg: 'bg-white/10' },
    { id: 'General', label: 'القوانين العامة', icon: Shield, color: 'text-respect-cyan', bg: 'bg-respect-cyan/10' },
    { id: 'Roleplay', label: 'مفاهيم الرول بلاي', icon: Scale, color: 'text-respect-purple', bg: 'bg-respect-purple/10' },
    { id: 'Criminal', label: 'الإجرام والسرقات', icon: Skull, color: 'text-red-500', bg: 'bg-red-500/10' },
    { id: 'SafeZones', label: 'المناطق الآمنة', icon: MapPin, color: 'text-green-400', bg: 'bg-green-400/10' },
    { id: 'LSPD', label: 'قوانين الشرطة', icon: Siren, color: 'text-respect-blue', bg: 'bg-respect-blue/10' },
    { id: 'EMS', label: 'قوانين الصحة', icon: Stethoscope, color: 'text-pink-500', bg: 'bg-pink-500/10' },
  ];

  const filteredRules = rulesData.filter(rule => {
    const matchesCategory = activeCategory === 'All' || rule.category === activeCategory;
    const matchesSearch = rule.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          rule.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (rule.badge && rule.badge.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const getSeverityConfig = (severity: string) => {
    switch(severity) {
      case 'High': return { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', label: 'مخالفة جسيمة' };
      case 'Medium': return { color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', label: 'مخالفة متوسطة' };
      case 'Low': return { color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', label: 'مخالفة بسيطة' };
      default: return { color: 'text-gray-400', bg: 'bg-white/5', border: 'border-white/10', label: 'عام' };
    }
  };

  const getCategoryStyle = (catId: string) => {
      const cat = categories.find(c => c.id === catId);
      if (!cat) return { border: 'border-l-white', text: 'text-white' };
      
      if (catId === 'General') return { border: 'border-l-respect-cyan', text: 'text-respect-cyan' };
      if (catId === 'Roleplay') return { border: 'border-l-respect-purple', text: 'text-respect-purple' };
      if (catId === 'Criminal') return { border: 'border-l-red-500', text: 'text-red-500' };
      if (catId === 'LSPD') return { border: 'border-l-respect-blue', text: 'text-respect-blue' };
      if (catId === 'EMS') return { border: 'border-l-pink-500', text: 'text-pink-500' };
      if (catId === 'SafeZones') return { border: 'border-l-green-500', text: 'text-green-500' };
      return { border: 'border-l-white', text: 'text-white' };
  };

  return (
    <div className="min-h-screen pb-20 bg-[#050608]">
      
      {/* ================= HERO SECTION ================= */}
      <div className="relative pt-32 pb-16 overflow-hidden">
         <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
         <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-respect-blue/10 rounded-full blur-[120px] pointer-events-none animate-pulse-slow"></div>
         <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-respect-purple/10 rounded-full blur-[120px] pointer-events-none animate-pulse-slow delay-1000"></div>

         <div className="container mx-auto px-4 relative z-10 text-center animate-fade-in-up">
              <div className="inline-flex items-center gap-3 px-5 py-2 rounded-2xl bg-[#121217] border border-white/10 text-white text-sm font-bold uppercase tracking-widest mb-8 shadow-2xl">
                  <Scale size={18} className="text-respect-cyan" />
                  <span className="w-px h-4 bg-white/20"></span>
                  دستور المدينة
              </div>
              
              <h1 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tight leading-tight">
                  قوانين <span className="text-gradient-animate">نيو بكسل</span>
              </h1>
              
              <p className="text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed mb-12">
                  المرجع الشامل لضمان حقوقك وحقوق الآخرين. قراءة هذه القوانين وفهمها هو الخطوة الأولى لتجربة لعب ممتعة وعادلة.
              </p>

              {/* Search Bar */}
              <div className="max-w-2xl mx-auto relative group z-20">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-respect-blue via-respect-purple to-respect-cyan rounded-2xl opacity-30 group-hover:opacity-60 blur transition duration-500"></div>
                  <div className="relative flex items-center bg-[#0d0f12] rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
                      <div className="pl-5 pr-4 text-gray-500 group-focus-within:text-white transition-colors">
                          <Search size={24} />
                      </div>
                      <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="ابحث عن قانون (RDM, VDM, سرقة...)" 
                        className="w-full bg-transparent py-5 px-2 text-white focus:outline-none placeholder-gray-600 font-bold text-lg"
                      />
                  </div>
              </div>
         </div>
      </div>

      <div className="container mx-auto px-4 relative z-20">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
              
              {/* ================= STICKY SIDEBAR ================= */}
              <div className="w-full lg:w-80 lg:sticky lg:top-28 z-30 flex-shrink-0 space-y-6 animate-slide-in">
                  <div className="bg-[#121217]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-2 shadow-2xl">
                      <div className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 custom-scrollbar">
                          {categories.map((cat) => (
                              <button
                                key={cat.id}
                                onClick={() => setActiveCategory(cat.id)}
                                className={`
                                    flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold transition-all whitespace-nowrap group relative overflow-hidden
                                    ${activeCategory === cat.id 
                                        ? 'bg-white text-black shadow-lg' 
                                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                    }
                                `}
                              >
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${activeCategory === cat.id ? 'bg-black/10 text-black' : `${cat.bg} ${cat.color}`}`}>
                                      <cat.icon size={16} />
                                  </div>
                                  <span className="flex-1 text-right text-sm">{cat.label}</span>
                                  {activeCategory === cat.id && <ChevronRight size={16} />}
                              </button>
                          ))}
                      </div>
                  </div>

                  {/* Info Widget */}
                  <div className="hidden lg:block bg-gradient-to-br from-respect-blue/10 to-respect-purple/10 border border-white/10 rounded-3xl p-6 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-bl-full"></div>
                      <AlertOctagon className="text-white mb-4" size={32} />
                      <h4 className="text-white font-bold text-lg mb-2">تنويه هام</h4>
                      <p className="text-gray-400 text-sm leading-relaxed mb-4">
                          الجهل بالقانون لا يعفيك من العقوبة. يتم تحديث القوانين بشكل دوري، يرجى المراجعة باستمرار.
                      </p>
                      <div className="flex items-center gap-2 text-xs font-mono text-gray-500">
                          <Info size={12} />
                          <span>Last Update: V4.0</span>
                      </div>
                  </div>
              </div>

              {/* ================= RULES GRID ================= */}
              <div className="flex-1 w-full">
                  <div className="grid grid-cols-1 gap-4">
                      {loading ? (
                          <div className="text-center py-20 text-gray-500">جاري تحميل القوانين...</div>
                      ) : filteredRules.length === 0 ? (
                          <div className="text-center py-20 bg-[#121217] rounded-[2.5rem] border border-white/5 flex flex-col items-center border-dashed">
                              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/5">
                                  <Search size={32} className="text-gray-600" />
                              </div>
                              <h3 className="text-2xl font-bold text-white mb-2">لم يتم العثور على نتائج</h3>
                              <p className="text-gray-500">جرب البحث بكلمات أخرى أو تصفح الأقسام.</p>
                          </div>
                      ) : (
                          filteredRules.map((rule, idx) => {
                              const catStyle = getCategoryStyle(rule.category);
                              const severity = getSeverityConfig(rule.severity);
                              
                              return (
                                <div 
                                    key={rule.id}
                                    className={`
                                        group relative bg-[#121217] border border-white/5 rounded-[2rem] p-6 md:p-8 
                                        transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:border-white/10
                                        animate-fade-in-up overflow-hidden
                                        ${catStyle.border} border-l-[6px]
                                    `}
                                    style={{ animationDelay: `${(idx % 5) * 100}ms` }}
                                >
                                    {/* Background Number Watermark */}
                                    <span className="absolute -right-4 -top-4 text-9xl font-black text-white/[0.02] select-none font-mono pointer-events-none">
                                        {rule.id.toString().padStart(2, '0')}
                                    </span>

                                    <div className="relative z-10">
                                        {/* Header */}
                                        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                                            <div className="flex items-center gap-3">
                                                <span className={`text-sm font-mono font-bold opacity-50 ${catStyle.text}`}>#{rule.id.toString().padStart(3, '0')}</span>
                                                <h3 className="text-2xl font-black text-white">{rule.title}</h3>
                                                {rule.badge && (
                                                    <span className="hidden md:inline-block px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-gray-300 uppercase tracking-wider">
                                                        {rule.badge}
                                                    </span>
                                                )}
                                            </div>
                                            
                                            <span className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border flex items-center gap-1.5 ${severity.bg} ${severity.color} ${severity.border}`}>
                                                <Zap size={12} fill="currentColor" /> {severity.label}
                                            </span>
                                        </div>

                                        {/* Description */}
                                        <div className="pl-4 border-r-2 border-white/5 mb-6">
                                            <p className="text-gray-300 text-lg leading-relaxed font-medium whitespace-pre-line">
                                                {rule.desc}
                                            </p>
                                        </div>

                                        {/* Footer (Punishment) */}
                                        <div className="bg-[#09090b] rounded-xl p-4 flex items-center gap-4 border border-white/5 group-hover:border-red-500/20 transition-colors">
                                            <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500 shrink-0">
                                                <Gavel size={20} />
                                            </div>
                                            <div>
                                                <span className="block text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">العقوبة المتوقعة</span>
                                                <span className="text-sm font-bold text-white">{rule.punishment}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                              );
                          })
                      )}
                  </div>
              </div>
          </div>
      </div>
    </div>
  );
};

export default Rules;

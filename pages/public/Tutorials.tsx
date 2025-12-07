
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { Modal } from '../../components/Modal';
import { Play, Search, Video, Briefcase, Skull, Settings, LayoutGrid, Clock, Calendar } from 'lucide-react';
import { Tutorial } from '../../types';
import { api } from '../../services/api';

const Tutorials = () => {
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVideo, setSelectedVideo] = useState<Tutorial | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      api.get('tutorials.php').then(data => {
          if (Array.isArray(data)) setTutorials(data);
          setLoading(false);
      });
  }, []);

  const categories = [
      { id: 'All', label: 'الكل', icon: LayoutGrid },
      { id: 'General', label: 'عام', icon: Video },
      { id: 'Jobs', label: 'وظائف', icon: Briefcase },
      { id: 'Crim', label: 'إجرام', icon: Skull },
      { id: 'Systems', label: 'أنظمة', icon: Settings },
  ];

  const filteredTutorials = tutorials.filter(t => {
      const matchesCategory = activeCategory === 'All' || t.category === activeCategory;
      const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
  });

  const handleOpenVideo = (tutorial: Tutorial) => {
      setSelectedVideo(tutorial);
      setIsModalOpen(true);
  };

  // Extract YouTube ID for Embed
  const getEmbedUrl = (url: string) => {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
      const match = url.match(regExp);
      const id = (match && match[2].length === 11) ? match[2] : null;
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : url;
  };

  return (
    <div className="min-h-screen pb-20 bg-[#050608]">
      {/* Hero Section */}
      <div className="relative pt-32 pb-20 overflow-hidden">
          <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
          <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-respect-blue/10 rounded-full blur-[150px] pointer-events-none"></div>
          
          <div className="container mx-auto px-4 relative z-10 text-center animate-fade-in-up">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-respect-cyan text-sm font-bold uppercase tracking-widest mb-6 backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                  <Video size={16} className="text-respect-cyan" /> مركز التعليم
              </span>
              
              <h1 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tight leading-tight drop-shadow-2xl">
                  شروحات <span className="text-gradient-animate">السيرفر</span>
              </h1>
              
              <p className="text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed mb-10">
                  تعلم كل ما تحتاجه للبدء في نيو بكسل. من الوظائف الأساسية إلى أنظمة السرقات المتقدمة.
              </p>

              {/* Search */}
              <div className="max-w-xl mx-auto relative group z-20 mb-10">
                  <div className="absolute -inset-1 bg-gradient-to-r from-respect-blue to-respect-purple rounded-2xl opacity-30 group-hover:opacity-60 blur-md transition duration-500"></div>
                  <div className="relative flex items-center bg-[#121217] rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
                      <Search className="ml-5 text-gray-500" size={20} />
                      <input 
                        type="text" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="ابحث عن شرح (دجاج، شرطة، تصنيع...)" 
                        className="w-full bg-transparent py-4 px-4 text-white focus:outline-none placeholder-gray-600 font-medium"
                      />
                  </div>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap justify-center gap-3">
                  {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-all duration-300 border
                            ${activeCategory === cat.id 
                                ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.3)] transform scale-105' 
                                : 'bg-[#121217] text-gray-400 border-white/10 hover:border-white/30 hover:text-white'
                            }
                        `}
                      >
                          <cat.icon size={16} /> {cat.label}
                      </button>
                  ))}
              </div>
          </div>
      </div>

      {/* Videos Grid */}
      <div className="container mx-auto px-4 relative z-20">
          {loading ? (
              <div className="text-center py-20 text-gray-500">جاري تحميل الشروحات...</div>
          ) : filteredTutorials.length === 0 ? (
              <div className="text-center py-20 text-gray-500 bg-white/5 rounded-3xl border border-dashed border-white/10">
                  <Video size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="text-xl font-bold">لا توجد شروحات مطابقة لبحثك</p>
              </div>
          ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredTutorials.map((tutorial, idx) => (
                      <div 
                        key={tutorial.id}
                        onClick={() => handleOpenVideo(tutorial)}
                        className="group bg-[#0d0f12] rounded-[2rem] border border-white/5 overflow-hidden hover:border-respect-purple/30 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl cursor-pointer animate-fade-in-up"
                        style={{ animationDelay: `${idx * 100}ms` }}
                      >
                          {/* Thumbnail */}
                          <div className="relative h-64 overflow-hidden">
                              <img 
                                src={tutorial.thumbnail || "https://img.youtube.com/vi/placeholder/maxresdefault.jpg"} 
                                alt={tutorial.title}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                              />
                              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                  <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform shadow-2xl group-hover:bg-respect-purple/80 group-hover:border-respect-purple">
                                      <Play size={32} className="text-white fill-white ml-1" />
                                  </div>
                              </div>
                              <div className="absolute top-4 right-4">
                                  <span className="bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-lg border border-white/10 uppercase tracking-wider">
                                      {tutorial.category}
                                  </span>
                              </div>
                              {tutorial.duration && (
                                  <div className="absolute bottom-4 left-4 bg-black/80 backdrop-blur-sm text-white text-xs font-bold px-2 py-1 rounded flex items-center gap-1">
                                      <Clock size={12} /> {tutorial.duration}
                                  </div>
                              )}
                          </div>

                          {/* Content */}
                          <div className="p-8">
                              <h3 className="text-xl font-black text-white mb-3 line-clamp-1 group-hover:text-respect-purple transition-colors">
                                  {tutorial.title}
                              </h3>
                              <p className="text-gray-400 text-sm line-clamp-2 mb-6 h-10 leading-relaxed">
                                  {tutorial.description}
                              </p>
                              <div className="flex justify-between items-center pt-6 border-t border-white/5 text-xs text-gray-500 font-medium">
                                  <div className="flex items-center gap-1.5">
                                      <Calendar size={14} />
                                      <span>{tutorial.date}</span>
                                  </div>
                                  <span className="text-white font-bold group-hover:underline decoration-respect-purple decoration-2 underline-offset-4">مشاهدة الشرح</span>
                              </div>
                          </div>
                      </div>
                  ))}
              </div>
          )}
      </div>

      {/* Video Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedVideo?.title || 'مشاهدة الفيديو'}
        size="xl"
      >
          {selectedVideo && (
              <div className="space-y-6">
                  <div className="relative pt-[56.25%] bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                      <iframe 
                          src={getEmbedUrl(selectedVideo.videoUrl)}
                          title={selectedVideo.title}
                          className="absolute inset-0 w-full h-full"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                      ></iframe>
                  </div>
                  <div className="px-2">
                      <h3 className="text-3xl font-black text-white mb-3">{selectedVideo.title}</h3>
                      <p className="text-gray-400 leading-relaxed text-lg">{selectedVideo.description}</p>
                  </div>
              </div>
          )}
      </Modal>
    </div>
  );
};

export default Tutorials;

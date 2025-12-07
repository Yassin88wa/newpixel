
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { Modal } from '../../components/Modal';
import { Calendar, User, ArrowRight, Tag, Clock, Flame, Megaphone, Trophy, Zap, Share2, Eye, MessageCircle, X, Newspaper } from 'lucide-react';
import { BlogPost } from '../../types';
import { api } from '../../services/api';

const News = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [news, setNews] = useState<BlogPost[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [content, setContent] = useState({
      title: 'أخبار نيو بكسل',
      subtitle: 'تغطية حصرية لكل ما يحدث في المدينة. تحديثات، فعاليات، وقصص من قلب المجتمع.',
      image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2670&auto=format&fit=crop'
  });

  useEffect(() => {
      const fetchData = async () => {
          try {
              const data = await api.get('posts.php');
              if (Array.isArray(data)) {
                  setNews(data);
              }
          } catch (e) {
              console.error("Failed to load news", e);
          }
      };
      
      fetchData();
      
      const savedContent = localStorage.getItem('newpixel_content');
      if (savedContent) {
          const parsed = JSON.parse(savedContent);
          if (parsed.news) setContent(prev => ({...prev, ...parsed.news}));
      }
  }, []);

  const filteredNews = activeTab === 'All' ? news : news.filter(n => n.category === activeTab);
  const featuredPost = news.find(n => n.featured) || (news.length > 0 ? news[0] : null);

  const categories = [
    { id: 'All', label: 'الكل', icon: Zap },
    { id: 'Updates', label: 'تحديثات', icon: Megaphone },
    { id: 'Events', label: 'فعاليات', icon: Trophy },
    { id: 'Community', label: 'مجتمع', icon: User },
    { id: 'Guides', label: 'شروحات', icon: Tag },
  ];

  const getCategoryColor = (cat: string) => {
    switch(cat) {
        case 'Updates': return 'text-respect-blue bg-respect-blue/10 border-respect-blue/20 shadow-respect-blue/10';
        case 'Events': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20 shadow-yellow-400/10';
        case 'Community': return 'text-green-400 bg-green-400/10 border-green-400/20 shadow-green-400/10';
        case 'Guides': return 'text-respect-purple bg-respect-purple/10 border-respect-purple/20 shadow-respect-purple/10';
        default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
    }
  };

  const openArticle = (article: any) => {
      setSelectedArticle(article);
      setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen pb-20 bg-[#050608] selection:bg-respect-blue/30 selection:text-white">
      
      {/* ================= CINEMATIC HERO SECTION ================= */}
      <div className="relative h-[80vh] w-full overflow-hidden flex items-end justify-center pb-20">
          
          {/* Dynamic Background */}
          <div className="absolute inset-0 z-0">
              <img 
                src={content.image} 
                alt="News Hero" 
                className="w-full h-full object-cover opacity-60 scale-105 animate-pulse-slow" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/60 to-transparent"></div>
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
          </div>

          <div className="container mx-auto px-4 relative z-10 text-center animate-fade-in-up">
              
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/10 backdrop-blur-md mb-6 shadow-2xl">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                  <span className="text-white text-xs font-bold uppercase tracking-[0.2em]">Newsroom</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-6 tracking-tighter leading-[0.9] drop-shadow-2xl">
                  {content.title}
              </h1>
              
              <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-medium drop-shadow-lg mb-12">
                  {content.subtitle}
              </p>

              {/* Floating Filter Dock */}
              <div className="inline-flex flex-wrap justify-center gap-2 p-2 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-2xl">
                  {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setActiveTab(cat.id)}
                        className={`px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all duration-300
                            ${activeTab === cat.id 
                                ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)] scale-105' 
                                : 'text-gray-400 hover:text-white hover:bg-white/10'
                            }
                        `}
                      >
                          <cat.icon size={16} /> {cat.label}
                      </button>
                  ))}
              </div>
          </div>
      </div>

      <div className="container mx-auto px-4 relative z-20 -mt-10">
          
          {news.length === 0 ? (
              <div className="text-center py-32 bg-[#0d0f12] rounded-[3rem] border border-white/5 flex flex-col items-center animate-fade-in-up">
                  <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
                      <Newspaper size={48} className="text-gray-600" />
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-2">لا توجد أخبار حالياً</h3>
                  <p className="text-gray-400 text-lg">لم يتم نشر أي مقالات بعد. تابعنا قريباً!</p>
              </div>
          ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-24">
                    {filteredNews.map((post, idx) => (
                        <div key={post.id} onClick={() => openArticle(post)} className="group bg-[#0d0f12] border border-white/5 rounded-[2.5rem] overflow-hidden hover:border-white/10 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 cursor-pointer animate-fade-in-up relative" style={{ animationDelay: `${(idx % 3) * 100}ms` }}>
                            <div className="h-72 overflow-hidden relative">
                                <img src={post.image} alt={post.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 group-hover:rotate-1" />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0d0f12] via-transparent to-transparent opacity-90"></div>
                                <div className="absolute top-6 right-6">
                                    <span className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider border flex items-center gap-1.5 backdrop-blur-md shadow-xl ${getCategoryColor(post.category)}`}>
                                        {post.category}
                                    </span>
                                </div>
                            </div>
                            <div className="p-8 flex flex-col h-[calc(100%-18rem)] relative -mt-12">
                                <h3 className="text-2xl font-black text-white mb-4 leading-snug group-hover:text-respect-blue transition-colors">{post.title}</h3>
                                <p className="text-gray-400 text-sm leading-relaxed mb-6 line-clamp-3 flex-1 border-l-2 border-white/5 pl-4 ml-1">{post.excerpt}</p>
                            </div>
                        </div>
                    ))}
                </div>
              </>
          )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="" size="xl">
          {selectedArticle && (
              <div className="relative -m-6 bg-[#050608]">
                  <div className="h-96 relative overflow-hidden">
                      <img src={selectedArticle.image} alt={selectedArticle.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/40 to-transparent"></div>
                      <div className="absolute bottom-0 right-0 w-full p-10">
                           <h2 className="text-4xl md:text-5xl font-black text-white leading-tight drop-shadow-2xl">{selectedArticle.title}</h2>
                      </div>
                  </div>
                  <div className="p-10">
                      <div className="prose prose-invert prose-lg max-w-none text-gray-300 leading-loose" dangerouslySetInnerHTML={{ __html: selectedArticle.content || '<p>لا يوجد محتوى.</p>' }}></div>
                  </div>
              </div>
          )}
      </Modal>
    </div>
  );
};

export default News;

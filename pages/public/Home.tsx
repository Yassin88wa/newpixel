
import React, { useState, useEffect } from 'react';
import { Play, Copy, Users, Shield, Zap, ShoppingBag, ArrowRight, Server, Star, Globe, Bell, CheckCircle2, Gamepad2, Coins, Video, Twitch, Youtube, Radio, ExternalLink, Heart, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ContentCreator } from '../../types';
import { api } from '../../services/api';

const DiscordIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419z"/>
  </svg>
);

const TikTokIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93v6.16c0 2.52-1.12 4.87-2.97 6.37-1.48 1.2-3.32 1.83-5.21 1.77-2.6-.02-5.03-1.26-6.57-3.36-1.76-2.43-1.57-5.83.47-8.03 1.76-1.9 4.46-2.5 6.95-1.56v4.29c-1.2-.69-2.73-.55-3.8.36-.97.83-1.22 2.27-.61 3.39.63 1.15 1.99 1.73 3.23 1.39 1.19-.33 1.99-1.46 1.99-2.71V6.95c-1.45.02-2.9.01-4.35.01V3.03c1.47 0 2.93-.01 4.4.01.27-1.02.22-2.07.22-3.02z" />
    </svg>
);

const IconMap: any = {
    Shield, Zap, Server, Users, Star, Heart, CheckCircle2, Globe
};

const Home = () => {
  const [copied, setCopied] = useState(false);
  const [onlinePlayers, setOnlinePlayers] = useState<number | null>(null);
  const [creators, setCreators] = useState<ContentCreator[]>([]);
  const [discordStats, setDiscordStats] = useState({ total: 0, online: 0 });
  const [registeredCount, setRegisteredCount] = useState<number>(0);
  const [logo, setLogo] = useState('/Logo.png');
  const serverId = 'dmqyj5';

  // Fixed background image URL (Fallback)
  const heroFixedBg = 'https://images.unsplash.com/photo-1605218427306-0396d8193298?q=80&w=2664&auto=format&fit=crop';

  // Dynamic Content State
  const [content, setContent] = useState({
      heroTitle: 'NEWPIXEL',
      heroSubtitle: 'نيو بكسل - مجتمع يجمع بين الواقعية والإثارة. انضم إلينا واصنع قصتك الخاصة في عالم واسع بلا حدود.',
      heroVideo: '', 
      heroImage: '', // Will be loaded from settings
      about: {
          title: 'من نحن؟',
          subtitle: 'قصة مجتمع نيو بكسل',
          description: 'نيو بكسل ليس مجرد سيرفر... بل تجربة تُبنى مع أناس يشبهونك. بدأنا رحلتنا برؤية واضحة: إنشاء عالم لعب منظم، واقعي، ومتقن بعيد تماماً عن العشوائية.',
          image: 'https://images.unsplash.com/photo-1616593871239-245781a79d03?q=80&w=1000&auto=format&fit=crop'
      },
      features: {
          title: 'لماذا نيو بكسل ؟',
          description: 'صممنا تجربة اللعب لتكون الأقرب للواقع، مع الاهتمام بأدق التفاصيل التقنية والمجتمعية.',
          items: [] as any[]
      },
      discord: {
          badge: 'مجتمع النخبة (The Elite)',
          title: 'مكانك محفوظ بيننا',
          subtitle: 'انضم الآن لأكبر مجتمع عربي في فايف إم. فعاليات يومية، مسابقات، وصداقات تدوم.',
          buttonText: 'انضم للعائلة الآن'
      }
  });

  useEffect(() => {
    // 0. Load Content from Settings API
    const fetchSettings = async () => {
        try {
            const data = await api.get('settings.php');
            if (data && data.content && data.content.home) {
                setContent(prev => ({ ...prev, ...data.content.home }));
            }
            if (data && data.assets && data.assets.logo) {
                setLogo(data.assets.logo);
            }
        } catch (e) {
            console.error("Failed to load settings from API", e);
        }
    };
    fetchSettings();

    // 1. Fetch Real Online Players
    const fetchServerData = async () => {
        try {
            const response = await fetch(`https://servers-frontend.fivem.net/api/servers/single/${serverId}`);
            if (response.ok) {
                const data = await response.json();
                setOnlinePlayers(data.Data.clients);
            }
        } catch (error) {
            console.error("Failed to fetch server status", error);
            setOnlinePlayers(null); 
        }
    };

    // 2. Fetch Creators from API
    const fetchCreators = async () => {
        try {
            const data = await api.get('creators.php');
            if (Array.isArray(data)) setCreators(data);
        } catch (e) {
            console.error("Failed to fetch creators", e);
        }
    };

    // 3. Fetch Discord Stats & Registered Users
    const fetchStats = async () => {
        try {
            const res = await fetch('https://discord.com/api/v9/invites/ncly?with_counts=true');
            if(res.ok) {
                const data = await res.json();
                setDiscordStats({
                    total: data.approximate_member_count,
                    online: data.approximate_presence_count
                });
            } else {
                 throw new Error('API Error');
            }
        } catch (e) {
            // Fallback
            setDiscordStats({ total: 15420, online: 3245 });
        }

        // Get Registered Users Count from API
        try {
            const users = await api.get('users.php');
            if (Array.isArray(users)) setRegisteredCount(users.length);
        } catch(e) {
            setRegisteredCount(1200);
        }
    };

    fetchServerData();
    fetchCreators();
    fetchStats();

    const interval = setInterval(() => {
        fetchServerData();
        fetchCreators();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleCopy = () => {
      navigator.clipboard.writeText(`cfx.re/join/${serverId}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  const getPlatformConfig = (platform: string) => {
      switch(platform) {
          case 'YouTube': return { 
              icon: Youtube, 
              shadow: 'shadow-[0_0_50px_rgba(220,38,38,0.15)]', 
              hoverBorder: 'group-hover:border-red-600', 
              overlay: 'from-red-900/40', 
              gradient: 'from-red-600 to-orange-600', 
              text: 'text-red-500' 
          };
          case 'Twitch': return { 
              icon: Twitch, 
              shadow: 'shadow-[0_0_50px_rgba(147,51,234,0.15)]', 
              hoverBorder: 'group-hover:border-purple-600', 
              overlay: 'from-purple-900/40', 
              gradient: 'from-purple-600 to-indigo-600', 
              text: 'text-purple-500' 
          };
          case 'TikTok': return { 
              icon: TikTokIcon, 
              shadow: 'shadow-[0_0_50px_rgba(236,72,153,0.15)]', 
              hoverBorder: 'group-hover:border-pink-600', 
              overlay: 'from-pink-900/40', 
              gradient: 'from-pink-600 to-rose-600', 
              text: 'text-pink-500' 
          };
          case 'Kick': return { 
              icon: () => <span className="font-black text-xs">K</span>, 
              shadow: 'shadow-[0_0_50px_rgba(34,197,94,0.15)]', 
              hoverBorder: 'group-hover:border-green-500', 
              overlay: 'from-green-900/40', 
              gradient: 'from-green-500 to-emerald-600', 
              text: 'text-green-500' 
          };
          default: return { 
              icon: Video, 
              shadow: 'shadow-[0_0_50px_rgba(255,255,255,0.05)]', 
              hoverBorder: 'group-hover:border-white', 
              overlay: 'from-gray-800/40', 
              gradient: 'from-gray-600 to-gray-400', 
              text: 'text-gray-400' 
          };
      }
  };

  return (
    <div className="pb-0 overflow-hidden text-right bg-[#050608]">
      
      {/* ================= HERO SECTION ================= */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        
        {/* FIXED PARALLAX BACKGROUND */}
        <div className="absolute inset-0 z-0">
            <div 
                className="absolute inset-0 w-full h-full bg-cover bg-no-repeat bg-center"
                style={{ 
                    backgroundImage: `url('${content.heroImage || heroFixedBg}')`,
                    backgroundAttachment: 'fixed',
                    filter: 'brightness(0.4)'
                }}
            />
            {/* Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/40 to-[#050608]/70"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-respect-blue/10 via-transparent to-transparent opacity-30"></div>
            <div className="absolute inset-0 bg-grid-pattern opacity-20"></div>
        </div>

        <div className="container mx-auto px-4 relative z-20 flex flex-col items-center justify-center text-center mt-[-50px]">
            <div className="mb-10 inline-flex items-center gap-3 px-6 py-3 rounded-full bg-[#121217]/80 border border-white/10 backdrop-blur-xl animate-fade-in-up hover:bg-black/90 transition-all shadow-[0_0_30px_rgba(0,0,0,0.5)] cursor-default group">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500 shadow-[0_0_15px_#22c55e]"></span>
                </span>
                <span className="text-gray-300 font-bold text-sm tracking-widest uppercase group-hover:text-white transition-colors">
                    ONLINE • <span className="text-white font-black">{onlinePlayers !== null ? onlinePlayers : 'LOADING...'}</span> PLAYERS
                </span>
            </div>

            {/* Typography */}
            <div className="relative mb-8 animate-zoom-in delay-200">
                <h1 className="text-[100px] md:text-[160px] font-black text-white leading-[0.8] tracking-tighter drop-shadow-2xl select-none relative z-10 flex flex-col items-center">
                    <span className="text-gradient-animate drop-shadow-[0_0_30px_rgba(59,130,246,0.2)]">{content.heroTitle}</span>
                </h1>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[60%] bg-respect-blue/20 blur-[120px] -z-10 animate-pulse-slow"></div>
                
                {/* Season Badge */}
                <div className="absolute -top-6 -right-2 md:right-8 rotate-12 animate-float">
                   <div className="relative">
                       <div className="absolute inset-0 bg-respect-blue blur-lg opacity-50 animate-pulse"></div>
                       <span className="relative text-4xl md:text-6xl font-black text-white bg-[#0d0f12] px-6 py-2 rounded-xl shadow-2xl border border-respect-blue/50 transform hover:scale-110 transition-transform cursor-default block whitespace-nowrap">
                           Season  <span className="text-respect-blue">4</span>
                       </span>
                   </div>
                </div>
            </div>

            <p className="text-xl md:text-2xl font-medium text-gray-300 max-w-3xl mx-auto leading-relaxed mb-12 drop-shadow-lg animate-fade-in-up delay-300 whitespace-pre-line">
                {content.heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-6 w-full justify-center max-w-2xl animate-fade-in-up delay-500">
                <button 
                    onClick={() => window.open(`fivem://connect/${serverId}`)}
                    className="group relative px-10 py-5 bg-white text-black hover:bg-respect-blue hover:text-white font-black text-xl rounded-2xl transition-all shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(59,130,246,0.6)] flex items-center justify-center gap-4 overflow-hidden transform hover:-translate-y-1"
                >
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full group-hover:animate-shimmer"></div>
                    <Play className="fill-current w-6 h-6" />
                    <span>PLAY NOW</span>
                </button>
                
                <button 
                    onClick={handleCopy}
                    className="px-10 py-5 bg-[#121217]/80 hover:bg-[#121217] border border-white/10 text-white font-bold text-xl rounded-2xl transition-all flex items-center justify-center gap-4 backdrop-blur-xl group hover:border-white/30 hover:shadow-lg"
                >
                    {copied ? <CheckCircle2 className="text-green-500 w-6 h-6" /> : <Copy className="group-hover:text-respect-cyan transition-colors w-6 h-6" />}
                    <span>{copied ? 'IP COPIED' : 'COPY IP'}</span>
                </button>
            </div>
        </div>
      </section>

      {/* ================= ABOUT SECTION ================= */}
      <section className="py-32 relative bg-black overflow-hidden border-t border-white/5">
          <div className="absolute right-0 top-0 w-[500px] h-[500px] bg-respect-blue/5 blur-[150px] rounded-full pointer-events-none"></div>
          <div className="absolute left-0 bottom-0 w-[500px] h-[500px] bg-respect-purple/5 blur-[150px] rounded-full pointer-events-none"></div>
          <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none"></div>

          <div className="container mx-auto px-4 relative z-10">
              <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
                  
                  {/* Text Side */}
                  <div className="lg:w-1/2 order-2 lg:order-1 text-right">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-respect-blue/10 border border-respect-blue/20 text-respect-blue text-xs font-bold mb-6 backdrop-blur-md animate-fade-in-up">
                          <Globe size={14} /> قصة المجتمع
                      </div>
                      
                      <h2 className="text-5xl md:text-7xl font-black text-white mb-8 leading-tight animate-fade-in-up delay-100">
                          {content.about.title} <br/>
                          <span className="text-transparent bg-clip-text bg-gradient-to-l from-white to-gray-500">{content.about.subtitle}</span>
                      </h2>
                      
                      <div className="space-y-6 text-lg text-gray-400 font-medium leading-relaxed animate-fade-in-up delay-200 whitespace-pre-line">
                          <p>{content.about.description}</p>
                      </div>

                      <div className="flex flex-wrap gap-4 mt-10 animate-fade-in-up delay-300">
                          <a href="https://discord.gg/ncly" target="_blank" className="px-8 py-4 bg-white text-black font-black rounded-2xl hover:bg-gray-200 transition-all flex items-center gap-2 shadow-lg hover:scale-105">
                              <DiscordIcon className="w-5 h-5" /> مجتمعنا
                          </a>
                          <Link to="/rules" className="px-8 py-4 bg-[#121217] text-white border border-white/10 font-bold rounded-2xl hover:bg-white/10 transition-all flex items-center gap-2">
                              قوانين المدينة <ArrowRight size={18} className="rotate-180" />
                          </Link>
                      </div>
                  </div>

                  {/* Visual Side */}
                  <div className="lg:w-1/2 w-full order-1 lg:order-2 relative animate-zoom-in">
                      <div className="relative aspect-square bg-[#09090b] rounded-[3rem] border border-white/10 overflow-hidden shadow-2xl group hover:border-respect-blue/30 transition-colors duration-500">
                          
                          {/* Full Background Image */}
                          <img 
                            src={content.about.image} 
                            alt="About Community" 
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100" 
                          />
                          
                          {/* Overlay for stats card readability */}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/20 to-transparent opacity-90"></div>

                          {/* Animated Scanline */}
                          <div className="absolute top-0 left-0 w-full h-1 bg-respect-blue/50 shadow-[0_0_20px_#3b82f6] animate-[scan_3s_linear_infinite] opacity-30"></div>
                          
                          <div className="absolute bottom-8 left-8 right-8 bg-[#050608]/90 backdrop-blur-xl border border-white/10 p-6 rounded-[2rem] flex justify-between items-center shadow-2xl transform transition-transform hover:-translate-y-2 group-hover:border-white/20">
                               <div>
                                   <div className="flex items-center gap-2 mb-1">
                                       <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                       <span className="text-[10px] font-bold text-respect-blue uppercase tracking-wider">Live Stats</span>
                                   </div>
                                   <div className="flex items-baseline gap-2">
                                       <span className="text-4xl font-black text-white text-green-400">99.9%</span>
                                       <span className="text-xs text-gray-500 font-bold">UPTIME</span>
                                   </div>
                               </div>
                               <div className="text-right">
                                   <div className="text-4xl font-black text-white">{registeredCount.toLocaleString()}</div>
                                   <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">REGISTERED</span>
                               </div>
                               <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white">
                                   <ExternalLink size={16} />
                               </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </section>

      {/* ================= CREATORS SECTION ================= */}
      {creators.length > 0 && (
        <section className="py-24 relative overflow-hidden bg-[#050608] border-y border-white/5">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-respect-purple/5 via-[#050608] to-[#050608] pointer-events-none"></div>
            
            <div className="container mx-auto px-4 relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6 animate-fade-in-up">
                    <div className="text-right">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-xs font-bold uppercase tracking-widest mb-4">
                           <Star size={14} className="fill-yellow-400" /> شركاء النجاح
                        </div>
                        <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-none">
                            صناع <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">المحتوى</span>
                        </h2>
                    </div>
                    <div className="md:w-1/2 border-r border-white/10 pr-6 flex flex-col items-start gap-4">
                        <p className="text-gray-400 text-lg font-medium leading-relaxed">
                            نخبة من المبدعين الذين يشاركون قصصهم ومغامراتهم في نيو بكسل.
                        </p>
                    </div>
                </div>

                <div className="flex gap-8 overflow-x-auto pb-12 pt-8 custom-scrollbar snap-x snap-mandatory px-4 -mx-4 scroll-smooth">
                    {creators.map((creator, i) => {
                        const config = getPlatformConfig(creator.platform);
                        const PlatformIcon = config.icon || Video;

                        return (
                            <a
                                href={creator.channelUrl}
                                target="_blank"
                                rel="noreferrer"
                                key={creator.id}
                                className={`
                                    snap-center shrink-0 w-80 h-[28rem] group relative flex flex-col items-center 
                                    rounded-[2.5rem] overflow-hidden
                                    transition-all duration-500 hover:-translate-y-3
                                    animate-fade-in-up
                                `}
                                style={{ animationDelay: `${i * 100}ms` }}
                            >
                                <div className={`absolute inset-0 bg-[#0d0f12] rounded-[2.5rem] border border-white/5 group-hover:border-opacity-50 transition-all duration-500 ${config.shadow} ${config.hoverBorder} overflow-hidden`}>
                                    <div className={`absolute top-0 inset-x-0 h-40 bg-gradient-to-b ${config.overlay} to-transparent opacity-50`}></div>
                                    
                                    {creator.isLive && (
                                         <div className="absolute top-6 left-6 z-20">
                                             <span className="flex items-center gap-1.5 bg-red-600/90 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1.5 rounded-full shadow-[0_0_15px_rgba(220,38,38,0.5)] animate-pulse border border-white/10 tracking-wider">
                                                 <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                                                 LIVE
                                             </span>
                                         </div>
                                    )}

                                    <div className="relative z-10 flex flex-col items-center h-full pt-12 px-6 pb-8">
                                        <div className="relative mb-6 group-hover:scale-105 transition-transform duration-500">
                                            <div className={`absolute inset-0 rounded-full bg-gradient-to-tr ${config.gradient} blur-xl opacity-40 group-hover:opacity-80 transition-opacity`}></div>
                                            <div className={`w-32 h-32 rounded-full p-1 bg-gradient-to-b from-white/10 to-transparent border border-white/10 relative shadow-2xl`}>
                                                <img src={creator.avatar} className="w-full h-full rounded-full object-cover" alt={creator.name} />
                                                <div className={`absolute bottom-0 right-0 w-9 h-9 rounded-full bg-[#0d0f12] border border-white/10 flex items-center justify-center shadow-lg ${config.text}`}>
                                                    <PlatformIcon size={16} />
                                                </div>
                                            </div>
                                        </div>

                                        <h3 className="text-2xl font-black text-white mb-1 tracking-tight truncate w-full text-center">{creator.name}</h3>
                                        <p className={`text-xs font-bold uppercase tracking-[0.2em] mb-6 opacity-70 ${config.text}`}>
                                            {creator.platform}
                                        </p>

                                        <div className="w-full mt-auto">
                                            <button className={`w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all bg-white text-black hover:bg-gray-100 shadow-lg group/btn overflow-hidden relative transform group-hover:scale-[1.02]`}>
                                                <span>مشاهدة القناة</span>
                                                <ExternalLink size={16} className="rtl:rotate-180" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </a>
                        )
                    })}
                </div>
            </div>
        </section>
      )}

      {/* ================= WHY NEWPIXEL ================= */}
      <section className="py-32 bg-[#050608] relative overflow-hidden">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/5 rounded-full blur-[200px] pointer-events-none"></div>
         
         <div className="container mx-auto px-4 relative z-10">
             <div className="text-center mb-24 animate-fade-in-up">
                 <h2 className="text-5xl md:text-7xl font-black text-white mb-6">
                    {content.features.title}
                 </h2>
                 <p className="text-gray-400 text-lg">{content.features.description}</p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                 {/* Fallback items if array is empty or use dynamic items */}
                 {(content.features.items && content.features.items.length > 0 ? content.features.items : [
                    { title: "حماية قصوى", desc: "نظام حماية (Anti-Cheat) خاص ومطور يضمن بيئة لعب نظيفة وعادلة للجميع.", icon: 'Shield', color: "respect-blue" },
                    { title: "أداء مستقر", desc: "خوادم قوية (Dedicated) تضمن عدم وجود تقطيع (Lag) حتى في أوقات الذروة.", icon: 'Zap', color: "yellow-400" },
                    { title: "اقتصاد متوازن", desc: "نظام مالي واقعي ومدروس يعطي قيمة حقيقية لكل دولار تكسبه في المدينة.", icon: 'Globe', color: "green-400" },
                    { title: "برمجة حصرية", desc: "أنظمة وسكربتات تم تطويرها من الصفر (Custom Scripts) لتناسب هوية مجتمعنا.", icon: 'Server', color: "respect-purple" },
                    { title: "مجتمع ناضج", desc: "قوانين صارمة وإدارة محترفة تضمن الاحترام المتبادل والرول بلاي الجاد.", icon: 'Users', color: "respect-cyan" },
                    { title: "دعم 24/7", desc: "فريق دعم فني جاهز لخدمتك وحل مشاكلك فوراً عبر التذاكر.", icon: 'CheckCircle2', color: "red-400" },
                 ]).map((feat: any, i: number) => {
                     // Map icon string to component using IconMap
                     const IconComponent = feat.icon && IconMap[feat.icon] ? IconMap[feat.icon] : Shield;
                     return (
                     <div key={i} className={`group relative p-10 rounded-[2.5rem] bg-[#09090b] border border-white/5 overflow-hidden transition-all duration-500 hover:-translate-y-3 hover:shadow-2xl animate-fade-in-up`} style={{ animationDelay: `${i * 100}ms` }}>
                         <div className={`absolute inset-0 border-2 rounded-[2.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} style={{ borderColor: feat.color === 'respect-blue' ? '#3b82f6' : feat.color === 'respect-purple' ? '#7c3aed' : feat.color === 'respect-cyan' ? '#06b6d4' : feat.color === 'yellow-400' ? '#facc15' : feat.color === 'green-400' ? '#4ade80' : '#f87171' }}></div>
                         
                         {/* Hover Glow Background */}
                         <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                         <div className={`w-16 h-16 rounded-2xl bg-[#09090b] border border-white/10 flex items-center justify-center mb-8 relative z-10 shadow-lg group-hover:scale-110 transition-transform duration-500`}>
                             <IconComponent size={32} className={`transition-colors duration-300`} style={{ color: feat.color === 'respect-blue' ? '#3b82f6' : feat.color === 'respect-purple' ? '#7c3aed' : feat.color === 'respect-cyan' ? '#06b6d4' : feat.color === 'yellow-400' ? '#facc15' : feat.color === 'green-400' ? '#4ade80' : '#f87171' }} />
                         </div>
                         <h3 className="text-2xl font-black text-white mb-4 relative z-10">{feat.title}</h3>
                         <p className="text-gray-400 text-base leading-relaxed relative z-10 font-medium group-hover:text-gray-300 transition-colors">{feat.desc}</p>
                     </div>
                 )})}
             </div>
         </div>
      </section>

      {/* ================= DISCORD CTA REDESIGNED ================= */}
      <section className="py-32 relative overflow-hidden bg-black/50">
          {/* Animated Background Gradients */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[500px] bg-[#5865F2]/20 rounded-full blur-[120px] animate-pulse-slow pointer-events-none"></div>
          <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-[#99aab5]/10 rounded-full blur-[100px] pointer-events-none"></div>

          <div className="container mx-auto px-4 relative z-10">
              <div className="relative bg-[#0d0f12] border border-[#5865F2]/30 rounded-[3rem] p-12 md:p-24 overflow-hidden group hover:border-[#5865F2]/50 transition-all duration-500 shadow-[0_0_50px_-10px_rgba(88,101,242,0.15)]">
                  
                  {/* Background Pattern */}
                  <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] mix-blend-overlay"></div>
                  <div className="absolute inset-0 bg-gradient-to-br from-[#5865F2]/5 via-transparent to-[#5865F2]/5 group-hover:opacity-100 transition-opacity duration-700"></div>
                  
                  {/* Floating Discord Icons */}
                  <DiscordIcon className="absolute -right-12 -top-12 w-64 h-64 text-[#5865F2]/5 rotate-12 animate-float pointer-events-none" />
                  <DiscordIcon className="absolute -left-12 -bottom-12 w-48 h-48 text-[#5865F2]/5 -rotate-12 animate-float-delayed pointer-events-none" />

                  <div className="relative z-10 flex flex-col items-center text-center">
                      
                      {/* Badge */}
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#5865F2]/10 border border-[#5865F2]/20 text-[#5865F2] font-bold text-sm mb-8 animate-fade-in-up">
                          <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#5865F2] opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#5865F2]"></span>
                          </span>
                          {content.discord?.badge || 'مجتمع النخبة (The Elite)'}
                      </div>

                      {/* Title */}
                      <h2 className="text-6xl md:text-8xl font-black text-white mb-6 leading-tight tracking-tighter drop-shadow-2xl animate-fade-in-up delay-100 whitespace-pre-line">
                          {content.discord?.title || 'مكانك محفوظ بيننا'}
                      </h2>
                      
                      <p className="text-gray-400 text-xl md:text-2xl font-medium max-w-2xl mx-auto mb-12 leading-relaxed animate-fade-in-up delay-200 whitespace-pre-line">
                          {content.discord?.subtitle || 'انضم الآن لأكبر مجتمع عربي في فايف إم. فعاليات يومية، مسابقات، وصداقات تدوم.'}
                      </p>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-2 gap-4 md:gap-8 mb-12 w-full max-w-2xl animate-fade-in-up delay-300">
                          <div className="bg-[#18181b]/80 border border-white/5 p-6 rounded-2xl flex flex-col items-center justify-center hover:bg-[#5865F2]/10 hover:border-[#5865F2]/30 transition-all group/stat">
                              <div className="flex items-center gap-2 mb-2">
                                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]"></span>
                                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest group-hover/stat:text-[#5865F2] transition-colors">متصل الآن</span>
                              </div>
                              <span className="text-4xl md:text-5xl font-black text-white tabular-nums tracking-tight">
                                  {discordStats.online > 0 ? discordStats.online.toLocaleString() : '...'}
                              </span>
                          </div>
                          
                          <div className="bg-[#18181b]/80 border border-white/5 p-6 rounded-2xl flex flex-col items-center justify-center hover:bg-[#5865F2]/10 hover:border-[#5865F2]/30 transition-all group/stat">
                              <div className="flex items-center gap-2 mb-2">
                                  <Users size={14} className="text-gray-500 group-hover/stat:text-[#5865F2] transition-colors" />
                                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest group-hover/stat:text-[#5865F2] transition-colors">عضو مسجل</span>
                              </div>
                              <span className="text-4xl md:text-5xl font-black text-white tabular-nums tracking-tight">
                                  {registeredCount > 0 ? registeredCount.toLocaleString() : '...'}
                              </span>
                              <span className="text-[10px] text-[#5865F2] font-bold uppercase tracking-widest mt-1 opacity-80">REGISTERED</span>
                          </div>
                      </div>

                      {/* CTA Button */}
                      <a 
                          href="https://discord.gg/ncly" 
                          target="_blank"
                          rel="noreferrer"
                          className="group relative px-12 py-6 bg-[#5865F2] hover:bg-[#4752c4] text-white font-black text-xl rounded-2xl overflow-hidden transition-all shadow-[0_0_30px_rgba(88,101,242,0.3)] hover:shadow-[0_0_60px_rgba(88,101,242,0.5)] hover:-translate-y-1 w-full md:w-auto flex items-center justify-center gap-3 animate-zoom-in delay-500"
                      >
                          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer"></div>
                          <DiscordIcon className="w-8 h-8" />
                          <span>{content.discord?.buttonText || 'انضم للعائلة الآن'}</span>
                      </a>

                  </div>
              </div>
          </div>
      </section>
    </div>
  );
};

export default Home;


import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LayoutDashboard, User, ExternalLink, Sparkles, LogOut } from 'lucide-react';

const DiscordIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419z"/>
  </svg>
);

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [logo, setLogo] = useState('https://cdn.discordapp.com/attachments/1443299922177691839/1443352787231703050/Logo.png?ex=6934a008&is=69334e88&hm=efafbc57ca256e5b3c3c55790dd8ef0750c8ed107d362f8dcd35dd27ca32f4bd&');
  const location = useLocation();

  useEffect(() => {
    const checkUserAndAssets = () => {
        const storedUser = localStorage.getItem('newpixel_current_user');
        if (storedUser && storedUser !== "undefined") {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                setUser(null);
            }
        } else {
            setUser(null);
        }

        const assets = JSON.parse(localStorage.getItem('newpixel_assets') || '{}');
        if (assets.logo) setLogo(assets.logo);
    };

    window.addEventListener('storage', checkUserAndAssets);
    checkUserAndAssets();
    const interval = setInterval(checkUserAndAssets, 1000);

    return () => {
        window.removeEventListener('storage', checkUserAndAssets);
        clearInterval(interval);
    };
  }, []);

  const navLinks = [
    { name: 'الرئيسية', path: '/' },
    { name: 'الأخبار', path: '/news' },
    { name: 'المتجر', path: 'https://newpixel.tebex.io/' },
    { name: 'الشروحات', path: '/tutorials' },
    { name: 'الوظائف', path: '/jobs' },
    { name: 'الاختبارات', path: '/quiz' },
    { name: 'القوانين', path: '/rules' },
    { name: 'الدعم الفني', path: '/support' },
  ];

  const canAccessDashboard = user && (user.role === 'admin' || user.role === 'editor' || user.permissions?.menus?.dashboard);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-6 pointer-events-none">
      {/* 
          Main Floating Navbar Container 
          Design: Always a floating pill, Platinum styling.
      */}
      <nav 
        className="pointer-events-auto w-[95%] md:w-[90%] lg:w-[1200px] bg-[#09090b]/80 backdrop-blur-xl border border-white/10 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.5)] px-4 md:px-6 py-3 transition-all duration-300"
      >
        <div className="flex justify-between items-center">
          
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-3 group relative">
             <div className="relative">
                {/* Silver Glow Effect on Hover */}
                <div className="absolute -inset-2 bg-elite-silver/20 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <img src={logo} alt="NEWPIXEL" className="w-10 h-10 md:w-12 md:h-12 object-contain transform group-hover:scale-110 transition-transform duration-300 relative z-10" />
             </div>
             <div className="flex flex-col hidden sm:flex">
                <span className="text-lg md:text-xl font-black text-white tracking-widest leading-none group-hover:text-elite-silver transition-colors duration-300">NEWPIXEL</span>
                <span className="text-[8px] md:text-[9px] text-gray-400 tracking-[0.4em] font-bold uppercase group-hover:text-white transition-colors">Elite Community</span>
             </div>
          </Link>

          {/* Desktop Menu - Center */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              const isExternal = link.path.startsWith('http');

              if (isExternal) {
                  return (
                    <a
                        key={link.name}
                        href={link.path}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 text-gray-400 hover:text-white hover:bg-white/5 flex items-center gap-1"
                    >
                        {link.name}
                        <ExternalLink size={10} className="opacity-50" />
                    </a>
                  )
              }

              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 relative overflow-hidden group/link
                    ${isActive ? 'text-white' : 'text-gray-400 hover:text-white'}
                  `}
                >
                  <span className="relative z-10">{link.name}</span>
                  {isActive && (
                      <span className="absolute inset-0 bg-white/5 rounded-full -z-0"></span>
                  )}
                  {/* Silver Underline Animation */}
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-elite-silver transition-all duration-300 group-hover/link:w-1/2 opacity-0 group-hover/link:opacity-100"></span>
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-3">
             <a 
               href="https://discord.gg/ncly" 
               target="_blank" 
               rel="noreferrer"
               className="group bg-[#5865F2]/10 hover:bg-[#5865F2] text-[#5865F2] hover:text-white p-2.5 rounded-full transition-all border border-[#5865F2]/20 hover:border-[#5865F2]"
               title="Join Discord"
             >
                <DiscordIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
             </a>
             
             {canAccessDashboard && (
                 <Link 
                   to="/admin" 
                   className="bg-white/5 hover:bg-respect-purple text-gray-400 hover:text-white p-2.5 rounded-full border border-white/10 transition-all group"
                   title="Admin Dashboard"
                 >
                    <LayoutDashboard size={20} className="group-hover:rotate-12 transition-transform" />
                 </Link>
             )}

             {user ? (
                 <Link 
                   to="/profile"
                   className="pl-1 pr-4 py-1.5 bg-[#121217] hover:bg-white/5 border border-white/10 hover:border-elite-silver/30 rounded-full flex items-center gap-3 transition-all group shadow-lg shadow-black/20"
                 >
                    <div className="relative">
                        <img src={user.avatar || "https://via.placeholder.com/100"} className="w-9 h-9 rounded-full object-cover border-2 border-[#121217] group-hover:border-elite-silver transition-colors" />
                        <div className="absolute inset-0 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.1)] group-hover:shadow-[0_0_15px_rgba(255,255,255,0.3)] transition-all"></div>
                    </div>
                    <div className="flex flex-col items-start leading-none mr-1">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider group-hover:text-respect-blue transition-colors">Welcome</span>
                        <span className="text-xs font-black text-white group-hover:text-elite-silver transition-colors max-w-[80px] truncate">{user.username}</span>
                    </div>
                 </Link>
             ) : (
                 <Link 
                   to="/login"
                   className="relative overflow-hidden bg-white text-black px-6 py-2.5 rounded-full font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] transition-all transform hover:-translate-y-0.5 group"
                 >
                    <div className="absolute inset-0 bg-elite-silver translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                    <span className="relative flex items-center gap-2">
                        تسجيل دخول <Sparkles size={14} className="fill-black" />
                    </span>
                 </Link>
             )}
          </div>

          {/* Mobile Toggle */}
          <div className="lg:hidden flex items-center">
             <button onClick={() => setIsOpen(!isOpen)} className="text-white p-2 bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-colors">
               {isOpen ? <X size={20} /> : <Menu size={20} />}
             </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-black/95 backdrop-blur-xl pt-32 px-6 flex flex-col items-center animate-fade-in-up pointer-events-auto">
           <div className="w-full max-w-sm space-y-4">
               {navLinks.map((link, idx) => (
                    <Link
                        key={link.name}
                        to={link.path}
                        onClick={() => setIsOpen(false)}
                        className="block text-center text-xl font-bold text-gray-400 hover:text-white hover:scale-105 transition-all py-2 border-b border-white/5"
                        style={{ animationDelay: `${idx * 50}ms` }}
                    >
                        {link.name}
                    </Link>
               ))}
               
               <div className="pt-8 flex flex-col gap-4">
                    {user ? (
                        <Link to="/profile" onClick={() => setIsOpen(false)} className="w-full py-4 bg-white/10 rounded-2xl font-bold text-white flex items-center justify-center gap-2">
                            <User size={20} /> حسابي ({user.username})
                        </Link>
                    ) : (
                        <Link to="/login" onClick={() => setIsOpen(false)} className="w-full py-4 bg-white text-black rounded-2xl font-black text-center uppercase tracking-widest shadow-lg">
                            تسجيل دخول
                        </Link>
                    )}
               </div>
           </div>
        </div>
      )}
    </div>
  );
};


import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [stage, setStage] = useState(0); // 0: Init, 1: Logo, 2: Text, 3: Season, 4: Exit
  const assets = JSON.parse(localStorage.getItem('newpixel_assets') || '{}');
  // Updated Logo
  const logo = assets.logo || 'https://cdn.discordapp.com/attachments/1443299922177691839/1443352787231703050/Logo.png?ex=6934a008&is=69334e88&hm=efafbc57ca256e5b3c3c55790dd8ef0750c8ed107d362f8dcd35dd27ca32f4bd&';

  useEffect(() => {
    // Timeline of animations
    const timers = [
      setTimeout(() => setStage(1), 500),   // Show Logo
      setTimeout(() => setStage(2), 1200),  // Show Text
      setTimeout(() => setStage(3), 2000),  // Show Season
      setTimeout(() => setStage(4), 3500),  // Start Exit Fade
      setTimeout(onFinish, 4500)            // Unmount
    ];

    return () => timers.forEach(clearTimeout);
  }, [onFinish]);

  return (
    <div 
      className={`fixed inset-0 z-[9999] bg-[#050608] flex items-center justify-center overflow-hidden transition-all duration-1000 ease-in-out
      ${stage === 4 ? 'opacity-0 pointer-events-none scale-110' : 'opacity-100'}
      `}
    >
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-respect-blue/5 rounded-full blur-[150px] animate-pulse-slow"></div>

      <div className="relative z-10 flex flex-col items-center">
        
        {/* Logo Container */}
        <div 
          className={`relative mb-8 transition-all duration-1000 transform
            ${stage >= 1 ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-50'}
          `}
        >
            <img src={logo} alt="NEWPIXEL" className="w-48 h-48 object-contain animate-float" />
        </div>

        {/* Text Container */}
        <div className="text-center overflow-hidden">
            <h1 
                className={`text-6xl font-black text-white tracking-widest mb-4 transition-all duration-1000 transform
                    ${stage >= 2 ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}
                `}
            >
                NEWPIXEL
            </h1>
            
            <div 
                className={`flex items-center justify-center gap-3 transition-all duration-1000 delay-200 transform
                    ${stage >= 3 ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}
                `}
            >
                <div className="h-px w-12 bg-gradient-to-r from-transparent to-gray-500"></div>
                <span className="text-respect-cyan font-bold tracking-[0.5em] text-sm uppercase">Season 4</span>
                <div className="h-px w-12 bg-gradient-to-l from-transparent to-gray-500"></div>
            </div>
        </div>

        {/* Loading Bar */}
        <div 
            className={`mt-16 w-64 h-1 bg-white/5 rounded-full overflow-hidden transition-opacity duration-500
                ${stage >= 1 && stage < 4 ? 'opacity-100' : 'opacity-0'}
            `}
        >
            <div className="h-full bg-gradient-to-r from-respect-blue to-respect-purple w-full origin-left animate-[grow_3s_ease-in-out_forwards]"></div>
        </div>

      </div>
    </div>
  );
};

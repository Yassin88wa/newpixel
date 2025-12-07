import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: 'blue' | 'purple' | 'cyan' | 'silver' | 'none';
  variant?: 'base' | 'heavy' | 'subtle' | 'elite';
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  glow = 'none', 
  variant = 'base',
  onClick 
}) => {
  let glowClass = '';
  switch (glow) {
    case 'blue': glowClass = 'hover:shadow-neon-blue border-respect-blue/20 hover:border-respect-blue/50'; break;
    case 'purple': glowClass = 'hover:shadow-neon-purple border-respect-purple/20 hover:border-respect-purple/50'; break;
    case 'cyan': glowClass = 'hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] border-respect-cyan/20 hover:border-respect-cyan/50'; break;
    case 'silver': glowClass = 'hover:shadow-neon-silver border-elite-silver/20 hover:border-elite-silver/50'; break;
    default: glowClass = 'border-white/5 hover:border-white/10';
  }

  let bgClass = '';
  switch (variant) {
    case 'heavy': bgClass = 'bg-[#121217] bg-opacity-90 backdrop-blur-3xl'; break;
    case 'subtle': bgClass = 'bg-white/[0.02] backdrop-blur-md'; break;
    case 'elite': bgClass = 'bg-gradient-to-br from-[#121217] to-black/80 backdrop-blur-xl border-elite-silver/10 shadow-[0_0_30px_-5px_rgba(255,255,255,0.05)]'; break;
    case 'base': default: bgClass = 'bg-[#121217]/70 backdrop-blur-xl'; break;
  }

  return (
    <div 
      onClick={onClick}
      className={`
        rounded-3xl p-6 transition-all duration-300 border
        ${bgClass}
        ${glowClass}
        ${className}
      `}
    >
      {children}
    </div>
  );
};
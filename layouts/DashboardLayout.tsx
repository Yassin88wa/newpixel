
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { Header } from '../components/Header';
import { authService } from '../services/auth';

export const DashboardLayout = ({ children }: { children?: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const user = authService.getCurrentUser();
      if (!user) {
        navigate('/login', { replace: true });
      }
    };
    
    // Check initially
    checkAuth();

    // Listen for logout events (from Sidebar or other tabs)
    const handleStorageChange = () => checkAuth();
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('newpixel_auth_change', handleStorageChange); // Custom event for same-tab logout
    
    return () => {
        window.removeEventListener('storage', handleStorageChange);
        window.removeEventListener('newpixel_auth_change', handleStorageChange);
    };
  }, [navigate, location]);

  return (
    <div className="min-h-screen bg-[#030303] font-sans text-right relative selection:bg-respect-blue/30 overflow-hidden" dir="rtl">
      {/* --- Dynamic Tech Background --- */}
      <div className="fixed inset-0 z-0 pointer-events-none">
          {/* Dot Pattern */}
          <div className="absolute inset-0 bg-grid-pattern opacity-[0.05]"></div>
          
          {/* Dashboard specific ambience (Darker) */}
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-respect-blue/5 rounded-full blur-[120px] animate-pulse-slow"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-respect-purple/5 rounded-full blur-[120px]"></div>
      </div>

      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <div className="flex h-screen overflow-hidden relative z-10">
        {/* Sidebar */}
        <Sidebar 
          isOpen={isMobileMenuOpen} 
          onClose={() => setIsMobileMenuOpen(false)} 
        />
        
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col h-full overflow-hidden transition-all duration-300 relative lg:mr-72 w-full">
          
          {/* Header Area */}
          <div className="px-4 md:px-6 lg:px-10 pt-4 md:pt-6 pb-2 shrink-0">
             <Header onMenuToggle={() => setIsMobileMenuOpen(true)} />
          </div>

          {/* Scrollable Content */}
          <main className="flex-1 overflow-y-auto custom-scrollbar px-4 md:px-6 lg:px-10 pb-10">
            {/* Animation Wrapper */}
            <div key={location.pathname} className="animate-slide-in max-w-7xl mx-auto">
                {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

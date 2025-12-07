
import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const PublicLayout = ({ children }: { children?: React.ReactNode }) => {
  const location = useLocation();
  // Robust check to hide footer on auth pages including trailing slashes or sub-routes
  const isAuthPage = ['/login', '/register'].some(path => location.pathname.startsWith(path));

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#030303] text-right font-sans flex flex-col relative overflow-hidden" dir="rtl">
      
      {/* --- Global Background Ambience --- */}
      <div className="fixed inset-0 z-0 pointer-events-none">
          {/* Subtle Dot Pattern */}
          <div className="absolute inset-0 bg-grid-pattern opacity-[0.07]"></div>
          
          {/* Animated Aurora Blobs - Hidden on Auth pages for cleaner look */}
          {!isAuthPage && (
            <>
                <div className="absolute top-[-10%] left-[-10%] w-[700px] h-[700px] bg-respect-blue/5 rounded-full blur-[120px] animate-float-slow mix-blend-screen"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-respect-purple/5 rounded-full blur-[120px] animate-float-delayed mix-blend-screen"></div>
                <div className="absolute top-[40%] left-[50%] -translate-x-1/2 w-[800px] h-[800px] bg-respect-cyan/5 rounded-full blur-[150px] animate-pulse-slow mix-blend-screen opacity-50"></div>
            </>
          )}
      </div>

      <Navbar />
      
      <div className="flex-1 pt-20 relative z-10">
         {/* Animation Wrapper */}
         <div key={location.pathname} className="animate-slide-in h-full">
            {children}
         </div>
      </div>
      
      {!isAuthPage && <Footer />}
    </div>
  );
};


import React, { useState, useEffect } from 'react';
import { RefreshCw, AlertTriangle, Loader2, CheckCircle2, ShieldCheck, Database, Settings, ArrowLeft, LogIn } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onConnect: () => void;
}

export const ConnectionScreen: React.FC<Props> = ({ onConnect }) => {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'error'>('idle');
  const [logo, setLogo] = useState('https://cdn.discordapp.com/attachments/1443299922177691839/1443352787231703050/Logo.png?ex=6934a008&is=69334e88&hm=efafbc57ca256e5b3c3c55790dd8ef0750c8ed107d362f8dcd35dd27ca32f4bd&');
  
  // Custom API Configuration
  const [showConfig, setShowConfig] = useState(false);
  const [customUrl, setCustomUrl] = useState('https://newpixl.wuaze.com/api');

  useEffect(() => {
      const storedAssets = JSON.parse(localStorage.getItem('newpixel_assets') || '{}');
      if (storedAssets.logo) setLogo(storedAssets.logo);

      // Load saved API config
      const savedConfig = localStorage.getItem('newpixel_api_config');
      if (savedConfig) {
          const parsed = JSON.parse(savedConfig);
          if (parsed.baseUrl) setCustomUrl(parsed.baseUrl);
      }
  }, []);

  const saveConfig = () => {
      localStorage.setItem('newpixel_api_config', JSON.stringify({ baseUrl: customUrl }));
      setShowConfig(false);
      tryConnect();
  };

  const tryConnect = async () => {
      setStatus('connecting');
      // Artificial delay for better UX
      setTimeout(async () => {
          const isConnected = await api.testConnection(customUrl);
          if (isConnected) {
              onConnect();
          } else {
              setStatus('error');
          }
      }, 1000);
  };

  const handleSkip = () => {
      // Force save the config and proceed regardless of test result
      localStorage.setItem('newpixel_api_config', JSON.stringify({ baseUrl: customUrl }));
      onConnect();
  };

  return (
    <div className="min-h-screen bg-[#030303] flex items-center justify-center p-4 relative overflow-hidden" dir="rtl">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-respect-blue/5 rounded-full blur-[120px] pointer-events-none animate-pulse-slow"></div>

        <div className="max-w-md w-full bg-[#0d0f12]/90 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-10 shadow-2xl text-center relative z-10">
            
            {showConfig ? (
                <div className="animate-fade-in-up">
                    <div className="flex items-center gap-3 mb-6">
                        <button onClick={() => setShowConfig(false)} className="p-2 rounded-full hover:bg-white/5 transition-colors"><ArrowLeft size={20} className="text-gray-400" /></button>
                        <h3 className="text-xl font-bold text-white">إعدادات الاتصال</h3>
                    </div>
                    <div className="space-y-4 text-right">
                        <div>
                            <label className="block text-gray-500 text-xs font-bold uppercase mb-2">رابط الـ API</label>
                            <input 
                                type="text" 
                                value={customUrl} 
                                onChange={(e) => setCustomUrl(e.target.value)}
                                className="w-full bg-[#1a1a20] border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:border-respect-blue outline-none dir-ltr text-left"
                                placeholder="https://your-site.com/api"
                            />
                        </div>
                        <button onClick={saveConfig} className="w-full py-3 bg-respect-blue hover:bg-blue-600 text-white font-bold rounded-xl transition-all">حفظ واتصال</button>
                    </div>
                </div>
            ) : (
                <>
                    <div className="relative mb-10 group">
                        <div className="absolute inset-0 bg-respect-blue/20 blur-3xl rounded-full opacity-20 group-hover:opacity-40 transition-opacity"></div>
                        <img src={logo} alt="Logo" className="w-28 h-28 object-contain mx-auto relative z-10 animate-float drop-shadow-2xl" />
                    </div>

                    <h1 className="text-3xl font-black text-white mb-2 tracking-tight">NEWPIXEL</h1>
                    <p className="text-gray-500 text-sm font-bold uppercase tracking-widest mb-10">Elite Community System</p>

                    {status === 'idle' && (
                        <div className="animate-fade-in-up space-y-4">
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4 flex items-center gap-4 text-right">
                                <div className="w-10 h-10 rounded-full bg-respect-blue/10 flex items-center justify-center text-respect-blue shrink-0">
                                    <Database size={20} />
                                </div>
                                <div>
                                    <h3 className="text-white font-bold text-sm">الاتصال الآمن</h3>
                                    <p className="text-gray-400 text-xs">يرجى تأكيد الاتصال بقاعدة البيانات للمتابعة.</p>
                                </div>
                            </div>
                            <button 
                                onClick={tryConnect}
                                className="w-full py-4 bg-white text-black font-black text-lg rounded-2xl hover:bg-gray-200 transition-all flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:-translate-y-1 group"
                            >
                                <ShieldCheck size={24} className="group-hover:text-respect-blue transition-colors" />
                                تأكيد الدخول
                            </button>
                            <button 
                                onClick={() => setShowConfig(true)}
                                className="text-gray-500 hover:text-white text-xs font-bold flex items-center justify-center gap-2 w-full py-2 transition-colors"
                            >
                                <Settings size={14} /> إعدادات الرابط
                            </button>
                        </div>
                    )}

                    {status === 'connecting' && (
                        <div className="flex flex-col items-center py-4">
                            <div className="relative w-16 h-16 mb-6">
                                <div className="absolute inset-0 border-4 border-white/10 rounded-full"></div>
                                <div className="absolute inset-0 border-4 border-t-respect-blue border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                                <Loader2 className="absolute inset-0 m-auto text-respect-blue animate-pulse" size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-white">جاري الاتصال...</h2>
                            <p className="text-gray-500 mt-2 text-sm animate-pulse">يتم التحقق من ملفات النظام</p>
                        </div>
                    )}

                    {status === 'error' && (
                        <div className="flex flex-col items-center animate-shake">
                            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
                                <AlertTriangle className="text-red-500 w-10 h-10" />
                            </div>
                            <h2 className="text-xl font-bold text-white mb-2">فشل الاتصال</h2>
                            <p className="text-gray-400 text-sm mb-6 leading-relaxed max-w-[280px]">
                                لم نتمكن من الوصول الآلي. غالباً بسبب حماية الاستضافة. يمكنك التخطي للدخول.
                            </p>
                            
                            <div className="space-y-3 w-full">
                                <button 
                                    onClick={tryConnect}
                                    className="w-full py-3 bg-[#1a1a20] hover:bg-[#202025] text-white font-bold rounded-xl border border-white/10 hover:border-white/20 transition-all flex items-center justify-center gap-2 group"
                                >
                                    <RefreshCw size={18} className="group-hover:rotate-180 transition-transform duration-500" />
                                    إعادة المحاولة
                                </button>
                                
                                <button 
                                    onClick={handleSkip}
                                    className="w-full py-3 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white font-bold rounded-xl transition-all text-sm border border-red-500/20 flex items-center justify-center gap-2"
                                >
                                    <LogIn size={18} />
                                    تخطي الفحص والدخول للموقع
                                </button>

                                <button 
                                    onClick={() => setShowConfig(true)}
                                    className="text-gray-500 hover:text-white text-xs font-bold flex items-center justify-center gap-2 w-full py-2 transition-colors"
                                >
                                    تعديل الرابط
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
            
            <div className="mt-8 pt-6 border-t border-white/5 flex justify-between text-[10px] font-mono text-gray-600 uppercase tracking-widest">
                <span>Server Status: {status === 'error' ? 'RESTRICTED' : 'CHECKING'}</span>
                <span>V4.2.0</span>
            </div>
        </div>
    </div>
  );
};

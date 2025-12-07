
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../components/GlassCard';
import { useNotification } from '../context/NotificationContext';
import { Save, Settings as SettingsIcon, Globe, Server, Palette, Type, Wifi, Loader2, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { logToDiscord, EDIT_WEBHOOK_URL } from '../services/discordLog';
import { api } from '../services/api';

const Settings = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'integrations' | 'connection' | 'content' | 'assets'>('general');
  const [contentTab, setContentTab] = useState<'home' | 'login' | 'footer' | 'store' | 'news' | 'jobs' | 'support'>('home');
  const { addNotification } = useNotification();
  const [isLoading, setIsLoading] = useState(false);

  // States
  const [generalSettings, setGeneralSettings] = useState({ siteName: '', siteDesc: '', language: 'ar', storeUrl: 'https://newpixel.tebex.io/' });
  const [integrationSettings, setIntegrationSettings] = useState({ fivemServerId: '', discordWebhook: '', discordBotToken: '' });
  const [appearanceSettings, setAppearanceSettings] = useState({ logo: 'https://cdn.discordapp.com/attachments/1443299922177691839/1443352787231703050/Logo.png?ex=6934a008&is=69334e88&hm=efafbc57ca256e5b3c3c55790dd8ef0750c8ed107d362f8dcd35dd27ca32f4bd&', favicon: '/Logo.png' });
  const [connectionSettings, setConnectionSettings] = useState({ baseUrl: 'https://newpixl.wuaze.com/api' });
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');

  // Content State - Scaled for DB
  const [siteContent, setSiteContent] = useState<any>({ 
      home: { heroTitle: '', heroSubtitle: '', heroImage: '', about: { title: '', description: '' }, discord: { title: '', badge: '' } }, 
      login: { title: '', image: '' }, 
      footer: { description: '', rights: '' }, 
      store: { title: '' }, 
      news: { title: '', subtitle: '', image: '' }, 
      jobs: { title: '', subtitle: '', image: '' }, 
      support: { title: '', subtitle: '' }
  });

  // Load from API on Mount
  useEffect(() => {
      const loadSettings = async () => {
          try {
              const data = await api.get('settings.php');
              
              if (data) {
                  if (data.general) setGeneralSettings(prev => ({ ...prev, ...data.general }));
                  if (data.integration) setIntegrationSettings(prev => ({ ...prev, ...data.integration }));
                  if (data.assets) setAppearanceSettings(prev => ({ ...prev, ...data.assets }));
                  if (data.content) setSiteContent(prev => ({ ...prev, ...data.content }));
                  
                  // Update LocalStorage for sync
                  localStorage.setItem('newpixel_assets', JSON.stringify(data.assets || {}));
                  localStorage.setItem('newpixel_content', JSON.stringify(data.content || {}));
              }
          } catch (e) {
              console.error("Failed to load settings from API", e);
          }
      };

      const savedConnection = localStorage.getItem('newpixel_api_config');
      if (savedConnection) setConnectionSettings(JSON.parse(savedConnection));

      loadSettings();
  }, []);

  const handleTestConnection = async () => {
      setConnectionStatus('testing');
      const isConnected = await api.testConnection(connectionSettings.baseUrl);
      if (isConnected) {
          setConnectionStatus('success');
          addNotification('success', 'تم الاتصال بنجاح!');
      } else {
          setConnectionStatus('failed');
          addNotification('error', 'فشل الاتصال.');
      }
  };

  const handleSave = async () => {
      setIsLoading(true);
      try {
          if (activeTab === 'connection') {
              localStorage.setItem('newpixel_api_config', JSON.stringify(connectionSettings));
              addNotification('success', 'تم حفظ إعدادات الاتصال محلياً.');
          } else {
              // Prepare payload
              const payload = {
                  general: generalSettings,
                  integration: integrationSettings,
                  assets: appearanceSettings,
                  content: siteContent
              };

              // Save to API
              await api.post('settings.php', payload);

              // Update Local Storage for immediate UI feedback
              localStorage.setItem('newpixel_content', JSON.stringify(siteContent));
              localStorage.setItem('newpixel_assets', JSON.stringify(appearanceSettings));

              logToDiscord("⚙️ تعديل إعدادات", `تحديث الإعدادات: **${activeTab}**.`, 'warning', [], EDIT_WEBHOOK_URL);
              addNotification('success', 'تم الحفظ في قاعدة البيانات بنجاح');
              
              if (activeTab === 'assets') setTimeout(() => window.location.reload(), 1000);
          }
      } catch (error) { 
          addNotification('error', 'فشل الحفظ في قاعدة البيانات'); 
      } finally { 
          setIsLoading(false); 
      }
  };

  const tabs = [
      { id: 'general', label: 'عام', icon: Globe }, 
      { id: 'connection', label: 'إعدادات الاتصال', icon: Wifi },
      { id: 'assets', label: 'الهوية', icon: Palette }, 
      { id: 'content', label: 'المحتوى', icon: Type }, 
      { id: 'integrations', label: 'الربط', icon: Server }
  ];
  
  const contentPages = [
      { id: 'home', label: 'الرئيسية' }, { id: 'login', label: 'تسجيل الدخول' },
      { id: 'store', label: 'المتجر' }, { id: 'jobs', label: 'الوظائف' }, { id: 'news', label: 'الأخبار' },
      { id: 'support', label: 'الدعم الفني' }, { id: 'footer', label: 'الفوتر' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><SettingsIcon className="text-gray-400" /> إعدادات الموقع</h1>
          <button 
            onClick={handleSave} 
            disabled={isLoading} 
            className={`flex items-center gap-2 text-white px-6 py-2 rounded-xl font-bold shadow-lg disabled:opacity-50 transition-all ${activeTab === 'connection' ? 'bg-green-600 hover:bg-green-700' : 'bg-respect-blue hover:bg-blue-600'}`}
          >
              <Save size={18} /> {isLoading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="md:col-span-1 bg-[#121217] rounded-2xl border border-white/5 p-2 h-fit">
              {tabs.map((tab) => <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all w-full text-right mb-1 ${activeTab === tab.id ? 'bg-respect-blue text-white shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}><tab.icon size={18} /> {tab.label}</button>)}
          </div>

          <div className="md:col-span-3 space-y-6">
              
              {/* ================= CONNECTION TAB ================= */}
              {activeTab === 'connection' && (
                  <GlassCard className="bg-white p-8 text-right rounded-2xl border-none shadow-xl text-gray-800" variant="base">
                      <div className="flex justify-between items-center mb-6 border-b border-gray-200 pb-4">
                          <div><h2 className="text-2xl font-black text-gray-900 mb-1 text-right">إعدادات الاتصال</h2><p className="text-gray-500 text-sm font-bold">ربط المنظومة بقاعدة البيانات عبر PHP API</p></div>
                          <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600"><Wifi size={24} /></div>
                      </div>
                      <div className="space-y-6">
                          <div>
                              <label className="block text-gray-600 text-sm font-bold mb-2 text-right">رابط الـ API الأساسي</label>
                              <div className="relative flex gap-2">
                                <input type="text" value={connectionSettings.baseUrl} onChange={(e) => setConnectionSettings({...connectionSettings, baseUrl: e.target.value})} className="w-full bg-white border border-gray-300 rounded-lg py-4 px-4 text-gray-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all text-left dir-ltr shadow-sm font-mono text-sm" />
                                <button onClick={handleTestConnection} disabled={connectionStatus === 'testing'} className="px-6 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 min-w-[120px]">{connectionStatus === 'testing' ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />} فحص</button>
                              </div>
                          </div>
                          {connectionStatus === 'success' && <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-center animate-fade-in-up shadow-sm"><span className="text-green-700 font-bold flex items-center gap-2 text-lg">تم الاتصال بنجاح <CheckCircle2 size={24} /></span></div>}
                          {connectionStatus === 'failed' && <div className="bg-red-50 border border-red-200 rounded-xl p-4 animate-shake shadow-sm text-right"><div className="flex items-center justify-center gap-2 mb-2 text-red-700 font-bold text-lg"><AlertTriangle size={24} /> فشل الاتصال</div></div>}
                      </div>
                  </GlassCard>
              )}

              {/* ================= GENERAL TAB ================= */}
              {activeTab === 'general' && (
                  <GlassCard className="bg-[#121217] p-6">
                      <div className="space-y-4">
                          <div><label className="block text-gray-400 text-xs font-bold uppercase mb-2">اسم الموقع</label><input type="text" value={generalSettings.siteName} onChange={(e) => setGeneralSettings({...generalSettings, siteName: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white outline-none focus:border-respect-blue" /></div>
                          <div><label className="block text-gray-400 text-xs font-bold uppercase mb-2">رابط المتجر</label><input type="text" value={generalSettings.storeUrl} onChange={(e) => setGeneralSettings({...generalSettings, storeUrl: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white outline-none dir-ltr text-left" /></div>
                      </div>
                  </GlassCard>
              )}

              {/* ================= ASSETS TAB ================= */}
              {activeTab === 'assets' && (
                  <GlassCard className="bg-[#121217] p-6">
                      <div className="space-y-4">
                          <div><label className="block text-gray-400 text-xs font-bold uppercase mb-2">Logo URL</label><input type="text" value={appearanceSettings.logo} onChange={(e) => setAppearanceSettings({...appearanceSettings, logo: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white outline-none dir-ltr text-left" /></div>
                      </div>
                  </GlassCard>
              )}

              {/* ================= CONTENT TAB ================= */}
              {activeTab === 'content' && (
                  <GlassCard className="bg-[#121217] p-0 overflow-hidden">
                      <div className="flex border-b border-white/5 overflow-x-auto bg-[#09090b]">
                          {contentPages.map(t => ( <button key={t.id} onClick={() => setContentTab(t.id as any)} className={`px-6 py-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${contentTab === t.id ? 'border-respect-blue text-white' : 'border-transparent text-gray-500 hover:text-white'}`}>{t.label}</button> ))}
                      </div>
                      <div className="p-6 space-y-6">
                          {contentTab === 'home' && (
                              <div className="space-y-4">
                                  <h4 className="text-white font-bold mb-2">الواجهة الرئيسية (Hero)</h4>
                                  <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">العنوان الرئيسي</label><input type="text" value={siteContent.home?.heroTitle || ''} onChange={(e) => setSiteContent({...siteContent, home: {...siteContent.home, heroTitle: e.target.value}})} className="w-full bg-[#09090b] border border-white/10 rounded-xl p-3 text-white outline-none" /></div>
                                  <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">الوصف الثانوي</label><textarea value={siteContent.home?.heroSubtitle || ''} onChange={(e) => setSiteContent({...siteContent, home: {...siteContent.home, heroSubtitle: e.target.value}})} className="w-full bg-[#09090b] border border-white/10 rounded-xl p-3 text-white outline-none h-24" /></div>
                                  <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">صورة الخلفية</label><input type="text" value={siteContent.home?.heroImage || ''} onChange={(e) => setSiteContent({...siteContent, home: {...siteContent.home, heroImage: e.target.value}})} className="w-full bg-[#09090b] border border-white/10 rounded-xl p-3 text-white outline-none dir-ltr text-left" /></div>
                                  
                                  <h4 className="text-white font-bold mb-2 mt-4">قسم من نحن (About)</h4>
                                  <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">العنوان</label><input type="text" value={siteContent.home?.about?.title || ''} onChange={(e) => setSiteContent({...siteContent, home: {...siteContent.home, about: {...siteContent.home.about, title: e.target.value}}})} className="w-full bg-[#09090b] border border-white/10 rounded-xl p-3 text-white outline-none" /></div>
                                  <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">الوصف</label><textarea value={siteContent.home?.about?.description || ''} onChange={(e) => setSiteContent({...siteContent, home: {...siteContent.home, about: {...siteContent.home.about, description: e.target.value}}})} className="w-full bg-[#09090b] border border-white/10 rounded-xl p-3 text-white outline-none h-24" /></div>
                              </div>
                          )}
                          {contentTab === 'login' && (
                              <div className="space-y-4">
                                  <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">العنوان</label><input type="text" value={siteContent.login?.title || ''} onChange={(e) => setSiteContent({...siteContent, login: {...siteContent.login, title: e.target.value}})} className="w-full bg-[#09090b] border border-white/10 rounded-xl p-3 text-white outline-none" /></div>
                              </div>
                          )}
                          {contentTab === 'news' && (
                              <div className="space-y-4">
                                  <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">العنوان</label><input type="text" value={siteContent.news?.title || ''} onChange={(e) => setSiteContent({...siteContent, news: {...siteContent.news, title: e.target.value}})} className="w-full bg-[#09090b] border border-white/10 rounded-xl p-3 text-white outline-none" /></div>
                                  <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">الوصف</label><textarea value={siteContent.news?.subtitle || ''} onChange={(e) => setSiteContent({...siteContent, news: {...siteContent.news, subtitle: e.target.value}})} className="w-full bg-[#09090b] border border-white/10 rounded-xl p-3 text-white outline-none h-24" /></div>
                                  <div><label className="text-xs font-bold text-gray-500 uppercase mb-1 block">صورة الخلفية</label><input type="text" value={siteContent.news?.image || ''} onChange={(e) => setSiteContent({...siteContent, news: {...siteContent.news, image: e.target.value}})} className="w-full bg-[#09090b] border border-white/10 rounded-xl p-3 text-white outline-none dir-ltr text-left" /></div>
                              </div>
                          )}
                          {/* Add other tab inputs similarly */}
                      </div>
                  </GlassCard>
              )}
          </div>
      </div>
    </div>
  );
};

export default Settings;

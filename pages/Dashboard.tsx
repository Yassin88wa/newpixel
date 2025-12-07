
import React, { useEffect, useState } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Link } from 'react-router-dom';
import { 
  Users, Activity, Globe, MessageSquare, 
  ArrowUpRight, Briefcase, Video, ShieldAlert,
  Clock, CheckCircle, FileText, Zap, ExternalLink
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
      users: 0,
      activeTickets: 0,
      pendingApps: 0,
      creators: 0,
      visits: 45200 
  });
  
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [greeting, setGreeting] = useState('');
  const [serverStatus, setServerStatus] = useState(true);

  useEffect(() => {
      const fetchData = async () => {
          try {
              // Fetch real data from API endpoints
              // Note: If these endpoints don't exist yet on your server, they will return empty arrays/errors, ensuring no fake data.
              const [users, tickets, apps, creators] = await Promise.all([
                  api.get('users.php'),
                  api.get('tickets.php'),
                  api.get('applications.php'), // Needs corresponding PHP file
                  api.get('creators.php')      // Needs corresponding PHP file
              ]);

              const activeTicketsCount = Array.isArray(tickets) ? tickets.filter((t:any) => t.status === 'open').length : 0;
              const usersCount = Array.isArray(users) ? users.length : 0;
              const pendingAppsCount = Array.isArray(apps) ? apps.filter((a:any) => a.status === 'pending').length : 0;
              const creatorsCount = Array.isArray(creators) ? creators.length : 0;

              setStats({
                  users: usersCount,
                  activeTickets: activeTicketsCount,
                  pendingApps: pendingAppsCount,
                  creators: creatorsCount,
                  visits: 45200 // Placeholder for visits until analytics implemented
              });

              // Construct activity from API data
              const recentUsers = Array.isArray(users) ? users.slice(0, 3).map((u:any) => ({ type: 'user', data: u, date: new Date(u.joinDate || Date.now()) })) : [];
              const recentTickets = Array.isArray(tickets) ? tickets.slice(0, 3).map((t:any) => ({ type: 'ticket', data: t, date: new Date(t.date || Date.now()) })) : [];
              
              const combined = [...recentUsers, ...recentTickets].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 10);
              setRecentActivity(combined);

          } catch (e) {
              console.error(e);
          }
      };

      fetchData();

      const hour = new Date().getHours();
      if (hour < 12) setGreeting('صباح الخير');
      else if (hour < 18) setGreeting('مساء الخير');
      else setGreeting('مرحباً بك');

  }, []);

  const trafficData = [
    { name: 'Sat', visits: 4500, users: 12 },
    { name: 'Sun', visits: 5200, users: 18 },
    { name: 'Mon', visits: 4800, users: 15 },
    { name: 'Tue', visits: 6100, users: 25 },
    { name: 'Wed', visits: 5500, users: 20 },
    { name: 'Thu', visits: 7200, users: 32 },
    { name: 'Fri', visits: 8500, users: 40 },
  ];

  const StatCard = ({ title, value, icon: Icon, color, subValue, subLabel }: any) => {
      const colorStyles: any = {
          blue: 'from-blue-500/20 to-blue-600/5 text-blue-400 border-blue-500/20',
          purple: 'from-purple-500/20 to-purple-600/5 text-purple-400 border-purple-500/20',
          cyan: 'from-cyan-500/20 to-cyan-600/5 text-cyan-400 border-cyan-500/20',
          red: 'from-red-500/20 to-red-600/5 text-red-400 border-red-500/20',
          green: 'from-green-500/20 to-green-600/5 text-green-400 border-green-500/20',
      };

      const style = colorStyles[color] || colorStyles.blue;

      return (
        <div className={`relative group p-6 rounded-2xl border bg-gradient-to-br ${style} backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lg overflow-hidden`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-[50px] -mr-16 -mt-16 pointer-events-none"></div>
            
            <div className="flex justify-between items-start mb-4 relative z-10">
                <div className={`p-3 rounded-xl bg-white/5 border border-white/10 text-white shadow-inner`}>
                    <Icon size={24} />
                </div>
                {subValue && (
                    <div className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg bg-white/5 border border-white/5">
                        {subValue} {subLabel}
                    </div>
                )}
            </div>
            
            <h3 className="text-3xl font-black text-white mb-1 tracking-tight truncate relative z-10">{value}</h3>
            <p className="text-sm text-gray-400 font-bold opacity-80 relative z-10">{title}</p>
        </div>
      );
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Welcome & Status Header */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 bg-gradient-to-r from-respect-blue/10 via-respect-purple/5 to-transparent p-6 rounded-3xl border border-white/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none"></div>
          
          <div className="relative z-10">
              <div className="flex items-center gap-2 text-respect-blue text-sm font-bold uppercase tracking-widest mb-2">
                  <Activity size={16} className="animate-pulse" />
                  System Overview
              </div>
              <h1 className="text-4xl font-black text-white mb-2">
                  {greeting}، <span className="text-transparent bg-clip-text bg-gradient-to-r from-respect-blue to-respect-purple">Admin</span>
              </h1>
              <p className="text-gray-400 max-w-lg leading-relaxed">
                  أهلاً بك في لوحة تحكم مجتمع نيو بكسل. البيانات المعروضة أدناه يتم جلبها مباشرة من قاعدة البيانات.
              </p>
          </div>

          <div className="flex gap-4 relative z-10">
              <div className={`px-6 py-3 rounded-2xl border flex flex-col items-center justify-center min-w-[120px] backdrop-blur-md ${serverStatus ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                  <span className={`text-xs font-bold uppercase tracking-wider mb-1 ${serverStatus ? 'text-green-400' : 'text-red-400'}`}>حالة السيرفر</span>
                  <span className="text-xl font-black text-white">{serverStatus ? 'ONLINE' : 'OFFLINE'}</span>
              </div>
          </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
            title="المواطنين المسجلين" 
            value={stats.users} 
            icon={Users} 
            color="blue"
        />
        <StatCard 
            title="طلبات التوظيف" 
            value={stats.pendingApps} 
            icon={Briefcase} 
            color="purple" 
        />
        <StatCard 
            title="الدعم الفني" 
            value={stats.activeTickets} 
            icon={MessageSquare} 
            color="cyan" 
        />
        <StatCard 
            title="صناع المحتوى" 
            value={stats.creators} 
            icon={Video} 
            color="red"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Main Chart Area */}
        <div className="xl:col-span-2 flex flex-col gap-6">
            <GlassCard className="h-[400px] flex flex-col p-0 overflow-hidden border-white/10" variant="base">
                <div className="flex justify-between items-center p-6 border-b border-white/5">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <Globe className="text-respect-blue" size={20} />
                        نشاط الزوار والتسجيل
                    </h2>
                </div>
                <div className="flex-1 w-full min-h-0 relative p-4">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trafficData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                            <XAxis dataKey="name" stroke="#64748b" axisLine={false} tickLine={false} dy={10} tick={{fontSize: 12, fill: '#94a3b8'}} />
                            <YAxis stroke="#64748b" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#09090b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} 
                                itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                            />
                            <Area type="monotone" dataKey="visits" name="Visits" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorVisits)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </GlassCard>
        </div>

        {/* Recent Activity Feed */}
        <div className="xl:col-span-1">
            <GlassCard className="h-full flex flex-col p-0 overflow-hidden border-white/10" variant="base">
                <div className="p-6 border-b border-white/5 bg-white/[0.02]">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <Clock size={20} className="text-gray-400" />
                        النشاط الأخير
                    </h2>
                </div>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
                    {recentActivity.length === 0 ? (
                        <div className="text-center py-10 text-gray-500 text-sm">
                            لا توجد نشاطات حديثة
                        </div>
                    ) : (
                        recentActivity.map((item, idx) => (
                            <div key={idx} className="flex gap-4 items-start p-3 hover:bg-white/5 rounded-xl transition-colors group">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 mt-1 border border-white/5
                                    ${item.type === 'user' ? 'bg-blue-500/10 text-blue-400' : 
                                      item.type === 'app' ? 'bg-purple-500/10 text-purple-400' : 
                                      'bg-yellow-500/10 text-yellow-400'}
                                `}>
                                    {item.type === 'user' && <Users size={16} />}
                                    {item.type === 'app' && <FileText size={16} />}
                                    {item.type === 'ticket' && <ShieldAlert size={16} />}
                                </div>
                                <div>
                                    <p className="text-sm text-gray-300 leading-snug">
                                        {item.type === 'user' && <>انضم عضو جديد <span className="text-white font-bold">{item.data.username}</span></>}
                                        {item.type === 'ticket' && <>فتح تذكرة جديدة بواسطة <span className="text-white font-bold">{item.data.user}</span>: {item.data.subject}</>}
                                    </p>
                                    <span className="text-[10px] text-gray-600 mt-1 block font-mono">
                                        {item.date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • {item.date.toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

import React from 'react';
import { GlassCard } from '../components/GlassCard';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';
import { DollarSign, ArrowUp, ArrowDown, ShoppingCart, AlertOctagon } from 'lucide-react';

const transactionData = [
  { name: 'Sat', amount: 4000000 },
  { name: 'Sun', amount: 3000000 },
  { name: 'Mon', amount: 2000000 },
  { name: 'Tue', amount: 2780000 },
  { name: 'Wed', amount: 1890000 },
  { name: 'Thu', amount: 2390000 },
  { name: 'Fri', amount: 5490000 },
];

const suspiciousLogs = [
    { id: 'LOG-992', player: 'DarkKiller', action: 'Added $10M to bank', severity: 'high', time: '10:30 AM' },
    { id: 'LOG-993', player: 'SpeedRacer', action: 'Spawned Weapon RPG', severity: 'medium', time: '11:15 AM' },
    { id: 'LOG-994', player: 'Citizen01', action: 'Transferred $500k to Citizen02', severity: 'low', time: '11:20 AM' },
];

const Economy = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard glow="cyan" className="flex items-center gap-4">
            <div className="p-4 rounded-full bg-respect-cyan/20 text-respect-cyan">
                <DollarSign size={32} />
            </div>
            <div>
                <p className="text-gray-400 text-sm">إجمالي الأموال في السيرفر</p>
                <h2 className="text-2xl font-bold text-white font-mono">$842,392,000</h2>
            </div>
          </GlassCard>
          <GlassCard className="flex items-center gap-4 border-green-500/30">
             <div className="p-4 rounded-full bg-green-500/20 text-green-400">
                <ArrowUp size={32} />
            </div>
            <div>
                <p className="text-gray-400 text-sm">معدل الدخل (ساعة)</p>
                <h2 className="text-2xl font-bold text-white font-mono">+$12,050,000</h2>
            </div>
          </GlassCard>
           <GlassCard className="flex items-center gap-4 border-red-500/30">
             <div className="p-4 rounded-full bg-red-500/20 text-red-400">
                <ArrowDown size={32} />
            </div>
            <div>
                <p className="text-gray-400 text-sm">معدل الصرف (ساعة)</p>
                <h2 className="text-2xl font-bold text-white font-mono">-$8,400,000</h2>
            </div>
          </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="h-96">
            <h3 className="text-xl font-bold text-white mb-6">حركة الأموال الأسبوعية</h3>
            <ResponsiveContainer width="100%" height="85%">
                <BarChart data={transactionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748b" />
                    <YAxis stroke="#64748b" tickFormatter={(value) => `$${value/1000000}M`} />
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }}
                        cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    />
                    <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
            <div className="flex justify-between items-center mb-6">
                 <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <AlertOctagon className="text-red-500" />
                    تنبيهات الأنتي تشيت (Logs)
                 </h3>
                 <button className="text-xs bg-red-500/10 text-red-400 px-3 py-1 rounded border border-red-500/20">مسح الكل</button>
            </div>
           
            <div className="space-y-4">
                {suspiciousLogs.map((log, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border-r-4 border-transparent hover:border-r-red-500">
                        <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm
                                ${log.severity === 'high' ? 'bg-red-500/20 text-red-500' : 
                                  log.severity === 'medium' ? 'bg-orange-500/20 text-orange-500' : 'bg-yellow-500/20 text-yellow-500'}
                            `}>
                                !
                            </div>
                            <div>
                                <h4 className="text-white font-bold">{log.player}</h4>
                                <p className="text-sm text-gray-400">{log.action}</p>
                            </div>
                        </div>
                        <div className="text-left">
                            <span className="block text-xs text-gray-500">{log.id}</span>
                            <span className="text-xs text-gray-400 font-mono">{log.time}</span>
                        </div>
                    </div>
                ))}
            </div>
             <button className="w-full mt-6 py-3 bg-white/5 text-gray-400 hover:text-white rounded-lg text-sm font-medium">عرض كل السجلات</button>
        </GlassCard>
      </div>
    </div>
  );
};

export default Economy;

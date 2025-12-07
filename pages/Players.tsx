
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Search, Filter, MoreVertical, Shield, CreditCard, Phone, User, Trash2, Ban, AlertTriangle } from 'lucide-react';
import { Player, WebUser } from '../types';
import { api } from '../services/api';

const Players = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [players, setPlayers] = useState<WebUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      const fetchPlayers = async () => {
          try {
              const data = await api.get('users.php');
              if (Array.isArray(data)) {
                  setPlayers(data);
              }
          } catch (e) {
              console.error(e);
          } finally {
              setLoading(false);
          }
      };
      fetchPlayers();
  }, []);

  const filteredPlayers = players.filter(p => 
      p.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (p.email && p.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute right-4 top-3.5 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="بحث عن لاعب..." 
            className="w-full bg-black/30 border border-white/10 rounded-xl py-3 pr-12 pl-4 text-white focus:outline-none focus:border-respect-blue/50 transition-colors placeholder-gray-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/5 transition-all">
                <Filter size={18} />
                <span>فلترة</span>
            </button>
        </div>
      </div>

      {/* Players List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
            <div className="col-span-full text-center py-20 text-gray-500">جاري تحميل البيانات...</div>
        ) : filteredPlayers.length === 0 ? (
            <div className="col-span-full text-center py-20 text-gray-500 bg-[#121217] rounded-2xl border border-dashed border-white/10">
                لا يوجد لاعبين
            </div>
        ) : (
            filteredPlayers.map((player) => (
            <GlassCard key={player.id} className="relative group overflow-hidden" glow={player.status === 'active' ? 'blue' : 'none'}>
                <div className={`absolute top-0 right-0 w-full h-1 ${player.status === 'active' ? 'bg-green-500' : 'bg-red-500'}`} />
                
                <div className="flex flex-col items-center pt-4 mb-6">
                    <div className="relative">
                        <img src={player.avatar || "https://via.placeholder.com/100"} alt={player.username} className="w-20 h-20 rounded-full border-4 border-white/5 object-cover" />
                        <div className={`absolute bottom-0 right-0 w-5 h-5 rounded-full border-4 border-[#0d0f12] ${player.status === 'active' ? 'bg-green-500' : 'bg-red-500'}`} />
                    </div>
                    <h3 className="text-xl font-bold text-white mt-3">{player.username}</h3>
                    <span className="text-sm text-respect-blue bg-respect-blue/10 px-3 py-1 rounded-full mt-1 border border-respect-blue/20">
                        {player.role}
                    </span>
                </div>

                <div className="space-y-3 mb-6">
                    <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                        <span className="text-gray-400 flex items-center gap-2"><Shield size={14} /> الوظيفة</span>
                        <span className="text-white font-medium">{player.job || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                        <span className="text-gray-400 flex items-center gap-2"><CreditCard size={14} /> المحفظة</span>
                        <span className="text-green-400 font-mono font-bold">${player.walletBalance || 0}</span>
                    </div>
                </div>

                <div className="flex gap-2 justify-center">
                    <button className="flex-1 py-2 rounded-lg bg-white/5 text-white hover:bg-white/10 transition-all font-medium text-sm">
                        الملف الكامل
                    </button>
                </div>
            </GlassCard>
            ))
        )}
      </div>
    </div>
  );
};

export default Players;

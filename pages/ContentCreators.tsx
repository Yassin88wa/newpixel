
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Plus, Video, Link as LinkIcon } from 'lucide-react';
import { ContentCreator } from '../types';
import { api } from '../services/api';

const ContentCreators = () => {
  const [creators, setCreators] = useState<ContentCreator[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      api.get('creators.php').then(data => {
          if (Array.isArray(data)) setCreators(data);
          setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Video className="text-respect-purple" /> إدارة صناع المحتوى</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? (
              <div className="col-span-full text-center py-20 text-gray-500">جاري تحميل البيانات...</div>
          ) : creators.length === 0 ? (
              <div className="col-span-full text-center py-20 text-gray-500">لا يوجد صناع محتوى</div>
          ) : (
              creators.map((creator) => (
                  <GlassCard key={creator.id} className="relative group p-6 flex flex-col items-center text-center hover:bg-white/[0.02] border border-white/5 hover:border-respect-purple/30 transition-all">
                      <div className="relative mb-4">
                          <img src={creator.avatar || "https://via.placeholder.com/150"} className="w-20 h-20 rounded-full border-4 border-[#121217] object-cover shadow-2xl relative z-10" />
                      </div>
                      <h3 className="text-lg font-bold text-white mb-1">{creator.name}</h3>
                      <a href={creator.channelUrl} target="_blank" className="text-xs text-gray-500 hover:text-white transition-colors flex items-center gap-1 mb-4">زيارة القناة <LinkIcon size={10} /></a>
                  </GlassCard>
              ))
          )}
      </div>
    </div>
  );
};

export default ContentCreators;

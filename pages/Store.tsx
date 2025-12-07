import React from 'react';
import { GlassCard } from '../components/GlassCard';
import { Crown, Check, Diamond, Gift } from 'lucide-react';
import { VIPPackage } from '../types';

const packages: VIPPackage[] = [
    {
        id: 'vip-gold',
        name: 'Gold VIP',
        price: 25,
        coins: 2500,
        color: 'from-yellow-400 to-yellow-600',
        features: ['راتب إضافي 10%', 'سيارة حصرية (BMW M5)', 'أولوية في الطابور', 'لون اسم ذهبي']
    },
    {
        id: 'vip-platinum',
        name: 'Platinum VIP',
        price: 50,
        coins: 6000,
        color: 'from-gray-300 to-gray-500',
        features: ['راتب إضافي 20%', 'سيارتين حصرية', 'أولوية قصوى', 'بيت مجاني', 'سلاح مخصص']
    },
    {
        id: 'vip-diamond',
        name: 'Diamond King',
        price: 100,
        coins: 15000,
        color: 'from-cyan-400 to-respect-blue',
        features: ['راتب إضافي 50%', 'كراج خاص', 'دخول بدون طابور', 'إنشاء عصابة مجاناً', 'تصميم ملابس خاص']
    }
];

const Store = () => {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
         <h1 className="text-4xl font-bold text-white flex items-center justify-center gap-3">
            <Crown className="text-yellow-400 fill-yellow-400" size={40} />
            متجر نيو بكسل
         </h1>
         <p className="text-gray-400">قم بشراء الرتب والعملات لدعم السيرفر والحصول على ميزات حصرية</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
        {packages.map((pkg) => (
            <div key={pkg.id} className="relative group">
                <div className={`absolute -inset-1 bg-gradient-to-r ${pkg.color} rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200`}></div>
                <GlassCard className="relative h-full flex flex-col items-center text-center border-t border-white/10">
                    <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${pkg.color} flex items-center justify-center mb-6 shadow-lg`}>
                        <Diamond className="text-white" size={30} />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">{pkg.name}</h2>
                    <div className="text-4xl font-bold text-white mb-1">${pkg.price}</div>
                    <span className="text-sm text-gray-400 mb-6">+{pkg.coins} Coins Bonus</span>
                    
                    <ul className="space-y-3 mb-8 w-full px-4">
                        {pkg.features.map((feat, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm text-gray-300 w-full text-right">
                                <span className="bg-green-500/20 text-green-400 rounded-full p-1"><Check size={12} /></span>
                                {feat}
                            </li>
                        ))}
                    </ul>
                    
                    <button className={`mt-auto w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r ${pkg.color} opacity-90 hover:opacity-100 shadow-lg transform hover:-translate-y-1 transition-all`}>
                        شراء الآن
                    </button>
                </GlassCard>
            </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
        <GlassCard>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Gift className="text-respect-purple" />
                استرداد كود (Redeem)
            </h3>
            <div className="flex gap-4">
                <input type="text" placeholder="XXXX-XXXX-XXXX-XXXX" className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-respect-purple/50 font-mono tracking-widest text-center uppercase" />
                <button className="bg-respect-purple hover:bg-purple-600 text-white px-8 rounded-xl font-bold transition-colors">
                    تفعيل
                </button>
            </div>
        </GlassCard>
        
        <GlassCard className="flex items-center justify-between">
            <div>
                <h3 className="text-xl font-bold text-white mb-1">رصيدك الحالي</h3>
                <p className="text-gray-400 text-sm">استخدم الكوينز داخل اللعبة (F1)</p>
            </div>
            <div className="text-right">
                <span className="block text-4xl font-bold text-yellow-400 drop-shadow-lg">1,250</span>
                <span className="text-xs font-bold text-yellow-600 uppercase tracking-widest">Coins</span>
            </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Store;
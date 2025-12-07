import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { Modal } from '../../components/Modal';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../../context/NotificationContext';
import { 
  Crown, Zap, Car, Coins, ShoppingCart, Check, Star, Filter, 
  Package, Search, Sparkles, MessageSquare, PackageX, Gem
} from 'lucide-react';
import { Product } from '../../types';
import { api } from '../../services/api';

const Store = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [products, setProducts] = useState<Product[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [user, setUser] = useState<any>(null);
  const [content, setContent] = useState({ title: 'متجر نيو بكسل', subtitle: '...', badge: 'خصومات' });

  const navigate = useNavigate();
  const { addNotification } = useNotification();

  useEffect(() => {
      // Content
      const savedContent = localStorage.getItem('newpixel_content');
      if (savedContent) {
          const parsed = JSON.parse(savedContent);
          if (parsed.store) setContent(prev => ({...prev, ...parsed.store}));
      }

      // Products from API
      api.get('products.php').then(data => {
          if (Array.isArray(data)) {
              const parsed = data.map((p:any) => ({
                  ...p,
                  features: typeof p.features === 'string' ? JSON.parse(p.features) : p.features
              }));
              setProducts(parsed);
          }
      });

      const storedUser = localStorage.getItem('newpixel_current_user');
      if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  // ... (Categories array & helper functions same as before) ...
  const categories = [
      { id: 'All', label: 'الكل', icon: Filter },
      { id: 'VIP', label: 'باقات VIP', icon: Crown },
      { id: 'Cars', label: 'سيارات حصرية', icon: Car },
      { id: 'Money', label: 'أموال وكوينز', icon: Coins },
      { id: 'Bundles', label: 'حزم التوفير', icon: Package },
  ];

  const filteredProducts = activeCategory === 'All' 
    ? products 
    : products.filter(p => p.category === activeCategory);

  const getColorClasses = (color: string = 'gray') => {
    // ... (Keep existing color logic)
    switch(color) {
      case 'yellow': return { text: 'text-yellow-400', bg: 'bg-yellow-500', glow: 'shadow-[0_0_40px_rgba(234,179,8,0.3)]', border: 'border-yellow-500/30' };
      case 'purple': return { text: 'text-purple-400', bg: 'bg-purple-600', glow: 'shadow-[0_0_40px_rgba(147,51,234,0.3)]', border: 'border-purple-500/30' };
      case 'cyan': return { text: 'text-cyan-400', bg: 'bg-cyan-500', glow: 'shadow-[0_0_40px_rgba(6,182,212,0.3)]', border: 'border-cyan-500/30' };
      default: return { text: 'text-white', bg: 'bg-white', glow: 'shadow-[0_0_40px_rgba(255,255,255,0.1)]', border: 'border-white/10' };
    }
  };

  const handleBuyClick = (product: Product) => {
      setSelectedProduct(product);
      setIsModalOpen(true);
  };

  const redirectToSupport = () => {
      if (!user) {
          addNotification('info', 'يرجى تسجيل الدخول أولاً');
          navigate('/login');
          return;
      }
      navigate('/support');
  };

  return (
    <div className="min-h-screen pb-20 bg-[#050608]">
        {/* ... (Hero section same as before) ... */}
        <div className="relative pt-32 pb-16 overflow-hidden">
          <div className="container mx-auto px-4 text-center relative z-10">
              <h1 className="text-5xl font-black text-white mb-6">{content.title}</h1>
          </div>
        </div>

        <div className="container mx-auto px-4 relative z-20">
            {/* Categories */}
            <div className="sticky top-24 z-30 mb-12 py-4 bg-[#050608]/80 backdrop-blur-xl border-y border-white/5 -mx-4 px-4 flex justify-center">
              <div className="flex flex-wrap justify-center gap-3">
                  {categories.map((cat) => (
                        <button key={cat.id} onClick={() => setActiveCategory(cat.id)} className={`group px-5 py-2.5 rounded-xl font-bold transition-all border ${activeCategory === cat.id ? 'bg-white text-black' : 'bg-[#121217] text-gray-400 border-white/10'}`}>
                            {cat.label}
                        </button>
                  ))}
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {filteredProducts.map((product) => {
                    const style = getColorClasses(product.color || 'gray');
                    return (
                        <div key={product.id} className="group relative bg-[#0d0f12] rounded-[2.5rem] p-1 border border-white/5 hover:border-white/10">
                            <div className="relative z-10 flex flex-col h-full bg-[#121217]/50 rounded-[2.3rem] overflow-hidden">
                                <div className="relative h-64 flex items-center justify-center p-6">
                                    <img src={product.image} alt={product.name} className="w-48 h-48 object-contain" />
                                </div>
                                <div className="p-6 flex flex-col flex-1">
                                    <h3 className="text-xl font-black text-white mb-2">{product.name}</h3>
                                    <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                                        <span className={`text-2xl font-black ${style.text}`}>${product.price}</span>
                                        <button onClick={() => handleBuyClick(product)} className={`w-12 h-12 rounded-2xl flex items-center justify-center ${style.bg} text-white`}><ShoppingCart size={20} /></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>

        {/* Modal */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="شراء المنتج" size="lg">
            {selectedProduct && (
                <div className="space-y-6">
                    <div className="flex items-center gap-4">
                        <img src={selectedProduct.image} className="w-24 h-24 object-contain bg-black/50 rounded-xl" />
                        <div>
                            <h3 className="text-2xl font-bold text-white">{selectedProduct.name}</h3>
                            <p className="text-xl text-green-400 font-bold">${selectedProduct.price}</p>
                        </div>
                    </div>
                    <p className="text-gray-400">لإتمام الشراء، يرجى فتح تذكرة دعم فني.</p>
                    <button onClick={redirectToSupport} className="w-full py-3 bg-white text-black font-bold rounded-xl">تواصل معنا</button>
                </div>
            )}
        </Modal>
    </div>
  );
};

export default Store;
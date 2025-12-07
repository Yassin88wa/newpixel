import React, { useState, useEffect } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Modal } from '../components/Modal';
import { useNotification } from '../context/NotificationContext';
import { Crown, Plus, Edit2, Trash2, UploadCloud, Palette, List, AlertTriangle } from 'lucide-react';
import { Product } from '../types';
import { logToDiscord, EDIT_WEBHOOK_URL, DELETE_WEBHOOK_URL } from '../services/discordLog';
import { api } from '../services/api';

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const [editProduct, setEditProduct] = useState<Partial<Product>>({ 
      name: '', price: 0, category: 'Ranks', status: 'active', stock: 999,
      features: [], color: 'gray', featured: false, image: ''
  });
  
  const [featureInput, setFeatureInput] = useState('');
  const { addNotification } = useNotification();

  const fetchProducts = async () => {
      try {
          const data = await api.get('products.php');
          if (Array.isArray(data)) {
              // Parse features if string
              const parsedData = data.map((p: any) => ({
                  ...p,
                  features: typeof p.features === 'string' ? JSON.parse(p.features) : p.features
              }));
              setProducts(parsedData);
          }
      } catch (e) {
          console.error(e);
      }
  };

  useEffect(() => {
      fetchProducts();
  }, []);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let processedFeatures = editProduct.features || [];
    if (featureInput) {
        processedFeatures = featureInput.split(',').map(f => f.trim()).filter(f => f !== '');
    }

    const productToSave = { ...editProduct, features: processedFeatures };
    const admin = JSON.parse(localStorage.getItem('newpixel_current_user') || '{}');

    try {
        if (editProduct.id) {
            // Update
            await api.put('products.php', productToSave);
            logToDiscord("📦 تعديل منتج", `تعديل: **${productToSave.name}**.`, "warning", [], EDIT_WEBHOOK_URL);
            addNotification('success', 'تم تحديث المنتج بنجاح');
        } else {
            // Create
            await api.post('products.php', productToSave);
            logToDiscord("🛍️ منتج جديد", `إضافة: **${productToSave.name}**.`, "success");
            addNotification('success', 'تم إضافة المنتج بنجاح');
        }
        fetchProducts();
        setIsModalOpen(false);
    } catch (e) {
        addNotification('error', 'حدث خطأ في الحفظ');
    }
  };

  const openModalForCreate = () => {
      setEditProduct({ name: '', price: 0, category: 'Ranks', status: 'active', stock: 999, features: [], color: 'gray', featured: false, image: '' });
      setFeatureInput('');
      setIsModalOpen(true);
  };

  const openModalForEdit = (prod: Product) => {
      setEditProduct(prod);
      setFeatureInput(prod.features ? prod.features.join(', ') : '');
      setIsModalOpen(true);
  };

  const handleDeleteClick = (product: Product) => {
      setProductToDelete(product);
      setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (productToDelete) {
        try {
            await api.delete('products.php', productToDelete.id);
            fetchProducts();
            logToDiscord("🗑️ حذف منتج", `حذف: **${productToDelete.name}**.`, "error", [], DELETE_WEBHOOK_URL);
            addNotification('success', 'تم حذف المنتج');
            setIsDeleteModalOpen(false);
            setProductToDelete(null);
        } catch (e) {
            addNotification('error', 'فشل الحذف');
        }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Crown className="text-yellow-400" size={28} />
            إدارة المنتجات
         </h1>
         <button 
            onClick={openModalForCreate}
            className="bg-respect-blue hover:bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold transition-all shadow-lg shadow-respect-blue/20"
         >
             <Plus size={20} /> إضافة منتج جديد
         </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((prod) => (
            <GlassCard key={prod.id} className="relative group p-0 overflow-hidden border-t border-white/10">
                <div className="h-40 bg-gray-800 relative">
                    <img src={prod.image || 'https://via.placeholder.com/300'} alt={prod.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute top-2 right-2 flex gap-2">
                        {prod.featured && <span className="px-2 py-1 rounded text-[10px] font-bold uppercase bg-yellow-500 text-black">Featured</span>}
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${prod.status === 'active' ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}`}>
                            {prod.status}
                        </span>
                    </div>
                </div>
                
                <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <span className="text-xs text-respect-purple font-bold uppercase tracking-wider">{prod.category}</span>
                            <h2 className="text-xl font-bold text-white">{prod.name}</h2>
                        </div>
                        <span className="text-xl font-bold text-green-400">${prod.price}</span>
                    </div>
                    
                    <div className="flex justify-between text-sm text-gray-400 mt-4 pt-4 border-t border-white/5">
                        <span>المبيعات: <span className="text-white">{prod.sales}</span></span>
                        <span>المخزون: <span className="text-white">{prod.stock > 900 ? '∞' : prod.stock}</span></span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-4">
                        <button 
                            onClick={() => openModalForEdit(prod)}
                            className="flex items-center justify-center gap-2 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors"
                        >
                            <Edit2 size={16} /> تعديل
                        </button>
                        <button 
                            onClick={() => handleDeleteClick(prod)}
                            className="flex items-center justify-center gap-2 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
                        >
                            <Trash2 size={16} /> حذف
                        </button>
                    </div>
                </div>
            </GlassCard>
        ))}
      </div>

      {/* Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editProduct.id ? "تعديل منتج" : "إضافة منتج جديد"}
        size="lg"
      >
        <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-1 md:col-span-2">
                <label className="block text-gray-400 text-sm mb-2">رابط الصورة</label>
                <div className="relative">
                    <input 
                        type="text" 
                        value={editProduct.image}
                        onChange={(e) => setEditProduct({...editProduct, image: e.target.value})}
                        className="w-full bg-black/30 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-respect-blue outline-none" 
                        placeholder="https://..." 
                    />
                    <UploadCloud className="absolute left-3 top-3 text-gray-500" size={20} />
                </div>
            </div>
            
            <div>
                <label className="block text-gray-400 text-sm mb-2">اسم المنتج</label>
                <input 
                    type="text" 
                    value={editProduct.name}
                    onChange={(e) => setEditProduct({...editProduct, name: e.target.value})}
                    className="w-full bg-black/30 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-respect-blue outline-none" 
                    placeholder="مثال: Gold VIP" 
                />
            </div>

            <div>
                <label className="block text-gray-400 text-sm mb-2">السعر ($)</label>
                <input 
                    type="number" 
                    value={editProduct.price}
                    onChange={(e) => setEditProduct({...editProduct, price: Number(e.target.value)})}
                    className="w-full bg-black/30 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-respect-blue outline-none" 
                    placeholder="0.00" 
                />
            </div>

            <div>
                <label className="block text-gray-400 text-sm mb-2">التصنيف</label>
                <select 
                    value={editProduct.category}
                    onChange={(e) => setEditProduct({...editProduct, category: e.target.value})}
                    className="w-full bg-black/30 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-respect-blue outline-none"
                >
                    <option>VIP</option>
                    <option>Cars</option>
                    <option>Money</option>
                    <option>Bundles</option>
                    <option>Services</option>
                </select>
            </div>

            <div>
                <label className="block text-gray-400 text-sm mb-2">المخزون</label>
                <input 
                    type="number" 
                    value={editProduct.stock}
                    onChange={(e) => setEditProduct({...editProduct, stock: Number(e.target.value)})}
                    className="w-full bg-black/30 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-respect-blue outline-none" 
                    placeholder="999" 
                />
            </div>

            {/* New Fields */}
            <div>
                <label className="block text-gray-400 text-sm mb-2 flex items-center gap-2"><Palette size={14} /> اللون (للتصميم)</label>
                <select 
                    value={editProduct.color}
                    onChange={(e) => setEditProduct({...editProduct, color: e.target.value})}
                    className="w-full bg-black/30 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-respect-blue outline-none"
                >
                    <option value="yellow">Yellow (Gold)</option>
                    <option value="gray">Gray (Silver)</option>
                    <option value="cyan">Cyan (Diamond)</option>
                    <option value="blue">Blue</option>
                    <option value="purple">Purple</option>
                    <option value="red">Red</option>
                    <option value="green">Green</option>
                    <option value="orange">Orange</option>
                </select>
            </div>

            <div className="flex items-center pt-8">
                <label className="flex items-center gap-3 cursor-pointer">
                    <input 
                        type="checkbox" 
                        checked={editProduct.featured}
                        onChange={(e) => setEditProduct({...editProduct, featured: e.target.checked})}
                        className="w-5 h-5 rounded border-gray-600 bg-black/30 text-respect-blue focus:ring-0" 
                    />
                    <span className="text-white font-bold">منتج مميز (Featured)</span>
                </label>
            </div>

            <div className="col-span-1 md:col-span-2">
                <label className="block text-gray-400 text-sm mb-2 flex items-center gap-2"><List size={14} /> المميزات (افصل بفاصلة ,)</label>
                <textarea 
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    className="w-full bg-black/30 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-respect-blue outline-none h-24 resize-none" 
                    placeholder="مثال: راتب مضاعف, سيارة حصرية, سلاح مرخص" 
                />
            </div>

            <div className="col-span-1 md:col-span-2 flex gap-3 mt-4">
                <button type="submit" className="flex-1 bg-respect-blue hover:bg-blue-600 text-white font-bold py-3 rounded-xl transition-all">حفظ المنتج</button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 bg-white/5 hover:bg-white/10 text-white font-bold py-3 rounded-xl transition-all">إلغاء</button>
            </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="تأكيد حذف المنتج"
        size="sm"
      >
        <div className="text-center">
            <div className="w-16 h-16 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">هل أنت متأكد؟</h3>
            <p className="text-gray-400 mb-6">أنت على وشك حذف المنتج <span className="text-white font-bold">{productToDelete?.name}</span>. هذا الإجراء لا يمكن التراجع عنه.</p>
            
            <div className="flex gap-3">
                <button onClick={confirmDelete} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl transition-all">حذف المنتج</button>
                <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-3 rounded-xl transition-all">إلغاء</button>
            </div>
        </div>
      </Modal>
    </div>
  );
};

export default Products;
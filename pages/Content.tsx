
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Modal } from '../components/Modal';
import { useNotification } from '../context/NotificationContext';
import { FileText, Eye, Calendar, Plus, Edit3, Trash, Image as ImageIcon, AlertTriangle, Zap, HelpCircle } from 'lucide-react';
import { BlogPost, FAQ } from '../types';
import { logToDiscord, EDIT_WEBHOOK_URL, DELETE_WEBHOOK_URL } from '../services/discordLog';
import { api } from '../services/api';

const Content = () => {
  const [activeTab, setActiveTab] = useState<'posts' | 'faqs'>('posts');
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  
  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editPost, setEditPost] = useState<Partial<BlogPost>>({ title: '', category: 'News', status: 'draft', content: '' });
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<BlogPost | null>(null);

  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);
  const [editFaq, setEditFaq] = useState<Partial<FAQ>>({ question: '', answer: '', category: 'General' });
  const [isDeleteFaqModalOpen, setIsDeleteFaqModalOpen] = useState(false);
  const [faqToDelete, setFaqToDelete] = useState<FAQ | null>(null);

  const { addNotification } = useNotification();

  const fetchData = async () => {
      try {
          const postsData = await api.get('posts.php');
          if (Array.isArray(postsData)) setPosts(postsData);
          
          const faqsData = await api.get('faqs.php');
          if (Array.isArray(faqsData)) setFaqs(faqsData);
      } catch (e) {
          console.error(e);
      }
  };

  useEffect(() => {
      fetchData();
  }, []);

  // --- Post Handlers ---
  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        const admin = JSON.parse(localStorage.getItem('newpixel_current_user') || '{}');
        
        const payload = {
            ...editPost,
            featured: editPost.featured ? 1 : 0, // Ensure boolean is sent as integer for PHP if needed, though API handles it
            author: admin.username || 'Admin'
        };

        if (editPost.id) {
            await api.put('posts.php', payload);
            logToDiscord("📝 تعديل مقال", `تعديل: **${editPost.title}**.`, "warning", [], EDIT_WEBHOOK_URL);
        } else {
            await api.post('posts.php', payload);
            logToDiscord("📰 نشر مقال جديد", `مقال: **${editPost.title}**.`, "success");
        }
        await fetchData(); // Wait for fetch
        addNotification('success', 'تم الحفظ في قاعدة البيانات');
        setIsModalOpen(false);
    } catch (e) {
        addNotification('error', 'فشل الحفظ');
    }
  };

  const confirmDeletePost = async () => {
      if (postToDelete) {
          try {
              await api.delete('posts.php', postToDelete.id);
              await fetchData();
              logToDiscord("🗑️ حذف مقال", `حذف: **${postToDelete.title}**.`, "error", [], DELETE_WEBHOOK_URL);
              addNotification('info', 'تم الحذف');
              setIsDeleteModalOpen(false);
          } catch(e) {
              addNotification('error', 'فشل الحذف');
          }
      }
  };

  // --- FAQ Handlers ---
  const handleSaveFaq = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
          if (editFaq.id) {
              await api.put('faqs.php', editFaq);
          } else {
              await api.post('faqs.php', editFaq);
          }
          await fetchData();
          addNotification('success', 'تم حفظ السؤال');
          setIsFaqModalOpen(false);
      } catch(e) {
          addNotification('error', 'فشل الحفظ');
      }
  };

  const confirmDeleteFaq = async () => {
      if (faqToDelete) {
          try {
              await api.delete('faqs.php', faqToDelete.id);
              await fetchData();
              addNotification('info', 'تم حذف السؤال');
              setIsDeleteFaqModalOpen(false);
          } catch(e) {
              addNotification('error', 'فشل الحذف');
          }
      }
  };

  const getCategoryColor = (cat: string) => {
      switch(cat) {
          case 'News': return 'bg-blue-500/20 text-blue-400 border-blue-500/20';
          case 'Updates': return 'bg-purple-500/20 text-purple-400 border-purple-500/20';
          case 'Events': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/20';
          default: return 'bg-white/10 text-gray-300 border-white/10';
      }
  };

  return (
    <div className="space-y-8">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
         <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <FileText className="text-respect-purple" /> إدارة المحتوى
            </h1>
            <p className="text-gray-400 text-sm mt-1">نشر الأخبار، المقالات، والأسئلة الشائعة</p>
         </div>
         
         <div className="flex bg-[#121217] p-1 rounded-xl border border-white/5">
             <button 
                onClick={() => setActiveTab('posts')}
                className={`px-5 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'posts' ? 'bg-respect-purple text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
             >
                 <Zap size={16} /> الأخبار
             </button>
             <button 
                onClick={() => setActiveTab('faqs')}
                className={`px-5 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'faqs' ? 'bg-respect-blue text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
             >
                 <HelpCircle size={16} /> الأسئلة الشائعة
             </button>
         </div>
      </div>

      {/* ================= POSTS TAB ================= */}
      {activeTab === 'posts' && (
          <div className="animate-fade-in-up">
              <div className="flex justify-end mb-6">
                  <button 
                    onClick={() => {
                        setEditPost({ title: '', category: 'News', status: 'draft', content: '', image: '' });
                        setIsModalOpen(true);
                    }}
                    className="bg-white text-black hover:bg-gray-200 px-6 py-3 rounded-xl flex items-center gap-2 font-bold transition-all shadow-lg hover:-translate-y-1"
                  >
                      <Plus size={20} /> مقال جديد
                  </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {posts.length === 0 ? (
                    <div className="col-span-full text-center py-20 bg-[#121217] rounded-2xl border border-dashed border-white/10">
                        <FileText size={40} className="mx-auto mb-4 text-gray-600" />
                        <p className="text-gray-500">لا توجد مقالات بعد</p>
                    </div>
                ) : (
                    posts.map((post) => (
                        <div key={post.id} className="group bg-[#121217] border border-white/5 hover:border-white/10 rounded-2xl overflow-hidden transition-all hover:-translate-y-1 hover:shadow-2xl flex flex-col h-full">
                            <div className="h-48 relative overflow-hidden bg-black/50">
                                <img src={post.image || `https://picsum.photos/400/200?random=${post.id}`} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100" alt="thumbnail" />
                                <div className="absolute top-3 right-3 flex gap-2">
                                    <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded border backdrop-blur-md ${getCategoryColor(post.category)}`}>
                                        {post.category}
                                    </span>
                                </div>
                            </div>
                            
                            <div className="p-5 flex-1 flex flex-col">
                                <h2 className="text-lg font-bold text-white mb-2 leading-snug group-hover:text-respect-purple transition-colors">{post.title}</h2>
                                <p className="text-sm text-gray-400 line-clamp-2 mb-4 flex-1">{post.content?.substring(0, 100)}...</p>

                                <div className="flex gap-2 pt-4 border-t border-white/5">
                                    <button onClick={() => { setEditPost(post); setIsModalOpen(true); }} className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-bold flex items-center justify-center gap-2">
                                        <Edit3 size={14} /> تعديل
                                    </button>
                                    <button onClick={() => { setPostToDelete(post); setIsDeleteModalOpen(true); }} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg">
                                        <Trash size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
              </div>
          </div>
      )}

      {/* ================= FAQs TAB ================= */}
      {activeTab === 'faqs' && (
          <div className="animate-slide-in">
              <div className="flex justify-end mb-6">
                  <button 
                    onClick={() => {
                        setEditFaq({ question: '', answer: '', category: 'General' });
                        setIsFaqModalOpen(true);
                    }}
                    className="bg-respect-blue hover:bg-blue-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-bold transition-all shadow-lg hover:-translate-y-1"
                  >
                      <Plus size={20} /> إضافة سؤال
                  </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                  {faqs.map((faq) => (
                      <GlassCard key={faq.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-[#121217]">
                          <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                  <span className="text-xs font-bold px-2 py-1 rounded bg-white/5 text-gray-400 border border-white/5 uppercase">{faq.category}</span>
                                  <h3 className="text-lg font-bold text-white">{faq.question}</h3>
                              </div>
                              <p className="text-gray-400 text-sm leading-relaxed">{faq.answer}</p>
                          </div>
                          <div className="flex gap-2 shrink-0">
                              <button onClick={() => { setEditFaq(faq); setIsFaqModalOpen(true); }} className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-lg"><Edit3 size={18} /></button>
                              <button onClick={() => { setFaqToDelete(faq); setIsDeleteFaqModalOpen(true); }} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg"><Trash size={18} /></button>
                          </div>
                      </GlassCard>
                  ))}
              </div>
          </div>
      )}

      {/* Post Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editPost.id ? "تعديل المقال" : "كتابة مقال جديد"} size="lg">
        <form onSubmit={handleSavePost} className="space-y-5">
            <input type="text" value={editPost.title} onChange={(e) => setEditPost({...editPost, title: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:border-respect-purple outline-none" placeholder="العنوان الرئيسي..." />
            <div className="grid grid-cols-2 gap-4">
                <select value={editPost.category} onChange={(e) => setEditPost({...editPost, category: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white"><option value="News">News</option><option value="Updates">Updates</option><option value="Events">Events</option></select>
                <select value={editPost.status} onChange={(e) => setEditPost({...editPost, status: e.target.value as any})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white"><option value="published">Published</option><option value="draft">Draft</option></select>
            </div>
            <input type="text" value={editPost.image || ''} onChange={(e) => setEditPost({...editPost, image: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white" placeholder="رابط الصورة (URL)..." />
            <textarea className="w-full bg-[#09090b] border border-white/10 rounded-xl p-4 text-white focus:border-respect-purple outline-none h-64 resize-none" placeholder="اكتب محتوى المقال هنا..." value={editPost.content || ''} onChange={(e) => setEditPost({...editPost, content: e.target.value})}></textarea>
            <button type="submit" className="w-full bg-respect-purple hover:bg-purple-600 text-white font-bold py-3.5 rounded-xl shadow-lg">حفظ ونشر</button>
        </form>
      </Modal>

      {/* FAQ Modal */}
      <Modal isOpen={isFaqModalOpen} onClose={() => setIsFaqModalOpen(false)} title="سؤال جديد" size="md">
          <form onSubmit={handleSaveFaq} className="space-y-5">
              <input type="text" required value={editFaq.question} onChange={(e) => setEditFaq({...editFaq, question: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white" placeholder="السؤال..." />
              <select value={editFaq.category} onChange={(e) => setEditFaq({...editFaq, category: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white"><option value="General">عام</option><option value="Technical">تقني</option><option value="Billing">دفع</option></select>
              <textarea required className="w-full bg-[#09090b] border border-white/10 rounded-xl p-4 text-white h-40" placeholder="الإجابة..." value={editFaq.answer || ''} onChange={(e) => setEditFaq({...editFaq, answer: e.target.value})}></textarea>
              <button type="submit" className="w-full bg-respect-blue hover:bg-blue-600 text-white font-bold py-3.5 rounded-xl shadow-lg">حفظ</button>
          </form>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="حذف" size="sm">
        <div className="text-center py-4"><h3 className="text-xl font-bold text-white mb-2">تأكيد الحذف</h3><div className="flex gap-3"><button onClick={confirmDeletePost} className="flex-1 bg-red-500 text-white font-bold py-3 rounded-xl">حذف</button><button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 bg-white/10 text-white font-bold py-3 rounded-xl">إلغاء</button></div></div>
      </Modal>
      
      <Modal isOpen={isDeleteFaqModalOpen} onClose={() => setIsDeleteFaqModalOpen(false)} title="حذف" size="sm">
        <div className="text-center py-4"><h3 className="text-xl font-bold text-white mb-2">تأكيد الحذف</h3><div className="flex gap-3"><button onClick={confirmDeleteFaq} className="flex-1 bg-red-500 text-white font-bold py-3 rounded-xl">حذف</button><button onClick={() => setIsDeleteFaqModalOpen(false)} className="flex-1 bg-white/10 text-white font-bold py-3 rounded-xl">إلغاء</button></div></div>
      </Modal>
    </div>
  );
};

export default Content;

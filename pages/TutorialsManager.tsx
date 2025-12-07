import React, { useState, useEffect } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Modal } from '../components/Modal';
import { useNotification } from '../context/NotificationContext';
import { Video, Plus, Edit, Trash2, PlayCircle } from 'lucide-react';
import { Tutorial } from '../types';
import { logToDiscord, EDIT_WEBHOOK_URL, DELETE_WEBHOOK_URL } from '../services/discordLog';
import { api } from '../services/api';

const TutorialsManager = () => {
  const { addNotification } = useNotification();
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<Tutorial | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [tutorialToDelete, setTutorialToDelete] = useState<Tutorial | null>(null);
  const [editingTutorial, setEditingTutorial] = useState<Partial<Tutorial>>({
      title: '', description: '', videoUrl: '', thumbnail: '', category: 'General', date: '', duration: ''
  });

  const fetchTutorials = async () => {
      try {
          const data = await api.get('tutorials.php');
          if (Array.isArray(data)) setTutorials(data);
      } catch(e) {
          console.error(e);
      }
  };

  useEffect(() => { fetchTutorials(); }, []);

  const getYouTubeThumbnail = (url: string) => { const match = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/); return (match && match[2].length === 11) ? `https://img.youtube.com/vi/${match[2]}/maxresdefault.jpg` : ''; };
  const getEmbedUrl = (url: string) => { const match = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/); return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}?autoplay=1` : url; };

  const handleSave = async (e: React.FormEvent) => {
      e.preventDefault();
      const thumbnail = editingTutorial.thumbnail || (editingTutorial.videoUrl ? getYouTubeThumbnail(editingTutorial.videoUrl!) : '');
      const payload = { ...editingTutorial, thumbnail };

      try {
          if (editingTutorial.id) {
              await api.put('tutorials.php', payload);
              logToDiscord("🎬 تعديل شرح", `تعديل: **${editingTutorial.title}**.`, "warning", [], EDIT_WEBHOOK_URL);
          } else {
              await api.post('tutorials.php', { ...payload, date: new Date().toISOString().split('T')[0] });
              logToDiscord("🎥 إضافة شرح جديد", `إضافة: **${editingTutorial.title}**.`, "success");
          }
          fetchTutorials();
          setIsModalOpen(false); 
          addNotification('success', 'تم الحفظ في قاعدة البيانات');
      } catch (e) {
          addNotification('error', 'فشل الحفظ');
      }
  };

  const handleDelete = async () => {
      if (tutorialToDelete) {
          try {
              await api.delete('tutorials.php', tutorialToDelete.id);
              fetchTutorials();
              logToDiscord("🗑️ حذف شرح", `حذف: **${tutorialToDelete.title}**.`, "error", [], DELETE_WEBHOOK_URL);
              setIsDeleteModalOpen(false); 
              addNotification('info', 'تم الحذف');
          } catch(e) {
              addNotification('error', 'فشل الحذف');
          }
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Video className="text-respect-purple" /> إدارة الشروحات</h1>
         <button onClick={() => { setEditingTutorial({ title: '', description: '', videoUrl: '', category: 'General' }); setIsModalOpen(true); }} className="bg-respect-purple hover:bg-purple-600 text-white px-6 py-2.5 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-respect-purple/20"><Plus size={20} /> إضافة</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tutorials.map((tutorial) => (
              <GlassCard key={tutorial.id} className="p-0 border border-white/10 hover:border-respect-purple/50 overflow-hidden group">
                  <div className="h-44 relative cursor-pointer bg-black" onClick={() => { setSelectedVideo(tutorial); setIsPreviewOpen(true); }}>
                      <img src={tutorial.thumbnail} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><PlayCircle size={48} className="text-white drop-shadow-lg" /></div>
                      <span className="absolute top-2 right-2 bg-black/60 text-white text-[10px] font-bold px-2 py-1 rounded backdrop-blur-md">{tutorial.category}</span>
                  </div>
                  <div className="p-4">
                      <h3 className="text-white font-bold mb-1 truncate">{tutorial.title}</h3>
                      <p className="text-gray-400 text-xs mb-4 line-clamp-2 h-8">{tutorial.description}</p>
                      <div className="flex gap-2">
                          <button onClick={() => { setEditingTutorial(tutorial); setIsModalOpen(true); }} className="flex-1 bg-white/5 hover:bg-white/10 text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1"><Edit size={14} /> تعديل</button>
                          <button onClick={() => { setTutorialToDelete(tutorial); setIsDeleteModalOpen(true); }} className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg"><Trash2 size={14} /></button>
                      </div>
                  </div>
              </GlassCard>
          ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="فيديو جديد" size="lg">
          <form onSubmit={handleSave} className="space-y-4">
              <input type="text" required value={editingTutorial.title} onChange={e => setEditingTutorial({...editingTutorial, title: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:border-respect-purple outline-none" placeholder="العنوان" />
              <div className="grid grid-cols-2 gap-4">
                  <select value={editingTutorial.category} onChange={e => setEditingTutorial({...editingTutorial, category: e.target.value as any})} className="bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white outline-none">
                      <option value="General">عام</option><option value="Jobs">وظائف</option><option value="Crim">إجرام</option><option value="Systems">أنظمة</option>
                  </select>
                  <input type="text" value={editingTutorial.duration} onChange={e => setEditingTutorial({...editingTutorial, duration: e.target.value})} className="bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white outline-none" placeholder="المدة (مثال 5:00)" />
              </div>
              <input type="text" required value={editingTutorial.videoUrl} onChange={e => setEditingTutorial({...editingTutorial, videoUrl: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:border-respect-purple outline-none dir-ltr text-left" placeholder="YouTube URL" />
              <textarea required value={editingTutorial.description} onChange={e => setEditingTutorial({...editingTutorial, description: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:border-respect-purple outline-none h-24 resize-none" placeholder="الوصف" />
              <button type="submit" className="w-full bg-respect-purple text-white font-bold py-3.5 rounded-xl shadow-lg mt-2">حفظ في قاعدة البيانات</button>
          </form>
      </Modal>

      <Modal isOpen={isPreviewOpen} onClose={() => setIsPreviewOpen(false)} title="معاينة" size="lg">
          {selectedVideo && <div className="relative pt-[56.25%] bg-black rounded-xl overflow-hidden"><iframe src={getEmbedUrl(selectedVideo.videoUrl)} className="absolute inset-0 w-full h-full" allowFullScreen></iframe></div>}
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="حذف" size="sm">
        <div className="text-center py-4">
            <h3 className="text-white font-bold mb-4">هل أنت متأكد؟</h3>
            <div className="flex gap-3"><button onClick={handleDelete} className="flex-1 bg-red-500 text-white font-bold py-3 rounded-xl">حذف</button><button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 bg-white/10 text-white font-bold py-3 rounded-xl">إلغاء</button></div>
        </div>
      </Modal>
    </div>
  );
};

export default TutorialsManager;
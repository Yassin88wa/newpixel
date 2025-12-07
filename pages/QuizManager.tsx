
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Modal } from '../components/Modal';
import { useNotification } from '../context/NotificationContext';
import { ClipboardList, Plus, Clock, Award, Trash2, Edit, CheckSquare, List, Users, AlertTriangle } from 'lucide-react';
import { Quiz, Question } from '../types';
import { logToDiscord, EDIT_WEBHOOK_URL, DELETE_WEBHOOK_URL } from '../services/discordLog';
import { api } from '../services/api';

const QuizManager = () => {
  const { addNotification } = useNotification();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Partial<Quiz>>({
      title: '',
      role: 'Police',
      timeLimit: 15,
      passingScore: 70,
      questions: []
  });
  
  // Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [quizToDelete, setQuizToDelete] = useState<Quiz | null>(null);

  const [newQuestion, setNewQuestion] = useState<Partial<Question>>({
      text: '',
      type: 'multiple_choice',
      options: ['', '', '', ''],
      correctOption: 0
  });

  const fetchQuizzes = async () => {
      try {
          const data = await api.get('quizzes.php');
          if (Array.isArray(data)) {
              const parsed = data.map((q: any) => ({
                  ...q,
                  // Ensure questions is parsed if it comes as string
                  questions: typeof q.questions === 'string' ? JSON.parse(q.questions) : q.questions
              }));
              setQuizzes(parsed);
          }
      } catch (e) {
          console.error(e);
      }
  };

  useEffect(() => {
      fetchQuizzes();
  }, []);

  const handleSaveQuiz = async (e: React.FormEvent) => {
      e.preventDefault();
      const admin = JSON.parse(localStorage.getItem('newpixel_current_user') || '{}');
      const payload = { ...editingQuiz };
      
      try {
          if (editingQuiz.id) {
              await api.put('quizzes.php', payload);
              logToDiscord(
                  "✏️ تعديل اختبار",
                  `قام **${admin.username || 'Admin'}** بتعديل اختبار: **${editingQuiz.title}**.`,
                  "warning",
                  [
                      { name: "العنوان", value: editingQuiz.title || '', inline: true },
                      { name: "الوظيفة", value: editingQuiz.role || '', inline: true }
                  ],
                  EDIT_WEBHOOK_URL
              );
          } else {
              const newId = Date.now().toString();
              await api.post('quizzes.php', { ...payload, id: newId, isActive: true });
              logToDiscord(
                  "📋 إنشاء اختبار جديد",
                  `تم إنشاء اختبار جديد **${editingQuiz.title}** بواسطة **${admin.username || 'Admin'}**.`,
                  "success"
              );
          }
          fetchQuizzes();
          addNotification('success', 'تم حفظ الاختبار بنجاح');
          setIsModalOpen(false);
      } catch (e) {
          addNotification('error', 'فشل الحفظ');
      }
  };

  const handleDeleteClick = (quiz: Quiz) => {
      setQuizToDelete(quiz);
      setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
      if (quizToDelete) {
          try {
              await api.delete('quizzes.php', quizToDelete.id);
              fetchQuizzes();
              
              const admin = JSON.parse(localStorage.getItem('newpixel_current_user') || '{}');
              logToDiscord(
                  "🗑️ حذف اختبار",
                  `قام **${admin.username || 'Admin'}** بحذف اختبار: **${quizToDelete.title}**.`,
                  "error",
                  [],
                  DELETE_WEBHOOK_URL
              );

              addNotification('info', 'تم حذف الاختبار');
              setIsDeleteModalOpen(false);
              setQuizToDelete(null);
          } catch (e) {
              addNotification('error', 'فشل الحذف');
          }
      }
  };

  const handleAddQuestionToQuiz = () => {
      if (!newQuestion.text) return;
      const q: Question = {
          id: Math.random().toString(),
          text: newQuestion.text,
          type: newQuestion.type as any,
          options: newQuestion.options,
          correctOption: newQuestion.correctOption
      };
      setEditingQuiz({
          ...editingQuiz,
          questions: [...(editingQuiz.questions || []), q]
      });
      setNewQuestion({
          text: '',
          type: 'multiple_choice',
          options: ['', '', '', ''],
          correctOption: 0
      });
  };

  const removeQuestion = (idx: number) => {
      const updated = [...(editingQuiz.questions || [])];
      updated.splice(idx, 1);
      setEditingQuiz({ ...editingQuiz, questions: updated });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <ClipboardList className="text-respect-cyan" />
                إدارة الاختبارات الإلكترونية
            </h1>
            <p className="text-gray-400 text-sm">إنشاء وتعديل أسئلة القبول للوظائف</p>
         </div>
         <button 
            onClick={() => {
                setEditingQuiz({ title: '', role: 'Police', timeLimit: 15, passingScore: 70, questions: [] });
                setIsModalOpen(true);
            }}
            className="bg-respect-cyan hover:bg-cyan-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-bold transition-all shadow-lg shadow-respect-cyan/20"
         >
             <Plus size={20} /> اختبار جديد
         </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz) => (
              <GlassCard key={quiz.id} className="relative group border-t border-white/10" glow={quiz.isActive ? 'cyan' : 'none'}>
                  <div className="absolute top-4 left-4">
                       <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider
                            ${quiz.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}
                       `}>
                           {quiz.isActive ? 'ACTIVE' : 'INACTIVE'}
                       </span>
                  </div>
                  
                  <div className="flex flex-col items-center text-center p-4">
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 text-respect-cyan border border-respect-cyan/30">
                          <CheckSquare size={32} />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-1">{quiz.title}</h3>
                      <span className="text-sm text-gray-400 mb-6">{quiz.role} Department</span>
                      
                      <div className="w-full grid grid-cols-3 gap-2 border-t border-white/10 pt-4 mb-6">
                          <div>
                              <span className="text-xs text-gray-500 flex items-center justify-center gap-1"><List size={10} /> الأسئلة</span>
                              <span className="font-bold text-white">{quiz.questions.length}</span>
                          </div>
                          <div className="border-x border-white/10">
                              <span className="text-xs text-gray-500 flex items-center justify-center gap-1"><Clock size={10} /> الوقت</span>
                              <span className="font-bold text-white">{quiz.timeLimit} د</span>
                          </div>
                          <div>
                              <span className="text-xs text-gray-500 flex items-center justify-center gap-1"><Award size={10} /> النجاح</span>
                              <span className="font-bold text-green-400">{quiz.passingScore}%</span>
                          </div>
                      </div>

                      <div className="w-full flex gap-2">
                          <button 
                            onClick={() => { setEditingQuiz(quiz); setIsModalOpen(true); }}
                            className="flex-1 py-2 bg-white/5 hover:bg-respect-cyan hover:text-white text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                          >
                              <Edit size={16} /> تعديل
                          </button>
                          <button 
                            onClick={() => handleDeleteClick(quiz)}
                            className="py-2 px-3 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 rounded-lg transition-colors"
                          >
                              <Trash2 size={16} />
                          </button>
                      </div>
                  </div>
              </GlassCard>
          ))}
      </div>

      {/* Quiz Editor Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingQuiz.id ? "تعديل الاختبار" : "إنشاء اختبار جديد"}
        size="lg"
      >
        <form onSubmit={handleSaveQuiz} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-1 md:col-span-2">
                    <label className="block text-gray-400 text-sm mb-2">عنوان الاختبار</label>
                    <input 
                        type="text" 
                        required
                        value={editingQuiz.title}
                        onChange={(e) => setEditingQuiz({...editingQuiz, title: e.target.value})}
                        className="w-full bg-black/30 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-respect-cyan outline-none" 
                    />
                </div>
                <div>
                    <label className="block text-gray-400 text-sm mb-2">الوظيفة المخصصة</label>
                    <select 
                        value={editingQuiz.role}
                        onChange={(e) => setEditingQuiz({...editingQuiz, role: e.target.value})}
                        className="w-full bg-black/30 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-respect-cyan outline-none"
                    >
                        <option value="Police">Police</option>
                        <option value="EMS">EMS</option>
                        <option value="Staff">Staff</option>
                        <option value="Mechanic">Mechanic</option>
                    </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-gray-400 text-sm mb-2">الوقت (دقائق)</label>
                        <input 
                            type="number" 
                            value={editingQuiz.timeLimit}
                            onChange={(e) => setEditingQuiz({...editingQuiz, timeLimit: Number(e.target.value)})}
                            className="w-full bg-black/30 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-respect-cyan outline-none" 
                        />
                    </div>
                    <div>
                        <label className="block text-gray-400 text-sm mb-2">درجة النجاح (%)</label>
                        <input 
                            type="number" 
                            value={editingQuiz.passingScore}
                            onChange={(e) => setEditingQuiz({...editingQuiz, passingScore: Number(e.target.value)})}
                            className="w-full bg-black/30 border border-white/10 rounded-lg py-3 px-4 text-white focus:border-respect-cyan outline-none" 
                        />
                    </div>
                </div>
            </div>

            <hr className="border-white/10" />

            {/* Questions List */}
            <div>
                <h4 className="text-white font-bold mb-4 flex items-center justify-between">
                    <span>قائمة الأسئلة ({editingQuiz.questions?.length})</span>
                </h4>
                
                <div className="space-y-3 mb-6 bg-black/20 p-4 rounded-xl max-h-60 overflow-y-auto custom-scrollbar">
                    {editingQuiz.questions?.length === 0 && (
                        <p className="text-center text-gray-500 py-4">لم يتم إضافة أسئلة بعد</p>
                    )}
                    {editingQuiz.questions?.map((q, idx) => (
                        <div key={idx} className="bg-white/5 p-3 rounded-lg flex justify-between items-start group">
                            <div>
                                <p className="text-white font-medium text-sm">
                                    <span className="text-respect-cyan font-bold ml-2">#{idx+1}</span>
                                    {q.text}
                                </p>
                                <span className="text-xs text-gray-500">{q.type === 'multiple_choice' ? 'اختيار من متعدد' : 'سؤال نصي'}</span>
                            </div>
                            <button 
                                type="button"
                                onClick={() => removeQuestion(idx)}
                                className="text-gray-500 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Add New Question Form */}
                <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                    <h5 className="text-sm font-bold text-respect-cyan mb-3">إضافة سؤال جديد</h5>
                    <div className="space-y-3">
                        <input 
                            type="text" 
                            placeholder="نص السؤال..." 
                            className="w-full bg-black/30 border border-white/10 rounded-lg py-2 px-3 text-white text-sm focus:border-respect-cyan outline-none"
                            value={newQuestion.text}
                            onChange={(e) => setNewQuestion({...newQuestion, text: e.target.value})}
                        />
                        
                        <div className="flex gap-4">
                             <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                                 <input 
                                    type="radio" 
                                    name="qType" 
                                    checked={newQuestion.type === 'multiple_choice'} 
                                    onChange={() => setNewQuestion({...newQuestion, type: 'multiple_choice'})}
                                 /> اختيار من متعدد
                             </label>
                             <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                                 <input 
                                    type="radio" 
                                    name="qType" 
                                    checked={newQuestion.type === 'text'} 
                                    onChange={() => setNewQuestion({...newQuestion, type: 'text'})}
                                 /> نصي (مقال)
                             </label>
                        </div>

                        {newQuestion.type === 'multiple_choice' && (
                            <div className="grid grid-cols-2 gap-2 mt-2">
                                {newQuestion.options?.map((opt, idx) => (
                                    <div key={idx} className="flex items-center gap-2">
                                        <input 
                                            type="radio" 
                                            name="correctOpt" 
                                            checked={newQuestion.correctOption === idx}
                                            onChange={() => setNewQuestion({...newQuestion, correctOption: idx})}
                                        />
                                        <input 
                                            type="text" 
                                            placeholder={`الخيار ${idx+1}`} 
                                            className="flex-1 bg-black/30 border border-white/10 rounded-lg py-1.5 px-3 text-white text-xs focus:border-respect-cyan outline-none"
                                            value={opt}
                                            onChange={(e) => {
                                                const newOpts = [...(newQuestion.options || [])];
                                                newOpts[idx] = e.target.value;
                                                setNewQuestion({...newQuestion, options: newOpts});
                                            }}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}

                        <button 
                            type="button" 
                            onClick={handleAddQuestionToQuiz}
                            className="w-full bg-respect-cyan/10 hover:bg-respect-cyan text-respect-cyan hover:text-white py-2 rounded-lg text-sm font-bold transition-colors mt-2"
                        >
                            + إضافة للسؤال للاختبار
                        </button>
                    </div>
                </div>
            </div>

            <div className="pt-4 flex gap-3 border-t border-white/10">
                <button type="submit" className="flex-1 bg-respect-cyan hover:bg-cyan-600 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-cyan-600/20">
                    حفظ الاختبار
                </button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 bg-white/5 hover:bg-white/10 text-white font-bold py-3 rounded-xl transition-all">
                    إلغاء
                </button>
            </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="تأكيد حذف الاختبار"
        size="sm"
      >
        <div className="text-center">
            <div className="w-16 h-16 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">هل أنت متأكد؟</h3>
            <p className="text-gray-400 mb-6">أنت على وشك حذف الاختبار <span className="text-white font-bold">{quizToDelete?.title}</span>. هذا الإجراء لا يمكن التراجع عنه.</p>
            
            <div className="flex gap-3">
                <button onClick={confirmDelete} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl transition-all">حذف الاختبار</button>
                <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-3 rounded-xl transition-all">إلغاء</button>
            </div>
        </div>
      </Modal>
    </div>
  );
};

export default QuizManager;

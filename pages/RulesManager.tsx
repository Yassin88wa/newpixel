import React, { useState, useEffect } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Modal } from '../components/Modal';
import { useNotification } from '../context/NotificationContext';
import { Book, Plus, Edit, Trash2, Gavel, AlertTriangle } from 'lucide-react';
import { Rule } from '../types';
import { logToDiscord, EDIT_WEBHOOK_URL, DELETE_WEBHOOK_URL } from '../services/discordLog';
import { api } from '../services/api';

const RulesManager = () => {
  const { addNotification } = useNotification();
  const [rules, setRules] = useState<Rule[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('All');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<Rule | null>(null);
  const [editingRule, setEditingRule] = useState<Partial<Rule>>({ category: 'General', title: '', desc: '', severity: 'Low', punishment: '', badge: '' });

  const categories = [{ id: 'All', label: 'الكل' }, { id: 'General', label: 'عام' }, { id: 'Roleplay', label: 'رول بلاي' }, { id: 'Criminal', label: 'إجرام' }, { id: 'SafeZones', label: 'مناطق آمنة' }, { id: 'LSPD', label: 'شرطة' }, { id: 'EMS', label: 'صحة' }];

  const fetchRules = async () => {
      try {
          const data = await api.get('rules.php');
          if (Array.isArray(data)) setRules(data);
      } catch (e) {
          console.error("Failed to fetch rules");
      }
  };

  useEffect(() => { fetchRules(); }, []);

  const handleSave = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
          if (editingRule.id) {
              await api.put('rules.php', editingRule);
              logToDiscord("📜 تعديل قانون", `تعديل: **${editingRule.title}**.`, "warning", [], EDIT_WEBHOOK_URL);
          } else {
              await api.post('rules.php', editingRule);
              logToDiscord("⚖️ إضافة قانون", `إضافة: **${editingRule.title}**.`, "success");
          }
          fetchRules();
          setIsModalOpen(false); 
          addNotification('success', 'تم الحفظ في قاعدة البيانات');
      } catch (e) {
          addNotification('error', 'فشل الحفظ');
      }
  };

  const handleDelete = async () => {
      if (ruleToDelete) {
          try {
              await api.delete('rules.php', ruleToDelete.id);
              fetchRules();
              logToDiscord("🗑️ حذف قانون", `حذف: **${ruleToDelete.title}**.`, "error", [], DELETE_WEBHOOK_URL);
              setIsDeleteModalOpen(false); 
              addNotification('info', 'تم الحذف');
          } catch (e) {
              addNotification('error', 'فشل الحذف');
          }
      }
  };

  const filteredRules = activeTab === 'All' ? rules : rules.filter(r => r.category === activeTab);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Book className="text-respect-blue" /> إدارة الدستور</h1>
         <button onClick={() => { setEditingRule({ category: 'General', title: '', desc: '', severity: 'Low', punishment: '' }); setIsModalOpen(true); }} className="bg-respect-blue hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-respect-blue/20"><Plus size={20} /> إضافة</button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map((cat) => (
              <button key={cat.id} onClick={() => setActiveTab(cat.id)} className={`px-4 py-2 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${activeTab === cat.id ? 'bg-respect-blue text-white shadow-lg' : 'bg-white/5 text-gray-400 hover:text-white'}`}>{cat.label}</button>
          ))}
      </div>

      <div className="grid grid-cols-1 gap-3">
          {filteredRules.map((rule) => (
              <GlassCard key={rule.id} className="relative group border-l-4 border-l-white/20 hover:border-l-respect-blue transition-all bg-[#121217] p-5">
                  <div className="flex justify-between items-start gap-4">
                      <div>
                          <div className="flex items-center gap-3 mb-1">
                              <span className="text-xs font-mono text-gray-600">#{rule.id}</span>
                              <h3 className="text-lg font-bold text-white">{rule.title}</h3>
                              {rule.badge && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/10 text-gray-300">{rule.badge}</span>}
                          </div>
                          <p className="text-gray-400 text-sm mb-3">{rule.desc}</p>
                          <div className="flex gap-3">
                              <span className={`text-[10px] font-bold px-2 py-1 rounded border ${rule.severity === 'High' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-green-500/10 text-green-400 border-green-500/20'}`}>{rule.severity} Severity</span>
                              <span className="text-[10px] font-bold px-2 py-1 rounded bg-white/5 text-gray-300 border border-white/5 flex items-center gap-1"><Gavel size={10} /> {rule.punishment}</span>
                          </div>
                      </div>
                      <div className="flex gap-2">
                          <button onClick={() => { setEditingRule(rule); setIsModalOpen(true); }} className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-lg"><Edit size={16} /></button>
                          <button onClick={() => { setRuleToDelete(rule); setIsDeleteModalOpen(true); }} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg"><Trash2 size={16} /></button>
                      </div>
                  </div>
              </GlassCard>
          ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingRule.id ? "تعديل" : "إضافة"} size="lg">
          <form onSubmit={handleSave} className="space-y-4">
              <input type="text" required value={editingRule.title} onChange={e => setEditingRule({...editingRule, title: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:border-respect-blue outline-none" placeholder="عنوان القانون" />
              <div className="grid grid-cols-2 gap-4">
                  <select value={editingRule.category} onChange={e => setEditingRule({...editingRule, category: e.target.value})} className="bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white outline-none"><option value="General">عام</option><option value="Roleplay">رول بلاي</option><option value="Criminal">إجرام</option><option value="SafeZones">مناطق آمنة</option><option value="LSPD">شرطة</option></select>
                  <select value={editingRule.severity} onChange={e => setEditingRule({...editingRule, severity: e.target.value as any})} className="bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white outline-none"><option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option></select>
              </div>
              <textarea required value={editingRule.desc} onChange={e => setEditingRule({...editingRule, desc: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white focus:border-respect-blue outline-none h-24 resize-none" placeholder="الشرح" />
              <input type="text" required value={editingRule.punishment} onChange={e => setEditingRule({...editingRule, punishment: e.target.value})} className="w-full bg-[#09090b] border border-white/10 rounded-xl py-3 px-4 text-white outline-none" placeholder="العقوبة" />
              <button type="submit" className="w-full bg-respect-blue text-white font-bold py-3.5 rounded-xl mt-2 shadow-lg">حفظ في قاعدة البيانات</button>
          </form>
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

export default RulesManager;
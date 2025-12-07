
import React, { useState, useEffect, useRef } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Modal } from '../components/Modal';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, AlertCircle, CheckCircle, Clock, Send, Search, Shield, User, FileImage, ExternalLink, Calendar, Mail, Hash, Paperclip, Play, Tag } from 'lucide-react';
import { Ticket, WebUser } from '../types';
import { logToDiscord, EDIT_WEBHOOK_URL } from '../services/discordLog';
import { api } from '../services/api';

const Tickets = () => {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'open' | 'closed'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState<WebUser[]>([]);
  
  // Modals
  const [isTicketOpen, setIsTicketOpen] = useState(false);
  const [ticketForm, setTicketForm] = useState({ subject: '', category: 'General', message: '' });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchTickets = async () => {
      try {
          const data = await api.get('tickets.php');
          if (Array.isArray(data)) setTickets(data);
      } catch (e) {
          console.error(e);
      }
  };

  useEffect(() => {
      fetchTickets();
      api.get('users.php').then(data => Array.isArray(data) && setUsers(data));
  }, []);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [selectedTicketId, tickets]);

  const selectedTicket = tickets.find(t => t.id === selectedTicketId);
  const ticketUser = selectedTicket ? users.find(u => u.username === selectedTicket.user) : null;

  const filteredTickets = tickets.filter(t => {
      const matchesStatus = filterStatus === 'all' || t.status === filterStatus;
      const matchesSearch = t.subject.toLowerCase().includes(searchTerm.toLowerCase()) || t.user.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesStatus && matchesSearch;
  });

  const handleCloseTicket = async () => {
      if (!selectedTicket) return;
      try {
          await api.put('tickets.php', {
              id: selectedTicket.id,
              status: 'closed',
              messages: selectedTicket.messages
          });
          fetchTickets();
          logToDiscord("🔒 إغلاق تذكرة", `إغلاق التذكرة **#${selectedTicket.id}**.`, "success", [], EDIT_WEBHOOK_URL);
      } catch(e) { console.error(e); }
  };

  const handleReply = async (content: string = replyText, type: 'text' | 'image' | 'video' = 'text') => {
      if (!selectedTicket || !content) return;
      const admin = JSON.parse(localStorage.getItem('newpixel_current_user') || '{}');
      const newMessage = { sender: admin.username || 'Admin', text: content, type: type, time: new Date().toISOString(), isAdmin: true };
      
      const updatedMessages = [...(selectedTicket.messages || []), newMessage];

      try {
          await api.put('tickets.php', {
              id: selectedTicket.id,
              status: 'replied',
              messages: updatedMessages
          });
          fetchTickets();
          if (type === 'text') logToDiscord("💬 رد على تذكرة", `رد على التذكرة **#${selectedTicket.id}**.`, "info", [], EDIT_WEBHOOK_URL);
          setReplyText('');
      } catch (e) { console.error(e); }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onloadend = () => handleReply(reader.result as string, file.type.startsWith('video/') ? 'video' : 'image');
      reader.readAsDataURL(file);
  };

  const renderMessageContent = (msg: any) => {
      if (msg.type === 'image') return <div className="rounded-lg overflow-hidden max-w-sm"><img src={msg.text} alt="attachment" className="w-full h-auto object-cover" /></div>;
      if (msg.type === 'video') return <div className="rounded-lg overflow-hidden max-w-sm"><video src={msg.text} controls className="w-full h-auto" /></div>;
      return <span className="whitespace-pre-wrap">{msg.text}</span>;
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-6 animate-slide-in">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             <div className="bg-[#121217] rounded-xl p-4 border border-white/5 flex justify-between items-center"><div className="flex flex-col"><span className="text-xs text-gray-500 font-bold uppercase">إجمالي</span><span className="text-2xl font-black text-white">{tickets.length}</span></div><MessageSquare className="text-blue-500 opacity-50" /></div>
             <div className="bg-[#121217] rounded-xl p-4 border border-white/5 flex justify-between items-center"><div className="flex flex-col"><span className="text-xs text-gray-500 font-bold uppercase">انتظار</span><span className="text-2xl font-black text-white">{tickets.filter(t => t.status === 'open').length}</span></div><Clock className="text-yellow-500 opacity-50" /></div>
             <div className="bg-[#121217] rounded-xl p-4 border border-white/5 flex justify-between items-center"><div className="flex flex-col"><span className="text-xs text-gray-500 font-bold uppercase">مغلقة</span><span className="text-2xl font-black text-white">{tickets.filter(t => t.status === 'closed').length}</span></div><CheckCircle className="text-green-500 opacity-50" /></div>
             <div className="bg-[#121217] rounded-xl p-4 border border-white/5 flex justify-between items-center"><div className="flex flex-col"><span className="text-xs text-gray-500 font-bold uppercase">هام</span><span className="text-2xl font-black text-white">{tickets.filter(t => t.priority === 'high' && t.status !== 'closed').length}</span></div><AlertCircle className="text-red-500 opacity-50" /></div>
        </div>

        <div className="flex-1 grid grid-cols-12 gap-6 overflow-hidden">
            <div className="col-span-12 lg:col-span-4 flex flex-col gap-4 h-full bg-[#121217] rounded-2xl border border-white/5 p-4">
                <input type="text" placeholder="بحث..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-[#09090b] border border-white/5 rounded-xl py-3 px-4 text-sm text-white focus:border-respect-blue outline-none" />
                <div className="flex bg-[#09090b] p-1 rounded-lg">
                    {['all', 'open', 'closed'].map((status) => ( <button key={status} onClick={() => setFilterStatus(status as any)} className={`flex-1 py-1.5 rounded-md text-xs font-bold capitalize transition-all ${filterStatus === status ? 'bg-respect-blue text-white shadow' : 'text-gray-500 hover:text-white'}`}>{status === 'all' ? 'الكل' : status}</button>))}
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-1">
                    {filteredTickets.map((ticket) => (
                        <div key={ticket.id} onClick={() => setSelectedTicketId(ticket.id)} className={`p-4 rounded-xl cursor-pointer transition-all border ${selectedTicketId === ticket.id ? 'bg-respect-blue/10 border-respect-blue shadow-lg shadow-respect-blue/10' : 'bg-[#09090b] border-white/5 hover:border-white/10'}`}>
                            <div className="flex justify-between items-center mb-1">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${ticket.status === 'open' ? 'bg-green-500/20 text-green-400' : 'bg-gray-800 text-gray-400'}`}>{ticket.status}</span>
                                {ticket.category && <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded text-gray-400 border border-white/5">{ticket.category}</span>}
                            </div>
                            <h4 className="font-bold text-white text-sm mb-1 line-clamp-1">{ticket.subject}</h4>
                            <div className="flex justify-between items-center text-xs text-gray-500"><span>{ticket.user}</span><span>{ticket.lastUpdate}</span></div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="col-span-12 lg:col-span-8 h-full bg-[#121217] rounded-2xl border border-white/5 overflow-hidden flex flex-col relative">
                {selectedTicket ? (
                    <>
                        <div className="p-4 border-b border-white/5 bg-[#18181b] flex justify-between items-center z-10 shadow-sm">
                            <div className="flex items-center gap-4">
                                {ticketUser ? (
                                    <div className="flex items-center gap-3">
                                        <div className="relative"><img src={ticketUser.avatar || "https://via.placeholder.com/150"} alt="user" className="w-10 h-10 rounded-full border border-white/10" /></div>
                                        <div>
                                            <div className="flex items-center gap-2"><h3 className="font-bold text-white text-sm">{selectedTicket.user}</h3>{selectedTicket.category && <span className="text-[10px] bg-respect-purple/10 text-respect-purple px-2 py-0.5 rounded border border-respect-purple/20 font-bold uppercase">{selectedTicket.category}</span>}</div>
                                            <span className="text-[10px] text-gray-500 font-bold uppercase">{ticketUser.role}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div><h3 className="font-bold text-white">{selectedTicket.subject}</h3><p className="text-xs text-gray-400">بواسطة {selectedTicket.user}</p></div>
                                )}
                            </div>
                            <div className="flex items-center gap-2">{selectedTicket.status !== 'closed' && (<button onClick={handleCloseTicket} className="px-4 py-2 bg-red-500/10 text-red-500 rounded-lg text-xs font-bold border border-red-500/20 hover:bg-red-500 hover:text-white transition-all">إغلاق التذكرة</button>)}</div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#09090b] custom-scrollbar">
                            {selectedTicket.messages?.map((msg: any, idx: number) => {
                                 const isAdmin = msg.isAdmin || msg.sender === 'Admin';
                                 return (
                                    <div key={idx} className={`flex w-full ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`flex max-w-[85%] md:max-w-[70%] gap-3 ${isAdmin ? 'flex-row-reverse' : 'flex-row'}`}>
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 self-end mb-1 shadow-lg border border-white/5 ${isAdmin ? 'bg-respect-blue text-white' : 'bg-[#27272a] text-gray-400'}`}>{isAdmin ? <Shield size={14} /> : <User size={14} />}</div>
                                            <div className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'} min-w-0`}>
                                                <div className={`px-4 py-3 text-sm leading-relaxed shadow-lg break-words overflow-hidden w-full ${isAdmin ? 'bg-respect-blue text-white rounded-2xl rounded-br-none' : 'bg-[#18181b] border border-white/10 text-gray-200 rounded-2xl rounded-bl-none'}`}>{renderMessageContent(msg)}</div>
                                                <span className="text-[10px] text-gray-600 mt-1.5 px-1 font-medium">{msg.sender}</span>
                                            </div>
                                        </div>
                                    </div>
                                 );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="p-4 bg-[#121217] border-t border-white/5">
                            <div className="flex gap-2">
                                <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" onChange={handleFileUpload} />
                                <button onClick={() => fileInputRef.current?.click()} className="p-3 bg-white/5 text-gray-400 hover:text-white rounded-xl hover:bg-white/10 transition-all border border-white/5"><Paperclip size={20} /></button>
                                <input type="text" value={replyText} onChange={(e) => setReplyText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleReply()} placeholder="اكتب ردك..." className="flex-1 bg-[#09090b] border border-white/10 rounded-xl px-4 text-white focus:border-respect-blue outline-none transition-all" disabled={selectedTicket.status === 'closed'} />
                                <button onClick={() => handleReply()} disabled={!replyText.trim() || selectedTicket.status === 'closed'} className="p-3 bg-respect-blue text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 transition-all shadow-lg hover:-translate-y-1"><Send size={20} /></button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-500 bg-[#09090b]"><p className="font-bold">اختر تذكرة للبدء</p></div>
                )}
            </div>
        </div>
    </div>
  );
};

export default Tickets;

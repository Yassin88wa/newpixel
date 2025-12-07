
import React, { useState, useEffect } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Modal } from '../components/Modal';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { DollarSign, ShoppingCart, Clock, CheckCircle, XCircle, Printer, Eye } from 'lucide-react';
import { Order } from '../types';
import { api } from '../services/api';

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  useEffect(() => {
      const fetchOrders = async () => {
          const data = await api.get('orders.php');
          if (Array.isArray(data)) setOrders(data);
      };
      fetchOrders();
  }, []);

  const transactionData = [
    { name: 'Sat', amount: 1200 },
    { name: 'Sun', amount: 1800 },
    { name: 'Mon', amount: 2200 },
    { name: 'Tue', amount: 1700 },
    { name: 'Wed', amount: 2800 },
    { name: 'Thu', amount: 3500 },
    { name: 'Fri', amount: 4100 },
  ];

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard glow="cyan" className="flex items-center gap-4">
            <div className="p-4 rounded-full bg-respect-cyan/20 text-respect-cyan">
                <DollarSign size={32} />
            </div>
            <div>
                <p className="text-gray-400 text-sm">إجمالي الإيرادات</p>
                <h2 className="text-2xl font-bold text-white font-mono">${orders.reduce((acc, o) => acc + o.total, 0).toFixed(2)}</h2>
            </div>
          </GlassCard>
          {/* ... Stats ... */}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
            <GlassCard>
                <h3 className="text-xl font-bold text-white mb-6">سجل الطلبات</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-right">
                        <thead>
                            <tr className="text-gray-400 border-b border-white/10">
                                <th className="pb-3 px-2">رقم الطلب</th>
                                <th className="pb-3 px-2">العميل</th>
                                <th className="pb-3 px-2">الإجمالي</th>
                                <th className="pb-3 px-2">الحالة</th>
                                <th className="pb-3 px-2"></th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {orders.length === 0 ? (
                                <tr><td colSpan={5} className="text-center py-4 text-gray-500">لا توجد طلبات</td></tr>
                            ) : (
                                orders.map((order) => (
                                    <tr key={order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                                        <td className="py-4 px-2 font-mono text-respect-blue">#{order.id}</td>
                                        <td className="py-4 px-2 text-white font-bold">{order.customerName}</td>
                                        <td className="py-4 px-2 text-green-400 font-bold font-mono">${order.total.toFixed(2)}</td>
                                        <td className="py-4 px-2">
                                            <span className={`px-2 py-1 rounded text-xs flex items-center gap-1 w-fit
                                                ${order.status === 'completed' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}
                                            `}>
                                                {order.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="py-4 px-2">
                                            <button 
                                                onClick={() => handleViewOrder(order)}
                                                className="p-1.5 rounded bg-white/5 hover:bg-respect-blue text-gray-400 hover:text-white transition-all"
                                            >
                                                <Eye size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default Orders;

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, FileText, DollarSign, Activity, PieChart } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2 } from 'lucide-react';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    monthlyRevenue: [],
    statusDistribution: [],
    topCustomers: [],
    avgInvoiceValue: 0,
    collectionRate: 0
  });

  useEffect(() => {
    calculateAnalytics();
  }, []);

  const calculateAnalytics = async () => {
    try {
      const { data: invoices, error } = await supabase.from('invoices').select('*');
      if (error) throw error;

      if (!invoices?.length) {
        setLoading(false);
        return;
      }

      // Monthly Revenue Trend (Last 6 months)
      const monthlyRevenue = new Array(6).fill(0).map((_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - (5 - i));
        return { 
          month: d.toLocaleString('default', { month: 'short' }), 
          value: 0,
          fullDate: d
        };
      });

      // Top Customers
      const customerRevenue = {};
      
      // Status Counts
      const statusCounts = { paid: 0, unpaid: 0, draft: 0 };

      let totalValue = 0;
      let paidCount = 0;

      invoices.forEach(inv => {
        const date = new Date(inv.date);
        const monthIndex = monthlyRevenue.findIndex(m => 
          m.fullDate.getMonth() === date.getMonth() && 
          m.fullDate.getFullYear() === date.getFullYear()
        );

        if (monthIndex !== -1 && inv.status !== 'draft') {
          monthlyRevenue[monthIndex].value += Number(inv.grand_total || 0);
        }

        if (inv.customer_snapshot?.name) {
          customerRevenue[inv.customer_snapshot.name] = (customerRevenue[inv.customer_snapshot.name] || 0) + Number(inv.grand_total || 0);
        }

        if (statusCounts[inv.status] !== undefined) statusCounts[inv.status]++;
        
        totalValue += Number(inv.grand_total || 0);
        if (inv.status === 'paid') paidCount++;
      });

      const topCustomers = Object.entries(customerRevenue)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([name, value]) => ({ name, value }));

      const avgInvoiceValue = totalValue / invoices.length;
      const collectionRate = (paidCount / invoices.length) * 100;
      
      // Format status distribution for pie chart
      const totalInvoices = invoices.length;
      const statusDistribution = Object.entries(statusCounts).map(([name, count]) => ({
        name,
        percentage: (count / totalInvoices) * 100,
        color: name === 'paid' ? '#22c55e' : name === 'unpaid' ? '#f97316' : '#94a3b8'
      }));

      setData({
        monthlyRevenue,
        statusDistribution,
        topCustomers,
        avgInvoiceValue,
        collectionRate
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-purple-600" /></div>;

  const maxRevenue = Math.max(...data.monthlyRevenue.map(m => m.value), 1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Analytics Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Deep insights into your business performance</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6">
           <div className="flex items-center gap-4 mb-2">
             <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl text-blue-600 dark:text-blue-400">
               <DollarSign className="w-6 h-6" />
             </div>
             <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Avg. Invoice Value</span>
           </div>
           <p className="text-2xl font-bold text-gray-900 dark:text-white">${data.avgInvoiceValue.toFixed(2)}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{delay: 0.1}} className="glass-card rounded-2xl p-6">
           <div className="flex items-center gap-4 mb-2">
             <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl text-green-600 dark:text-green-400">
               <Activity className="w-6 h-6" />
             </div>
             <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Collection Rate</span>
           </div>
           <p className="text-2xl font-bold text-gray-900 dark:text-white">{data.collectionRate.toFixed(1)}%</p>
        </motion.div>

         <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{delay: 0.2}} className="glass-card rounded-2xl p-6">
           <div className="flex items-center gap-4 mb-2">
             <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl text-purple-600 dark:text-purple-400">
               <TrendingUp className="w-6 h-6" />
             </div>
             <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Revenue Trend</span>
           </div>
           <p className="text-sm text-gray-600 dark:text-gray-300">
             {data.monthlyRevenue[data.monthlyRevenue.length-1].value > data.monthlyRevenue[0].value ? 'Trending Up' : 'Stable'}
           </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-600" /> Monthly Revenue
          </h3>
          <div className="h-64 flex items-end justify-between gap-2">
            {data.monthlyRevenue.map((m, i) => (
              <div key={i} className="flex flex-col items-center gap-2 w-full group relative">
                 <div 
                   className="w-full bg-gradient-to-t from-purple-600 to-blue-500 rounded-t-lg opacity-80 group-hover:opacity-100 transition-all"
                   style={{ height: `${(m.value / maxRevenue) * 100}%`, minHeight: '4px' }}
                 ></div>
                 <span className="text-xs text-gray-500">{m.month}</span>
                 {/* Tooltip */}
                 <div className="absolute -top-10 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                   ${m.value.toFixed(0)}
                 </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Status Distribution */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
            <PieChart className="w-5 h-5 text-blue-600" /> Invoice Status
          </h3>
          <div className="flex items-center justify-center h-64">
             {/* Simple CSS Pie Chart Simulation */}
             <div className="relative w-48 h-48 rounded-full overflow-hidden" 
               style={{ 
                 background: `conic-gradient(
                   #22c55e 0% ${data.statusDistribution.find(s=>s.name==='paid')?.percentage || 0}%, 
                   #f97316 ${data.statusDistribution.find(s=>s.name==='paid')?.percentage || 0}% ${(data.statusDistribution.find(s=>s.name==='paid')?.percentage || 0) + (data.statusDistribution.find(s=>s.name==='unpaid')?.percentage || 0)}%,
                   #94a3b8 ${(data.statusDistribution.find(s=>s.name==='paid')?.percentage || 0) + (data.statusDistribution.find(s=>s.name==='unpaid')?.percentage || 0)}% 100%
                 )` 
               }}>
               <div className="absolute inset-0 m-auto w-32 h-32 bg-white dark:bg-gray-900 rounded-full flex items-center justify-center">
                 <span className="text-sm font-medium text-gray-500">Distribution</span>
               </div>
             </div>
             <div className="ml-8 space-y-2">
                {data.statusDistribution.map(status => (
                  <div key={status.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: status.color }}></div>
                    <span className="capitalize text-sm text-gray-700 dark:text-gray-300">{status.name} ({status.percentage.toFixed(1)}%)</span>
                  </div>
                ))}
             </div>
          </div>
        </motion.div>
      </div>

      {/* Top Customers */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6">
         <h3 className="text-lg font-semibold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
           <Users className="w-5 h-5 text-green-600" /> Top Customers by Revenue
         </h3>
         <div className="space-y-4">
           {data.topCustomers.length === 0 && <p className="text-gray-500 text-sm">No data available.</p>}
           {data.topCustomers.map((cust, i) => (
             <div key={i} className="space-y-1">
               <div className="flex justify-between text-sm">
                 <span className="font-medium text-gray-900 dark:text-white">{cust.name}</span>
                 <span className="text-gray-500 dark:text-gray-400">${cust.value.toFixed(2)}</span>
               </div>
               <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                 <motion.div 
                   initial={{ width: 0 }}
                   animate={{ width: `${(cust.value / data.topCustomers[0].value) * 100}%` }}
                   className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                 />
               </div>
             </div>
           ))}
         </div>
      </motion.div>
    </div>
  );
};

export default Analytics;
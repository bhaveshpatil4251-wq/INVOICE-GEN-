import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, DollarSign, FileText, Activity, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('admin-api', {
          body: { action: 'dashboard' }
        });
        if (error) throw error;
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-red-600" /></div>;

  const cards = [
    { title: 'Total Users', value: stats.totalUsers, icon: Users, color: 'bg-blue-500' },
    { title: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, icon: DollarSign, color: 'bg-green-500' },
    { title: 'Pending Invoices', value: stats.pendingInvoices, icon: FileText, color: 'bg-orange-500' },
    { title: 'System Status', value: 'Healthy', icon: Activity, color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">System overview and key metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <div className="flex justify-between items-start">
               <div>
                 <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{card.title}</p>
                 <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{card.value}</h3>
               </div>
               <div className={`p-3 rounded-lg ${card.color} text-white shadow-lg shadow-${card.color}/30`}>
                 <card.icon className="w-5 h-5" />
               </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Recent System Activity</h3>
            <div className="space-y-4">
                {stats.recentActivity.length === 0 ? <p className="text-gray-500">No recent activity.</p> : 
                 stats.recentActivity.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm border-b border-gray-100 dark:border-gray-700 pb-2 last:border-0">
                       <div className={`w-2 h-2 rounded-full ${item.status === 'paid' ? 'bg-green-500' : 'bg-gray-300'}`} />
                       <span className="text-gray-600 dark:text-gray-300">
                         Invoice generated ({item.status})
                       </span>
                       <span className="ml-auto text-gray-400 text-xs">{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                 ))
                }
            </div>
         </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
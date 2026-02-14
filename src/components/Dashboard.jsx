import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, DollarSign, Clock, TrendingUp, Plus, Loader2, Repeat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

const Dashboard = ({ onNewInvoice }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalInvoices: 0,
    totalPaid: 0,
    totalOutstanding: 0,
    thisMonthRevenue: 0,
  });

  useEffect(() => {
    fetchStats();
    checkRecurringInvoices();
  }, []);

  const checkRecurringInvoices = async () => {
      // Simple client-side check for demo purposes. 
      // Realistically this should be a scheduled Edge Function.
      const today = new Date().toISOString().split('T')[0];
      const { data: profiles } = await supabase.from('recurring_invoices').select('*').eq('status', 'active').lte('next_run_date', today);
      
      if (profiles && profiles.length > 0) {
          let generatedCount = 0;
          for (const profile of profiles) {
               // Generate Invoice
               const newInv = {
                   ...profile.template_data,
                   date: today,
                   invoice_number: `INV-REC-${Math.floor(Math.random() * 10000)}`, // Simple random for demo
                   status: 'draft',
                   payment_status: 'unpaid'
               };
               delete newInv.id; 
               delete newInv.created_at;

               await supabase.from('invoices').insert({
                   user_id: profile.user_id,
                   ...newInv
               });

               // Update Profile
               let nextDate = new Date(profile.next_run_date);
               if (profile.frequency === 'weekly') nextDate.setDate(nextDate.getDate() + 7);
               if (profile.frequency === 'monthly') nextDate.setMonth(nextDate.getMonth() + 1);
               if (profile.frequency === 'quarterly') nextDate.setMonth(nextDate.getMonth() + 3);
               if (profile.frequency === 'yearly') nextDate.setFullYear(nextDate.getFullYear() + 1);

               await supabase.from('recurring_invoices').update({
                   last_run_date: today,
                   next_run_date: nextDate.toISOString().split('T')[0]
               }).eq('id', profile.id);
               generatedCount++;
          }
          if (generatedCount > 0) toast({ title: `Generated ${generatedCount} recurring invoices` });
      }
  };

  const fetchStats = async () => {
    try {
      const { data: invoices, error } = await supabase.from('invoices').select('*');
      if (error) throw error;
      
      if (!invoices) {
         setLoading(false);
         return;
      }

      const totalInvoices = invoices.length;
      const totalPaid = invoices
        .filter(inv => inv.payment_status === 'paid')
        .reduce((sum, inv) => sum + (inv.grand_total || 0), 0);
      const totalOutstanding = invoices
        .filter(inv => inv.payment_status === 'unpaid')
        .reduce((sum, inv) => sum + (inv.grand_total || 0), 0);
      
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const thisMonthRevenue = invoices
        .filter(inv => {
          const invDate = new Date(inv.date);
          return inv.payment_status === 'paid' && 
                 invDate.getMonth() === currentMonth && 
                 invDate.getFullYear() === currentYear;
        })
        .reduce((sum, inv) => sum + (inv.grand_total || 0), 0);

      setStats({
        totalInvoices,
        totalPaid,
        totalOutstanding,
        thisMonthRevenue,
      });
    } catch (err) {
      console.error("Failed to fetch stats", err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Invoices',
      value: stats.totalInvoices,
      icon: FileText,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-50 dark:bg-purple-900/30',
    },
    {
      title: 'Total Paid',
      value: `$${stats.totalPaid.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-50 dark:bg-green-900/30',
    },
    {
      title: 'Total Outstanding',
      value: `$${stats.totalOutstanding.toFixed(2)}`,
      icon: Clock,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-50 dark:bg-orange-900/30',
    },
    {
      title: 'This Month Revenue',
      value: `$${stats.thisMonthRevenue.toFixed(2)}`,
      icon: TrendingUp,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-900/30',
    },
  ];

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="animate-spin text-purple-600" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">Overview of your invoice analytics</p>
        </div>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            onClick={onNewInvoice}
            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg hover:shadow-xl transition-all duration-200 gap-2"
          >
            <Plus className="w-4 h-4" />
            New Invoice
          </Button>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4 }}
              className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
              <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{stat.title}</h3>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            </motion.div>
          );
        })}
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800"
        >
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Monthly Revenue</h2>
          <div className="h-64 flex items-center justify-center text-gray-400 dark:text-gray-600 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-lg">
             <p>Revenue charts populate in Analytics tab.</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800"
        >
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Status Overview</h2>
          <div className="h-64 flex items-center justify-center text-gray-400 dark:text-gray-600 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-lg">
             <p>View full breakdown in Analytics.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
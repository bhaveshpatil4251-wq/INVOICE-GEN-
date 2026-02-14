import React, { useEffect, useState } from 'react';
import { Loader2, Search, Filter, CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';

const AdminInvoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    const { data } = await supabase.functions.invoke('admin-api', { body: { action: 'invoices' } });
    setInvoices(data || []);
    setLoading(false);
  };

  const filteredInvoices = invoices.filter(inv => {
      const matchesSearch = inv.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            inv.profiles?.business_name?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || inv.payment_status === filterStatus || inv.status === filterStatus;
      return matchesSearch && matchesStatus;
  });

  if (loading) return <Loader2 className="animate-spin mx-auto mt-12" />;

  return (
    <div className="space-y-6">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
           <h1 className="text-2xl font-bold text-gray-900 dark:text-white">All System Invoices</h1>
           <div className="flex gap-2">
              <select 
                  className="p-2 rounded-lg border bg-white dark:bg-gray-800"
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
              >
                  <option value="all">All Status</option>
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
              </select>
              <input 
                 className="w-64 p-2 rounded-lg border bg-white dark:bg-gray-800" 
                 placeholder="Search invoice # or business..."
                 value={searchTerm}
                 onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
       </div>

       <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border overflow-hidden">
          <table className="w-full text-sm text-left">
             <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                   <th className="p-4">Invoice #</th>
                   <th className="p-4">Business (Owner)</th>
                   <th className="p-4">Customer</th>
                   <th className="p-4">Date</th>
                   <th className="p-4">Status</th>
                   <th className="p-4 text-right">Amount</th>
                </tr>
             </thead>
             <tbody>
                {filteredInvoices.map(inv => (
                   <tr key={inv.id} className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="p-4 font-medium">{inv.invoice_number}</td>
                      <td className="p-4 text-gray-600">{inv.profiles?.business_name || 'Unknown'}</td>
                      <td className="p-4 text-gray-600">{inv.customer_snapshot?.name || 'Unknown'}</td>
                      <td className="p-4 text-gray-500">{new Date(inv.date).toLocaleDateString()}</td>
                      <td className="p-4">
                         <span className={`px-2 py-1 rounded text-xs capitalize border ${
                             inv.payment_status === 'paid' ? 'bg-green-100 border-green-200 text-green-700' : 'bg-yellow-100 border-yellow-200 text-yellow-700'
                         }`}>
                             {inv.payment_status || inv.status}
                         </span>
                      </td>
                      <td className="p-4 text-right font-medium">${(inv.grand_total || 0).toFixed(2)}</td>
                   </tr>
                ))}
             </tbody>
          </table>
       </div>
    </div>
  );
};

export default AdminInvoices;
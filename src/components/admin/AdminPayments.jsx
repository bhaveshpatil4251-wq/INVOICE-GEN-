import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Reusing invoices fetch but filtering for paid
    const fetchPayments = async () => {
      const { data } = await supabase.functions.invoke('admin-api', { body: { action: 'invoices' } });
      setPayments((data || []).filter(i => i.payment_status === 'paid'));
      setLoading(false);
    };
    fetchPayments();
  }, []);

  if (loading) return <Loader2 className="animate-spin mx-auto mt-12" />;

  const totalCollected = payments.reduce((sum, p) => sum + (p.grand_total || 0), 0);

  return (
    <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Payment Management</h1>
        
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-6 rounded-xl">
            <h2 className="text-green-800 dark:text-green-300 font-medium mb-1">Total Collections</h2>
            <p className="text-3xl font-bold text-green-700 dark:text-green-400">${totalCollected.toFixed(2)}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border overflow-hidden">
            <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 dark:bg-gray-700/50">
                    <tr>
                        <th className="p-4">Date Paid</th>
                        <th className="p-4">Invoice</th>
                        <th className="p-4">Method</th>
                        <th className="p-4 text-right">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {payments.map(pay => (
                        <tr key={pay.id} className="border-t dark:border-gray-700">
                            <td className="p-4">{pay.payment_date ? new Date(pay.payment_date).toLocaleDateString() : 'Manual Entry'}</td>
                            <td className="p-4">{pay.invoice_number}</td>
                            <td className="p-4">{pay.payment_method || 'N/A'}</td>
                            <td className="p-4 text-right font-bold">${pay.grand_total.toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  );
};

export default AdminPayments;
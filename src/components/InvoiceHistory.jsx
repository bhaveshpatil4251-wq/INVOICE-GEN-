import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Download, Eye, Filter, Loader2, Trash2, CheckSquare, MoreHorizontal, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { generateInvoicePDF } from '@/lib/pdfGenerator';
import { Checkbox } from '@/components/ui/checkbox';

const InvoiceHistory = ({ onEditInvoice }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filteredInvoices, setFilteredInvoices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [businessProfile, setBusinessProfile] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    if (user) {
      loadInvoices();
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    setBusinessProfile(data);
  };

  const loadInvoices = async () => {
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInvoices(data || []);
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to load invoices" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    filterInvoices();
  }, [searchTerm, statusFilter, invoices]);

  const filterInvoices = () => {
    let filtered = [...invoices];
    if (statusFilter !== 'all') {
      filtered = filtered.filter(inv => inv.payment_status === statusFilter || inv.status === statusFilter);
    }
    if (searchTerm) {
      filtered = filtered.filter(inv => 
        inv.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.customer_snapshot?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredInvoices(filtered);
  };

  const handleSelectAll = (checked) => {
      if (checked) {
          setSelectedIds(filteredInvoices.map(i => i.id));
      } else {
          setSelectedIds([]);
      }
  };

  const handleBulkDelete = async () => {
      if (!window.confirm(`Delete ${selectedIds.length} invoices?`)) return;
      const { error } = await supabase.from('invoices').delete().in('id', selectedIds);
      if (!error) {
          toast({ title: "Deleted successfully" });
          loadInvoices();
          setSelectedIds([]);
      }
  };

  const handleBulkMarkPaid = async () => {
      const { error } = await supabase.from('invoices').update({ payment_status: 'paid', status: 'paid' }).in('id', selectedIds);
      if (!error) {
          toast({ title: "Marked as paid" });
          loadInvoices();
          setSelectedIds([]);
      }
  };

  const handleCopyPortalLink = (invoice) => {
      const link = `${window.location.origin}/portal/${invoice.public_token}`;
      navigator.clipboard.writeText(link);
      toast({ title: "Link Copied", description: "Send this link to your customer." });
  };

  const getStatusBadge = (status) => {
    const styles = {
      paid: 'bg-green-100 text-green-700 border-green-200',
      unpaid: 'bg-red-100 text-red-700 border-red-200',
      partially_paid: 'bg-orange-100 text-orange-700 border-orange-200',
      draft: 'bg-gray-100 text-gray-700 border-gray-200',
    };
    return styles[status] || styles.draft;
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="animate-spin text-purple-600" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Invoice History</h1>
        <p className="text-gray-600 dark:text-gray-400">Manage and track all your invoices</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 mb-6">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
           <div className="flex gap-2 w-full md:w-auto">
               <Search className="w-5 h-5 text-gray-400" />
               <input placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="bg-transparent outline-none" />
           </div>
           <div className="flex gap-2">
               {selectedIds.length > 0 && (
                   <>
                   <Button variant="destructive" size="sm" onClick={handleBulkDelete}><Trash2 className="w-4 h-4 mr-2" /> Delete ({selectedIds.length})</Button>
                   <Button variant="outline" size="sm" onClick={handleBulkMarkPaid}><CheckSquare className="w-4 h-4 mr-2" /> Mark Paid</Button>
                   </>
               )}
               <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="p-2 rounded border dark:bg-gray-800 text-sm">
                   <option value="all">All Status</option>
                   <option value="paid">Paid</option>
                   <option value="unpaid">Unpaid</option>
                   <option value="draft">Draft</option>
               </select>
           </div>
        </div>
      </motion.div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
          <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800/50 text-left text-sm font-medium text-gray-500">
                  <tr>
                      <th className="p-4 w-10"><input type="checkbox" onChange={e => handleSelectAll(e.target.checked)} /></th>
                      <th className="p-4">Invoice #</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                  </tr>
              </thead>
              <tbody>
                  {filteredInvoices.map(inv => (
                      <tr key={inv.id} className="border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                          <td className="p-4"><input type="checkbox" checked={selectedIds.includes(inv.id)} onChange={e => {
                              if (e.target.checked) setSelectedIds([...selectedIds, inv.id]);
                              else setSelectedIds(selectedIds.filter(id => id !== inv.id));
                          }} /></td>
                          <td className="p-4 font-medium">{inv.invoice_number}</td>
                          <td className="p-4">{inv.customer_snapshot?.name}</td>
                          <td className="p-4">{new Date(inv.date).toLocaleDateString()}</td>
                          <td className="p-4">${inv.grand_total.toFixed(2)}</td>
                          <td className="p-4"><span className={`px-2 py-1 rounded text-xs capitalize border ${getStatusBadge(inv.payment_status || inv.status)}`}>{inv.payment_status || inv.status}</span></td>
                          <td className="p-4 text-right flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => handleCopyPortalLink(inv)} title="Copy Portal Link"><Send className="w-4 h-4 text-blue-500" /></Button>
                              <Button variant="ghost" size="icon" onClick={() => onEditInvoice(inv)}><Eye className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" onClick={() => generateInvoicePDF(inv, businessProfile)}><Download className="w-4 h-4" /></Button>
                          </td>
                      </tr>
                  ))}
              </tbody>
          </table>
      </div>
    </div>
  );
};

export default InvoiceHistory;
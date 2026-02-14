import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, FileText, Plus, Loader2, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Quotations = ({ onNewQuote, onEditQuote }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (user) loadQuotes();
  }, [user]);

  const loadQuotes = async () => {
    try {
      const { data, error } = await supabase.from('quotations').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setQuotes(data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleConvertToInvoice = async (quote) => {
     try {
        // Create invoice from quote data
        const { data: invoice, error } = await supabase.from('invoices').insert({
            user_id: user.id,
            customer_id: quote.customer_id,
            invoice_number: `INV-FROM-${quote.quote_number}`,
            date: new Date().toISOString().split('T')[0],
            status: 'draft',
            subtotal: quote.subtotal,
            tax_rate: quote.tax_rate,
            discount_rate: quote.discount_rate,
            shipping: quote.shipping,
            grand_total: quote.grand_total,
            items: quote.items,
            customer_snapshot: quote.customer_snapshot,
            business_snapshot: quote.business_snapshot
        }).select();

        if (error) throw error;
        
        // Update quote status
        await supabase.from('quotations').update({ status: 'accepted' }).eq('id', quote.id);
        
        toast({ title: "Converted to Invoice", description: "Quote accepted and invoice created." });
        loadQuotes();
     } catch (error) {
         toast({ variant: "destructive", title: "Error", description: error.message });
     }
  };

  const filteredQuotes = quotes.filter(q => 
    q.quote_number.toLowerCase().includes(searchTerm.toLowerCase()) || 
    q.customer_snapshot?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
      switch(status) {
          case 'accepted': return 'text-green-600 bg-green-100 dark:bg-green-900/30';
          case 'rejected': return 'text-red-600 bg-red-100 dark:bg-red-900/30';
          default: return 'text-orange-600 bg-orange-100 dark:bg-orange-900/30';
      }
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-purple-600" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Quotations</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your price estimates</p>
        </div>
        <Button onClick={onNewQuote} className="gradient-bg gap-2">
          <Plus className="w-4 h-4" /> New Quote
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-800 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search quotes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white"
          />
        </div>
      </div>

      <div className="grid gap-4">
        {filteredQuotes.length === 0 && <p className="text-center text-gray-500 py-10">No quotations found.</p>}
        {filteredQuotes.map((quote, i) => (
          <motion.div 
            key={quote.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
             <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                   <h3 className="font-bold text-lg text-gray-900 dark:text-white">{quote.quote_number}</h3>
                   <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${getStatusColor(quote.status)}`}>
                       {quote.status}
                   </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Customer: <span className="font-medium text-gray-900 dark:text-white">{quote.customer_snapshot?.name}</span>
                </p>
                <div className="text-sm text-gray-500 mt-1">
                    Date: {quote.date} • Expires: {quote.expiry_date || 'N/A'}
                </div>
             </div>

             <div className="flex items-center gap-6">
                <div className="text-right">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total Value</p>
                    <p className="text-xl font-bold gradient-text">${Number(quote.grand_total).toFixed(2)}</p>
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon"><MoreHorizontal className="w-5 h-5" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEditQuote(quote)}>Edit Quote</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleConvertToInvoice(quote)}>Convert to Invoice</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
             </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Quotations;
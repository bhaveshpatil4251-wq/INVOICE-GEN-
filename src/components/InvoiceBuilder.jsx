import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Trash2, Save, FileDown, Send, Calendar, Loader2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { generateInvoicePDF } from '@/lib/pdfGenerator';
import { Switch } from '@/components/ui/switch';

const InvoiceBuilder = ({ editingInvoice, onBack }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [businessProfile, setBusinessProfile] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState('monthly');

  const [formData, setFormData] = useState({
    invoice_number: '',
    date: new Date().toISOString().split('T')[0],
    due_date: '',
    items: [{ description: '', quantity: 1, price: 0 }],
    subtotal: 0,
    tax_rate: 0,
    discount_rate: 0,
    shipping: 0,
    grand_total: 0,
    status: 'draft',
    payment_status: 'unpaid',
    payment_method: '',
    template: 'standard',
    notes: '',
    customer_snapshot: {},
    business_snapshot: {}
  });

  useEffect(() => {
    const init = async () => {
      if (!user) return;
      const [profileRes, custRes, itemsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('customers').select('*').order('name'),
        supabase.from('items').select('*').order('name')
      ]);

      if (profileRes.data) setBusinessProfile(profileRes.data);
      if (custRes.data) setCustomers(custRes.data);
      if (itemsRes.data) setItems(itemsRes.data);

      if (editingInvoice) {
        setFormData({
          ...editingInvoice,
          items: typeof editingInvoice.items === 'string' ? JSON.parse(editingInvoice.items) : editingInvoice.items
        });
        if (editingInvoice.customer_id) setSelectedCustomerId(editingInvoice.customer_id);
      } else {
        const { count } = await supabase.from('invoices').select('*', { count: 'exact', head: true });
        setFormData(prev => ({
          ...prev,
          invoice_number: `INV-${String((count || 0) + 1).padStart(4, '0')}`,
          business_snapshot: profileRes.data || {}
        }));
      }
    };
    init();
  }, [user, editingInvoice]);

  useEffect(() => {
    const subtotal = formData.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    const taxAmount = (subtotal * formData.tax_rate) / 100;
    const discountAmount = (subtotal * formData.discount_rate) / 100;
    const grand_total = subtotal + taxAmount - discountAmount + parseFloat(formData.shipping || 0);

    setFormData(prev => ({ ...prev, subtotal, grand_total }));
  }, [formData.items, formData.tax_rate, formData.discount_rate, formData.shipping]);

  useEffect(() => {
    if (selectedCustomerId) {
      const customer = customers.find(c => c.id === selectedCustomerId);
      if (customer) {
        setFormData(prev => ({
          ...prev,
          customer_id: customer.id,
          customer_snapshot: customer
        }));
      }
    }
  }, [selectedCustomerId, customers]);

  const handleAddItem = () => {
    setFormData(prev => ({ ...prev, items: [...prev.items, { description: '', quantity: 1, price: 0 }] }));
  };

  const handleRemoveItem = (index) => {
    setFormData(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));
  };

  const saveInvoice = async (status) => {
    if (!user) return;
    setLoading(true);
    try {
      if (isRecurring) {
          // Save as recurring profile
          const { error } = await supabase.from('recurring_invoices').insert({
              user_id: user.id,
              customer_id: selectedCustomerId || null,
              frequency,
              next_run_date: formData.date,
              template_data: formData
          });
          if (error) throw error;
          toast({ title: "Recurring Invoice Scheduled" });
      } else {
          // Save as normal invoice
          const payload = {
            user_id: user.id,
            ...formData,
            status,
            items: formData.items,
            customer_id: selectedCustomerId || null,
            customer_snapshot: formData.customer_snapshot,
            business_snapshot: businessProfile,
          };

          if (editingInvoice?.id) {
            const { error } = await supabase.from('invoices').update(payload).eq('id', editingInvoice.id);
            if (error) throw error;
          } else {
            const { error } = await supabase.from('invoices').insert(payload);
            if (error) throw error;
          }
          toast({ title: `Invoice ${status === 'draft' ? 'Saved' : 'Updated'}` });

          // Send Email Notification if active
          if (status !== 'draft' && formData.customer_snapshot?.email) {
              await supabase.functions.invoke('send-email', {
                  body: { 
                      to: formData.customer_snapshot.email, 
                      subject: `Invoice ${formData.invoice_number}`, 
                      html: `<h1>New Invoice</h1><p>You have received a new invoice for $${formData.grand_total}</p>` 
                  }
              });
              toast({ title: "Email notification sent (Simulated)" });
          }
      }
    } catch (error) {
      toast({ variant: 'destructive', title: "Error", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePDF = async () => {
     try {
         await generateInvoicePDF(formData, businessProfile);
         toast({ title: "Success", description: "PDF downloaded successfully." });
     } catch (e) {
         toast({ variant: "destructive", title: "PDF Error", description: "Failed to generate PDF." });
     }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack} className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back
            </Button>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {editingInvoice ? 'Edit Invoice' : 'New Invoice'}
            </h1>
        </div>
        <div className="flex items-center gap-3">
            <span className="text-sm font-medium">Recurring?</span>
            <Switch checked={isRecurring} onCheckedChange={setIsRecurring} />
        </div>
      </div>

      {isRecurring && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-6 bg-purple-50 dark:bg-purple-900/20 p-4 rounded-xl border border-purple-100 dark:border-purple-800">
              <h3 className="font-semibold mb-2 text-purple-700 dark:text-purple-300">Recurring Schedule</h3>
              <div className="flex gap-4">
                  <select value={frequency} onChange={e => setFrequency(e.target.value)} className="p-2 rounded border">
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="yearly">Yearly</option>
                  </select>
                  <div className="text-sm text-gray-500 self-center">Invoice will be generated automatically on this schedule.</div>
              </div>
          </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Bill To/From */}
          <div className="grid md:grid-cols-2 gap-6">
              <div className="glass-card rounded-2xl p-6">
                 <h2 className="font-semibold mb-2 text-gray-500">From</h2>
                 {businessProfile ? (
                     <div className="text-sm font-medium">
                         <p className="text-lg font-bold">{businessProfile.business_name}</p>
                         <p>{businessProfile.email}</p>
                     </div>
                 ) : <p className="text-red-500">No Business Profile</p>}
              </div>
              <div className="glass-card rounded-2xl p-6">
                <h2 className="font-semibold mb-2 text-gray-500">Bill To</h2>
                <select className="w-full p-2 rounded border dark:bg-gray-800 mb-2" value={selectedCustomerId} onChange={e => setSelectedCustomerId(e.target.value)}>
                    <option value="">Select Customer...</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {formData.customer_snapshot?.email && <p className="text-sm text-gray-500">{formData.customer_snapshot.email}</p>}
              </div>
          </div>

          {/* Items */}
          <div className="glass-card rounded-2xl p-6">
            <h2 className="font-semibold mb-4">Line Items</h2>
            <div className="space-y-3">
              {formData.items.map((item, index) => (
                <div key={index} className="flex flex-wrap md:flex-nowrap gap-2 items-start">
                   <div className="flex-1">
                       <input type="text" value={item.description} onChange={(e) => {
                           const newItems = [...formData.items];
                           newItems[index].description = e.target.value;
                           setFormData({...formData, items: newItems});
                       }} className="w-full p-2 rounded border dark:bg-gray-800" placeholder="Description" />
                   </div>
                   <input type="number" value={item.quantity} onChange={(e) => {
                       const newItems = [...formData.items];
                       newItems[index].quantity = Number(e.target.value);
                       setFormData({...formData, items: newItems});
                   }} className="w-20 p-2 rounded border dark:bg-gray-800" placeholder="Qty" />
                   <input type="number" value={item.price} onChange={(e) => {
                       const newItems = [...formData.items];
                       newItems[index].price = Number(e.target.value);
                       setFormData({...formData, items: newItems});
                   }} className="w-24 p-2 rounded border dark:bg-gray-800" placeholder="Price" />
                   <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(index)} className="text-red-500"><Trash2 className="w-4 h-4" /></Button>
                </div>
              ))}
              <Button variant="outline" onClick={handleAddItem} className="w-full"><Plus className="w-4 h-4 mr-2" /> Add Item</Button>
            </div>
          </div>

          {/* Notes */}
          <div className="glass-card rounded-2xl p-6">
              <h2 className="font-semibold mb-2">Notes / Comments</h2>
              <textarea 
                className="w-full p-3 rounded border dark:bg-gray-800 h-24" 
                placeholder="Additional notes for the customer..." 
                value={formData.notes} 
                onChange={e => setFormData({...formData, notes: e.target.value})}
              />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div>
               <label className="text-sm font-medium">Invoice Template</label>
               <select value={formData.template} onChange={e => setFormData({...formData, template: e.target.value})} className="w-full p-2 rounded border dark:bg-gray-800 mt-1">
                   <option value="standard">Standard (Purple)</option>
                   <option value="minimal">Minimal (B&W)</option>
                   <option value="professional">Professional (Classic)</option>
               </select>
            </div>
            <div>
               <label className="text-sm font-medium">Invoice Number</label>
               <input type="text" value={formData.invoice_number} onChange={e => setFormData({...formData, invoice_number: e.target.value})} className="w-full p-2 rounded border dark:bg-gray-800" />
            </div>
            <div>
               <label className="text-sm font-medium">Date</label>
               <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full p-2 rounded border dark:bg-gray-800" />
            </div>
            <div>
               <label className="text-sm font-medium">Due Date</label>
               <input type="date" value={formData.due_date} onChange={e => setFormData({...formData, due_date: e.target.value})} className="w-full p-2 rounded border dark:bg-gray-800" />
            </div>
            
            {/* Payment Info */}
            <div className="pt-4 border-t">
                <label className="text-sm font-medium">Payment Status</label>
                <select value={formData.payment_status} onChange={e => setFormData({...formData, payment_status: e.target.value})} className="w-full p-2 rounded border dark:bg-gray-800 mt-1 mb-2">
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="partially_paid">Partially Paid</option>
                </select>
                 <label className="text-sm font-medium">Payment Method</label>
                 <input type="text" placeholder="e.g. Bank Transfer" value={formData.payment_method} onChange={e => setFormData({...formData, payment_method: e.target.value})} className="w-full p-2 rounded border dark:bg-gray-800" />
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-2">
              <div className="flex justify-between text-sm"><span>Subtotal</span> <span>${formData.subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between items-center text-sm">
                  <span>Tax %</span>
                  <input type="number" value={formData.tax_rate} onChange={e => setFormData({...formData, tax_rate: Number(e.target.value)})} className="w-16 p-1 text-right rounded border dark:bg-gray-800" />
              </div>
              <div className="flex justify-between items-center text-sm">
                  <span>Shipping</span>
                  <input type="number" value={formData.shipping} onChange={e => setFormData({...formData, shipping: Number(e.target.value)})} className="w-16 p-1 text-right rounded border dark:bg-gray-800" />
              </div>
              <div className="border-t pt-2 flex justify-between font-bold text-lg"><span>Total</span> <span className="text-purple-600">${formData.grand_total.toFixed(2)}</span></div>
          </div>

          <div className="space-y-3">
            {!isRecurring && (
                <>
                <Button onClick={() => saveInvoice('draft')} variant="outline" disabled={loading} className="w-full">Save as Draft</Button>
                <Button onClick={() => saveInvoice('unpaid')} className="w-full gradient-bg">
                     <Send className="w-4 h-4 mr-2" /> Save & Send
                </Button>
                </>
            )}
            {isRecurring && (
                <Button onClick={() => saveInvoice('active')} className="w-full gradient-bg">
                    <Calendar className="w-4 h-4 mr-2" /> Schedule Recurring
                </Button>
            )}
            <Button onClick={handleGeneratePDF} variant="ghost" className="w-full border border-gray-200">
                <FileDown className="w-4 h-4 mr-2" /> Preview PDF
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceBuilder;
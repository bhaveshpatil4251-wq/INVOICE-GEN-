import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Trash2, Save, FileDown, Package, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const QuotationBuilder = ({ editingQuote, onBack }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [businessProfile, setBusinessProfile] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');

  const [formData, setFormData] = useState({
    quote_number: '',
    date: new Date().toISOString().split('T')[0],
    expiry_date: '',
    items: [{ description: '', quantity: 1, price: 0 }],
    subtotal: 0,
    tax_rate: 0,
    discount_rate: 0,
    shipping: 0,
    grand_total: 0,
    status: 'pending',
    customer_snapshot: {},
    business_snapshot: {}
  });

  useEffect(() => {
    const init = async () => {
      if (!user) return;
      
      // Fetch Data
      const [profileRes, custRes, itemsRes] = await Promise.all([
         supabase.from('profiles').select('*').eq('id', user.id).single(),
         supabase.from('customers').select('*').order('name'),
         supabase.from('items').select('*').order('name')
      ]);

      if (profileRes.data) setBusinessProfile(profileRes.data);
      if (custRes.data) setCustomers(custRes.data);
      if (itemsRes.data) setItems(itemsRes.data);

      // Init Form
      if (editingQuote) {
        setFormData({
          ...editingQuote,
          items: typeof editingQuote.items === 'string' ? JSON.parse(editingQuote.items) : editingQuote.items
        });
        if (editingQuote.customer_id) setSelectedCustomerId(editingQuote.customer_id);
      } else {
        const { count } = await supabase.from('quotations').select('*', { count: 'exact', head: true });
        setFormData(prev => ({
          ...prev,
          quote_number: `QT-${String((count || 0) + 1).padStart(4, '0')}`,
          business_snapshot: profileRes.data || {}
        }));
      }
    };
    init();
  }, [user, editingQuote]);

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

  const handleLoadItem = (index, itemId) => {
      const item = items.find(i => i.id === itemId);
      if (!item) return;
      
      const newItems = [...formData.items];
      newItems[index] = { ...newItems[index], description: item.name, price: item.price };
      setFormData(prev => ({ ...prev, items: newItems }));
  };

  const saveQuote = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const payload = {
        user_id: user.id,
        ...formData,
        items: formData.items, // Ensure JSONB
        customer_id: selectedCustomerId || null,
        customer_snapshot: formData.customer_snapshot,
        business_snapshot: businessProfile,
      };

      if (editingQuote?.id) {
        const { error } = await supabase.from('quotations').update(payload).eq('id', editingQuote.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('quotations').insert(payload);
        if (error) throw error;
      }

      toast({ title: "Quote Saved Successfully" });
      onBack();
    } catch (error) {
      toast({ variant: 'destructive', title: "Error", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
       <div className="mb-6">
        <Button variant="ghost" onClick={onBack} className="gap-2 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Quotes
        </Button>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {editingQuote ? 'Edit Quotation' : 'New Quotation'}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 space-y-6">
            {/* Header Info */}
            <div className="glass-card rounded-2xl p-6 grid grid-cols-2 gap-4">
               <div>
                   <label className="block text-sm font-medium mb-1">Quote #</label>
                   <input type="text" value={formData.quote_number} onChange={e => setFormData({...formData, quote_number: e.target.value})} className="w-full p-2 rounded border dark:bg-gray-800" />
               </div>
               <div>
                   <label className="block text-sm font-medium mb-1">Expiry Date</label>
                   <input type="date" value={formData.expiry_date} onChange={e => setFormData({...formData, expiry_date: e.target.value})} className="w-full p-2 rounded border dark:bg-gray-800" />
               </div>
            </div>

            {/* Customer */}
            <div className="glass-card rounded-2xl p-6">
               <h2 className="font-semibold mb-4">Customer</h2>
               <select className="w-full p-2 rounded border dark:bg-gray-800" value={selectedCustomerId} onChange={e => setSelectedCustomerId(e.target.value)}>
                   <option value="">Select Customer...</option>
                   {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
               </select>
            </div>

            {/* Items */}
            <div className="glass-card rounded-2xl p-6">
               <h2 className="font-semibold mb-4">Items</h2>
               <div className="space-y-4">
                   {formData.items.map((item, idx) => (
                       <div key={idx} className="flex flex-wrap md:flex-nowrap gap-2 items-start border-b pb-4 border-gray-100 dark:border-gray-800">
                           <div className="w-full md:w-auto">
                              {/* Item Select Helper */}
                              <select className="w-full p-2 text-xs rounded border mb-1 bg-gray-50 dark:bg-gray-900/50" onChange={(e) => handleLoadItem(idx, e.target.value)}>
                                  <option value="">Load saved item...</option>
                                  {items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                              </select>
                              <input type="text" placeholder="Description" value={item.description} onChange={e => {
                                  const newItems = [...formData.items];
                                  newItems[idx].description = e.target.value;
                                  setFormData({...formData, items: newItems});
                              }} className="w-full p-2 rounded border dark:bg-gray-800" />
                           </div>
                           <input type="number" placeholder="Qty" value={item.quantity} onChange={e => {
                                  const newItems = [...formData.items];
                                  newItems[idx].quantity = Number(e.target.value);
                                  setFormData({...formData, items: newItems});
                              }} className="w-20 p-2 rounded border dark:bg-gray-800" />
                            <input type="number" placeholder="Price" value={item.price} onChange={e => {
                                  const newItems = [...formData.items];
                                  newItems[idx].price = Number(e.target.value);
                                  setFormData({...formData, items: newItems});
                              }} className="w-24 p-2 rounded border dark:bg-gray-800" />
                            <div className="pt-2 w-20 text-right font-medium">${(item.price * item.quantity).toFixed(2)}</div>
                            <Button variant="ghost" size="icon" onClick={() => {
                                setFormData(prev => ({...prev, items: prev.items.filter((_, i) => i !== idx)}));
                            }} className="text-red-500"><Trash2 className="w-4 h-4" /></Button>
                       </div>
                   ))}
                   <Button variant="outline" onClick={handleAddItem} className="w-full"><Plus className="w-4 h-4 mr-2" /> Add Item</Button>
               </div>
            </div>
         </div>

         <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6">
               <h2 className="font-semibold mb-4">Summary</h2>
               <div className="space-y-2 text-sm">
                   <div className="flex justify-between"><span>Subtotal</span> <span>${formData.subtotal.toFixed(2)}</span></div>
                   <div className="flex justify-between items-center">
                       <span>Tax %</span>
                       <input type="number" value={formData.tax_rate} onChange={e => setFormData({...formData, tax_rate: Number(e.target.value)})} className="w-16 p-1 text-right rounded border dark:bg-gray-800" />
                   </div>
                   <div className="flex justify-between items-center">
                       <span>Discount %</span>
                       <input type="number" value={formData.discount_rate} onChange={e => setFormData({...formData, discount_rate: Number(e.target.value)})} className="w-16 p-1 text-right rounded border dark:bg-gray-800" />
                   </div>
                   <div className="flex justify-between font-bold text-lg pt-2 border-t">
                       <span>Total</span>
                       <span className="text-purple-600">${formData.grand_total.toFixed(2)}</span>
                   </div>
               </div>
            </div>
            <Button onClick={saveQuote} disabled={loading} className="w-full gradient-bg h-12 text-lg">
                {loading ? <Loader2 className="animate-spin" /> : 'Save Quote'}
            </Button>
         </div>
      </div>
    </div>
  );
};

export default QuotationBuilder;
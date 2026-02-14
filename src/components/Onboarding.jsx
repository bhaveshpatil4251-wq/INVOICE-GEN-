import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Users, FileText, CheckCircle, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';

const Onboarding = ({ onComplete }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Step Data
  const [profileData, setProfileData] = useState({ business_name: '', email: '', phone: '', address: '' });
  const [customerData, setCustomerData] = useState({ name: '', email: '' });
  
  const totalSteps = 5;

  const handleProfileSubmit = async () => {
     setLoading(true);
     const { error } = await supabase.from('profiles').upsert({ id: user.id, ...profileData });
     setLoading(false);
     if (error) { toast({variant: 'destructive', title: 'Error', description: error.message}); return; }
     setStep(3);
  };

  const handleCustomerSubmit = async () => {
      setLoading(true);
      const { error } = await supabase.from('customers').insert({ user_id: user.id, ...customerData });
      setLoading(false);
      if (error) { toast({variant: 'destructive', title: 'Error', description: error.message}); return; }
      setStep(4);
  };

  const handleFirstInvoice = async () => {
      setLoading(true);
      // Create dummy first invoice
      const { error } = await supabase.from('invoices').insert({
          user_id: user.id,
          invoice_number: 'INV-0001',
          date: new Date().toISOString().split('T')[0],
          status: 'draft',
          grand_total: 0,
          business_snapshot: profileData,
          items: [{ description: 'My First Service', quantity: 1, price: 100 }]
      });
      setLoading(false);
      if (error) { toast({variant: 'destructive', title: 'Error', description: error.message}); return; }
      setStep(5);
  };

  const handleFinish = async () => {
      await supabase.from('profiles').update({ onboarding_completed: true }).eq('id', user.id);
      onComplete(); // Triggers redirect in App.jsx or state update
  };

  const containerVariants = {
      hidden: { opacity: 0, x: 50 },
      visible: { opacity: 1, x: 0, transition: { duration: 0.5 } },
      exit: { opacity: 0, x: -50 }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-black px-4">
      <div className="max-w-lg w-full">
        {/* Progress */}
        <div className="mb-8 flex gap-2 justify-center">
           {[1,2,3,4,5].map(s => (
               <div key={s} className={`h-2 w-8 rounded-full transition-all duration-300 ${s <= step ? 'bg-purple-600' : 'bg-gray-200 dark:bg-gray-800'}`} />
           ))}
        </div>

        <AnimatePresence mode="wait">
            {step === 1 && (
                <motion.div key="step1" variants={containerVariants} initial="hidden" animate="visible" exit="exit" className="glass-card p-8 rounded-3xl text-center">
                    <div className="w-20 h-20 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Sparkles className="w-10 h-10 text-purple-600" />
                    </div>
                    <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Welcome to InvoiceGen!</h1>
                    <p className="text-gray-600 dark:text-gray-400 mb-8">Let's get your professional invoicing set up in less than 2 minutes.</p>
                    <Button onClick={() => setStep(2)} className="w-full gradient-bg h-12 text-lg">Get Started <ArrowRight className="ml-2 w-4 h-4" /></Button>
                </motion.div>
            )}

            {step === 2 && (
                <motion.div key="step2" variants={containerVariants} initial="hidden" animate="visible" exit="exit" className="glass-card p-8 rounded-3xl">
                    <div className="flex items-center gap-3 mb-6">
                        <Building2 className="w-8 h-8 text-purple-600" />
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Business Details</h2>
                    </div>
                    <div className="space-y-4">
                        <input className="w-full p-3 rounded-xl border dark:bg-gray-800 dark:text-white" placeholder="Business Name" value={profileData.business_name} onChange={e => setProfileData({...profileData, business_name: e.target.value})} />
                        <input className="w-full p-3 rounded-xl border dark:bg-gray-800 dark:text-white" placeholder="Email" value={profileData.email} onChange={e => setProfileData({...profileData, email: e.target.value})} />
                        <input className="w-full p-3 rounded-xl border dark:bg-gray-800 dark:text-white" placeholder="Address" value={profileData.address} onChange={e => setProfileData({...profileData, address: e.target.value})} />
                        <Button onClick={handleProfileSubmit} disabled={loading} className="w-full gradient-bg h-12 mt-4">
                            {loading ? <Loader2 className="animate-spin" /> : 'Save & Continue'}
                        </Button>
                    </div>
                </motion.div>
            )}

            {step === 3 && (
                <motion.div key="step3" variants={containerVariants} initial="hidden" animate="visible" exit="exit" className="glass-card p-8 rounded-3xl">
                     <div className="flex items-center gap-3 mb-6">
                        <Users className="w-8 h-8 text-blue-600" />
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Add First Customer</h2>
                    </div>
                    <p className="text-gray-500 mb-4">Who are you invoicing?</p>
                    <div className="space-y-4">
                        <input className="w-full p-3 rounded-xl border dark:bg-gray-800 dark:text-white" placeholder="Customer Name" value={customerData.name} onChange={e => setCustomerData({...customerData, name: e.target.value})} />
                        <input className="w-full p-3 rounded-xl border dark:bg-gray-800 dark:text-white" placeholder="Customer Email" value={customerData.email} onChange={e => setCustomerData({...customerData, email: e.target.value})} />
                        <Button onClick={handleCustomerSubmit} disabled={loading} className="w-full gradient-bg h-12 mt-4">
                            {loading ? <Loader2 className="animate-spin" /> : 'Add Customer'}
                        </Button>
                        <Button variant="ghost" onClick={() => setStep(4)} className="w-full">Skip for now</Button>
                    </div>
                </motion.div>
            )}

             {step === 4 && (
                <motion.div key="step4" variants={containerVariants} initial="hidden" animate="visible" exit="exit" className="glass-card p-8 rounded-3xl text-center">
                    <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FileText className="w-10 h-10 text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Create First Invoice</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-8">We'll generate a draft invoice to get you started.</p>
                    <Button onClick={handleFirstInvoice} disabled={loading} className="w-full gradient-bg h-12">
                         {loading ? <Loader2 className="animate-spin" /> : 'Generate Draft Invoice'}
                    </Button>
                </motion.div>
            )}

             {step === 5 && (
                <motion.div key="step5" variants={containerVariants} initial="hidden" animate="visible" exit="exit" className="glass-card p-8 rounded-3xl text-center">
                    <motion.div 
                        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}
                        className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6"
                    >
                        <CheckCircle className="w-12 h-12 text-green-600" />
                    </motion.div>
                    <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">All Set!</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-8">You are ready to send professional invoices.</p>
                    <Button onClick={handleFinish} className="w-full gradient-bg h-12 text-lg shadow-lg shadow-purple-500/30">
                        Go to Dashboard
                    </Button>
                </motion.div>
            )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Onboarding;
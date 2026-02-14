import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Repeat, Plus, Play, Pause, Trash2, Calendar, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const RecurringInvoices = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchProfiles();
  }, [user]);

  const fetchProfiles = async () => {
    const { data, error } = await supabase.from('recurring_invoices').select('*, customers(name)').order('created_at', { ascending: false });
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      setProfiles(data || []);
    }
    setLoading(false);
  };

  const toggleStatus = async (profile) => {
    const newStatus = profile.status === 'active' ? 'paused' : 'active';
    const { error } = await supabase.from('recurring_invoices').update({ status: newStatus }).eq('id', profile.id);
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: `Profile ${newStatus === 'active' ? 'Resumed' : 'Paused'}` });
      fetchProfiles();
    }
  };

  const deleteProfile = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    const { error } = await supabase.from('recurring_invoices').delete().eq('id', id);
    if (error) {
       toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
       toast({ title: 'Deleted recurring profile' });
       fetchProfiles();
    }
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-purple-600" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Recurring Invoices</h1>
          <p className="text-gray-600 dark:text-gray-400">Automate your billing schedule</p>
        </div>
      </div>

      <div className="grid gap-4">
        {profiles.length === 0 && (
            <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
                <Repeat className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">No recurring profiles</h3>
                <p className="text-gray-500">Create a recurring invoice from the "New Invoice" page.</p>
            </div>
        )}

        {profiles.map((profile) => (
          <motion.div
            key={profile.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-6"
          >
            <div className="flex items-center gap-4 flex-1">
              <div className={`p-3 rounded-full ${profile.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                 <Repeat className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">{profile.customers?.name || 'Unknown Customer'}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                   <span className="capitalize bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">{profile.frequency}</span>
                   <span>• Next Run: {new Date(profile.next_run_date).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
                <Button 
                  variant={profile.status === 'active' ? 'outline' : 'default'} 
                  size="sm"
                  onClick={() => toggleStatus(profile)}
                  className={profile.status === 'active' ? 'text-orange-600 border-orange-200' : 'bg-green-600'}
                >
                   {profile.status === 'active' ? <><Pause className="w-4 h-4 mr-2" /> Pause</> : <><Play className="w-4 h-4 mr-2" /> Resume</>}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => deleteProfile(profile.id)} className="text-red-500 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                </Button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default RecurringInvoices;
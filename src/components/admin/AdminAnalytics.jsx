import React, { useEffect, useState } from 'react';
import { Loader2, TrendingUp } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';

const AdminAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const { data } = await supabase.functions.invoke('admin-api', { body: { action: 'analytics' } });
      setData(data);
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return <Loader2 className="animate-spin mx-auto mt-12" />;

  return (
    <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">System Analytics</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Trend Chart Simulation */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-500" /> Global Revenue Trend
                </h3>
                <div className="h-64 flex items-end justify-between gap-2 px-4">
                    {data.revenueTrends.map((point, i) => (
                        <div key={i} className="flex flex-col items-center gap-2 w-full">
                             <div 
                                className="w-full bg-blue-500 rounded-t opacity-80 hover:opacity-100 transition-opacity"
                                style={{ height: `${Math.min((point.value / 5000) * 100, 100)}%`, minHeight: '4px' }} // Mock max value scaling
                             ></div>
                             <span className="text-xs text-gray-500">{point.date}</span>
                        </div>
                    ))}
                    {data.revenueTrends.length === 0 && <p className="text-gray-500 w-full text-center self-center">Not enough data</p>}
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                 <h3 className="text-lg font-bold mb-4">User Growth</h3>
                 <div className="flex items-center justify-center h-64">
                     <div className="text-center">
                         <p className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{data.userGrowth}</p>
                         <p className="text-gray-500">Total Registered Users</p>
                     </div>
                 </div>
            </div>
        </div>
    </div>
  );
};

export default AdminAnalytics;
import React, { useEffect, useState } from 'react';
import { Loader2, Search, Shield, Ban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const { data } = await supabase.functions.invoke('admin-api', { body: { action: 'users' } });
    setUsers(data || []);
    setLoading(false);
  };

  const filteredUsers = users.filter(u => 
     (u.business_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
     (u.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  if (loading) return <Loader2 className="animate-spin mx-auto mt-12" />;

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
           <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h1>
           <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                 className="w-full pl-9 pr-4 py-2 rounded-lg border bg-white dark:bg-gray-800" 
                 placeholder="Search users..."
                 value={searchTerm}
                 onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
       </div>

       <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border overflow-hidden">
          <table className="w-full text-sm text-left">
             <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                   <th className="p-4">Business / Email</th>
                   <th className="p-4">Role</th>
                   <th className="p-4">Joined</th>
                   <th className="p-4 text-center">Invoices</th>
                   <th className="p-4 text-right">Revenue</th>
                   <th className="p-4 text-right">Actions</th>
                </tr>
             </thead>
             <tbody>
                {filteredUsers.map(user => (
                   <tr key={user.id} className="border-t dark:border-gray-700">
                      <td className="p-4">
                         <div className="font-medium text-gray-900 dark:text-white">{user.business_name || 'Unnamed'}</div>
                         <div className="text-gray-500">{user.email}</div>
                      </td>
                      <td className="p-4">
                         <span className={`px-2 py-1 rounded text-xs ${user.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                            {user.role || 'User'}
                         </span>
                      </td>
                      <td className="p-4 text-gray-500">{new Date(user.created_at || Date.now()).toLocaleDateString()}</td>
                      <td className="p-4 text-center">{user.invoiceCount}</td>
                      <td className="p-4 text-right font-medium text-green-600">${user.totalRevenue.toFixed(2)}</td>
                      <td className="p-4 text-right">
                         <Button variant="ghost" size="sm" className="text-gray-500">Details</Button>
                      </td>
                   </tr>
                ))}
             </tbody>
          </table>
       </div>
    </div>
  );
};

export default AdminUsers;
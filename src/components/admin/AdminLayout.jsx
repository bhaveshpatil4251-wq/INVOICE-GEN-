import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Users, FileText, CreditCard, BarChart2, Settings, LogOut, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

const AdminLayout = ({ currentPage, setCurrentPage, onSignOut, children }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'invoices', label: 'All Invoices', icon: FileText },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'analytics', label: 'System Analytics', icon: BarChart2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 fixed h-full z-10 hidden md:flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-gray-100 dark:border-gray-700">
          <div className="bg-red-600 p-2 rounded-lg text-white">
            <Shield className="w-5 h-5" />
          </div>
          <span className="font-bold text-xl text-gray-900 dark:text-white">Admin Portal</span>
        </div>

        <div className="flex-1 py-6 px-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <Button
                key={item.id}
                variant={isActive ? 'default' : 'ghost'}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full justify-start gap-3 ${isActive ? 'bg-red-600 hover:bg-red-700 text-white' : 'text-gray-600 dark:text-gray-300'}`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Button>
            );
          })}
        </div>

        <div className="p-4 border-t border-gray-100 dark:border-gray-700">
           <Button variant="outline" className="w-full gap-2 text-red-600 border-red-200 hover:bg-red-50" onClick={onSignOut}>
             <LogOut className="w-4 h-4" /> Exit Admin
           </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 md:ml-64 p-8 overflow-y-auto">
        {children}
      </div>
    </div>
  );
};

export default AdminLayout;
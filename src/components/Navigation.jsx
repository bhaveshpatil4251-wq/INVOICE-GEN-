import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, FileText, History, Menu, X, Building2, Users, Moon, Sun, LogOut, Package, PenTool, BarChart2, Repeat, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const Navigation = ({ currentPage, setCurrentPage, isAdmin }) => {
  const { user, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [isDark, setIsDark] = React.useState(false);

  React.useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  if (!user) return null;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
    { id: 'builder', label: 'New Invoice', icon: FileText },
    { id: 'recurring', label: 'Recurring', icon: Repeat },
    { id: 'quotations', label: 'Quotes', icon: PenTool },
    { id: 'history', label: 'History', icon: History },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'items', label: 'Items', icon: Package },
    { id: 'profile', label: 'Profile', icon: Building2 },
  ];

  const handleSignOut = async () => {
    await signOut();
    setMobileMenuOpen(false);
  };

  return (
    <nav className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentPage('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent hidden sm:block">
              InvoiceGen
            </span>
          </div>

          <div className="hidden xl:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <motion.div key={item.id} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant={isActive ? 'default' : 'ghost'}
                    onClick={() => setCurrentPage(item.id)}
                    className={`gap-2 transition-all duration-200 h-9 px-3 ${
                      isActive
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
                        : 'text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm">{item.label}</span>
                  </Button>
                </motion.div>
              );
            })}
            
            <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-2" />
            
            {isAdmin && (
                <Button variant="destructive" size="sm" className="mr-2" onClick={() => setCurrentPage('admin-dashboard')}>
                    <Shield className="w-4 h-4 mr-2" /> Admin
                </Button>
            )}

            <Button variant="ghost" size="icon" onClick={() => setIsDark(!isDark)} className="text-gray-600 dark:text-gray-300">
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>

            <Button variant="ghost" onClick={handleSignOut} size="icon" className="text-red-600 ml-1">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>

          <div className="xl:hidden flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-6 h-6 dark:text-gray-300" /> : <Menu className="w-6 h-6 dark:text-gray-300" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="xl:hidden py-4 space-y-2 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800"
          >
            {isAdmin && (
                <Button 
                    variant="destructive" 
                    className="w-full justify-start gap-2 mb-2" 
                    onClick={() => { setCurrentPage('admin-dashboard'); setMobileMenuOpen(false); }}
                >
                    <Shield className="w-4 h-4" /> Admin Portal
                </Button>
            )}
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <Button
                  key={item.id}
                  variant={isActive ? 'default' : 'ghost'}
                  onClick={() => { setCurrentPage(item.id); setMobileMenuOpen(false); }}
                  className="w-full justify-start gap-2"
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Button>
              );
            })}
          </motion.div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
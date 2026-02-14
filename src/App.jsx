import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Loader2 } from 'lucide-react';

import Dashboard from '@/components/Dashboard';
import InvoiceBuilder from '@/components/InvoiceBuilder';
import InvoiceHistory from '@/components/InvoiceHistory';
import RecurringInvoices from '@/components/RecurringInvoices';
import PublicInvoiceView from '@/components/PublicInvoiceView';
import Customers from '@/components/Customers';
import BusinessProfile from '@/components/BusinessProfile';
import Navigation from '@/components/Navigation';
import Login from '@/components/auth/Login';
import Signup from '@/components/auth/Signup';
import UpdatePassword from '@/components/auth/UpdatePassword';
import Onboarding from '@/components/Onboarding';
import ItemsLibrary from '@/components/ItemsLibrary';
import Quotations from '@/components/Quotations';
import QuotationBuilder from '@/components/QuotationBuilder';
import Analytics from '@/components/Analytics';

// Admin Imports
import AdminLayout from '@/components/admin/AdminLayout';
import AdminDashboard from '@/components/admin/AdminDashboard';
import AdminUsers from '@/components/admin/AdminUsers';
import AdminInvoices from '@/components/admin/AdminInvoices';
import AdminPayments from '@/components/admin/AdminPayments';
import AdminAnalytics from '@/components/admin/AdminAnalytics';
import AdminSettings from '@/components/admin/AdminSettings';

import { Toaster } from '@/components/ui/toaster';
import { AuthProvider, useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';

function AppContent() {
  const { user, loading: authLoading, passwordRecoveryMode } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [authPage, setAuthPage] = useState('login');

  const [editingInvoice, setEditingInvoice] = useState(null);
  const [editingQuote, setEditingQuote] = useState(null);

  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);

  const isPublicPortal = window.location.pathname.startsWith('/portal/');

  useEffect(() => {
    if (user) {
      setCheckingRole(true);

      const checkRoleAndOnboarding = async () => {
        try {
          const { data } = await supabase
            .from('profiles')
            .select('role, onboarding_completed')
            .eq('id', user.id)
            .single();

          if (data) {
            // Check admin role
            if (data.role === 'admin') {
              setIsAdmin(true);
              setCurrentPage('admin-dashboard');
            } else {
              setIsAdmin(false);
              setCurrentPage('dashboard');
            }

            // Check onboarding
            if (!data.onboarding_completed) {
              setNeedsOnboarding(true);
            } else {
              setNeedsOnboarding(false);
            }
          } else {
            // No profile found
            setIsAdmin(false);
            setNeedsOnboarding(true);
          }
        } catch (err) {
          console.error("Error fetching profile:", err);
          setIsAdmin(false);
        } finally {
          setCheckingRole(false);
        }
      };

      checkRoleAndOnboarding();
    } else {
      // Reset when logged out
      setIsAdmin(false);
      setCheckingRole(false);
      setCurrentPage('dashboard');
    }
  }, [user]);

  // Public portal view
  if (isPublicPortal) return <PublicInvoiceView />;

  // While loading or checking role
  if (authLoading || checkingRole)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );

  // Password recovery flow
  if (passwordRecoveryMode) return <UpdatePassword />;

  // Not logged in → show login/signup
  if (!user)
    return authPage === 'signup'
      ? <Signup onNavigate={setAuthPage} />
      : <Login onNavigate={setAuthPage} />;

  // Admin portal
  if (currentPage.startsWith('admin-')) {
    if (!isAdmin)
      return (
        <div className="p-10 text-center text-red-500">
          Access Denied. You are not an admin.
        </div>
      );

    const adminPage = currentPage.replace('admin-', '');

    const renderAdminPage = () => {
      switch (adminPage) {
        case 'dashboard': return <AdminDashboard />;
        case 'users': return <AdminUsers />;
        case 'invoices': return <AdminInvoices />;
        case 'payments': return <AdminPayments />;
        case 'analytics': return <AdminAnalytics />;
        case 'settings': return <AdminSettings />;
        default: return <AdminDashboard />;
      }
    };

    return (
      <AdminLayout
        currentPage={adminPage}
        setCurrentPage={(page) => setCurrentPage(`admin-${page}`)}
      >
        {renderAdminPage()}
      </AdminLayout>
    );
  }

  // Onboarding
  if (needsOnboarding)
    return <Onboarding onComplete={() => setNeedsOnboarding(false)} />;

  // Normal user pages
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNewInvoice={() => setCurrentPage('builder')} />;

      case 'recurring':
        return <RecurringInvoices />;

      case 'analytics':
        return <Analytics />;

      case 'builder':
        return (
          <InvoiceBuilder
            editingInvoice={editingInvoice}
            onBack={() => setCurrentPage('dashboard')}
          />
        );

      case 'quotations':
        return (
          <Quotations
            onNewQuote={() => setCurrentPage('quote-builder')}
            onEditQuote={(q) => {
              setEditingQuote(q);
              setCurrentPage('quote-builder');
            }}
          />
        );

      case 'quote-builder':
        return (
          <QuotationBuilder
            editingQuote={editingQuote}
            onBack={() => setCurrentPage('quotations')}
          />
        );

      case 'history':
        return (
          <InvoiceHistory
            onEditInvoice={(inv) => {
              setEditingInvoice(inv);
              setCurrentPage('builder');
            }}
          />
        );

      case 'customers':
        return <Customers />;

      case 'items':
        return <ItemsLibrary />;

      case 'profile':
        return <BusinessProfile />;

      default:
        return <Dashboard onNewInvoice={() => setCurrentPage('builder')} />;
    }
  };

  return (
    <div className="min-h-screen transition-colors duration-300">
      <Navigation
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        isAdmin={isAdmin}
      />

      <main className="pb-8 min-h-[calc(100vh-64px)]">{renderPage()}</main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Helmet>
        <title>InvoiceGen - Professional Invoicing</title>
      </Helmet>
      <AppContent />
      <Toaster />
    </AuthProvider>
  );
}

export default App;

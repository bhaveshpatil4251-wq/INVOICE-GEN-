import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Loader2, FileText, Shield, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';

const Login = ({ onNavigate }) => {
  const { signIn, signInWithGoogle } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('user');
  
  // Credentials
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [adminFormData, setAdminFormData] = useState({ email: 'saishirsath1407@gmail.com', password: '14112007@Ks' });

  const handleSubmit = async (e, type) => {
    e.preventDefault();
    const data = type === 'admin' ? adminFormData : formData;
    
    if (!data.email || !data.password) {
        toast({
            variant: "destructive",
            title: "Missing Credentials",
            description: "Please enter both email and password.",
        });
        return;
    }
    
    setIsLoading(true);
    const { error } = await signIn(data.email, data.password);
    
    if (error) {
        // Specific feedback for admin login attempts
        if (type === 'admin' && error.message.includes('Invalid login credentials')) {
             toast({
                variant: "destructive",
                title: "Admin Login Failed",
                description: "Account may not exist. Please Sign Up with these credentials first to initialize the admin account.",
            });
        } else {
            toast({
                variant: "destructive",
                title: "Login Failed",
                description: error.message,
            });
        }
    }
    // Redirect logic is handled in App.jsx via auth state change
    setIsLoading(false);
  };

  const handleGoogleLogin = async () => {
    try {
      setIsGoogleLoading(true);
      await signInWithGoogle();
      // Note: signInWithOAuth redirects the browser, so execution might stop here
    } catch (error) {
      console.error("Google Login Error:", error);
      toast({
        variant: "destructive",
        title: "Google Login Failed",
        description: error.message || "An error occurred while connecting to Google.",
      });
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-black px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-800"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg mb-4">
            <FileText className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome Back</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Sign in to manage your invoices</p>
        </div>

        <Tabs defaultValue="user" value={activeTab} onValueChange={setActiveTab} className="w-full mb-6">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="user" className="flex gap-2 items-center">
              <User className="w-4 h-4" /> User
            </TabsTrigger>
            <TabsTrigger value="admin" className="flex gap-2 items-center">
              <Shield className="w-4 h-4" /> Admin
            </TabsTrigger>
          </TabsList>

          <TabsContent value="user">
            <form onSubmit={(e) => handleSubmit(e, 'user')} className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                  <button 
                    type="button"
                    onClick={() => onNavigate('forgot-password')}
                    className="text-xs text-purple-600 hover:text-purple-500 dark:text-purple-400"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:shadow-lg h-11"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
              </Button>
            </form>

             <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-gray-800"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white dark:bg-gray-900 text-gray-500">Or continue with</span>
              </div>
            </div>

            <Button 
              type="button"
              variant="outline"
              onClick={handleGoogleLogin}
              disabled={isGoogleLoading}
              className="w-full h-11 dark:bg-transparent dark:text-white dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {isGoogleLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.26.81-.58z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Sign in with Google
                </div>
              )}
            </Button>
          </TabsContent>

          <TabsContent value="admin">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900 rounded-lg p-4 mb-4">
              <h3 className="text-sm font-semibold text-red-800 dark:text-red-300 mb-1 flex items-center gap-2">
                <Shield className="w-4 h-4" /> Admin Access
              </h3>
              <p className="text-xs text-red-600 dark:text-red-400">
                Email: <span className="font-mono bg-red-100 dark:bg-red-900 px-1 rounded">saishirsath1407@gmail.com</span><br/>
                Password: <span className="font-mono bg-red-100 dark:bg-red-900 px-1 rounded mt-1 inline-block">14112007@Ks</span>
              </p>
            </div>

            <form onSubmit={(e) => handleSubmit(e, 'admin')} className="space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Admin Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    required
                    value={adminFormData.email}
                    onChange={(e) => setAdminFormData({ ...adminFormData, email: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white"
                    placeholder="admin@example.com"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    required
                    value={adminFormData.password}
                    onChange={(e) => setAdminFormData({ ...adminFormData, password: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-red-600 to-orange-600 text-white hover:shadow-lg h-11"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Login to Admin Portal'}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <div className="mt-6 text-center text-sm">
          <span className="text-gray-600 dark:text-gray-400">Don't have an account? </span>
          <button 
            onClick={() => onNavigate('signup')}
            className="font-medium text-purple-600 hover:text-purple-500 dark:text-purple-400"
          >
            Sign up
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/customSupabaseClient';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [passwordRecoveryMode, setPasswordRecoveryMode] = useState(false);

  useEffect(() => {
    // Check active sessions and sets the user
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getSession();

    // Listen for changes on auth state (sign in, sign out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);

      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecoveryMode(true);
      } else if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        setPasswordRecoveryMode(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email, password, data) => {
    return supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          ...data,
          // Ensure these fields are present for profile creation triggers
          full_name: data?.business_name || email.split('@')[0],
        }
      }
    });
  };

  const signIn = (email, password) => {
    return supabase.auth.signInWithPassword({ email, password });
  };

  const signInWithGoogle = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
        redirectTo: window.location.origin, // Redirect back to the current domain
      },
    });
    if (error) throw error;
    return data;
  };

  const signOut = () => {
    return supabase.auth.signOut();
  };

  const resetPassword = (email) => {
    return supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    });
  };

  const updatePassword = (newPassword) => {
    return supabase.auth.updateUser({ password: newPassword });
  };

  const value = {
    user,
    loading,
    signUp,
    signIn,
    signInWithGoogle, // Export the Google sign-in function
    signOut,
    resetPassword,
    updatePassword,
    passwordRecoveryMode,
    setPasswordRecoveryMode
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
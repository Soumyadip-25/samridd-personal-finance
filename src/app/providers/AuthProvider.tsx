import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getCurrentUser,
  isSupabaseConfigured,
  listFinancialProfiles,
  signOutAccount,
  subscribeToAuthChanges,
} from '@/features/auth/api/authApi';
import type { AuthUser, FinancialProfile } from '@/features/auth/types';

interface AuthContextValue {
  user: AuthUser | null;
  profiles: FinancialProfile[];
  isLoading: boolean;
  isSupabaseConfigured: boolean;
  refreshAuth: () => Promise<{ user: AuthUser | null; profiles: FinancialProfile[] }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profiles, setProfiles] = useState<FinancialProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);

      if (currentUser && currentUser.emailVerified) {
        const userProfiles = await listFinancialProfiles(currentUser.id);
        setProfiles(userProfiles);
        return { user: currentUser, profiles: userProfiles };
      }

      setProfiles([]);
      return { user: currentUser, profiles: [] };
    } catch {
      setUser(null);
      setProfiles([]);
      return { user: null, profiles: [] };
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
    const unsubscribe = subscribeToAuthChanges(() => {
      void refreshAuth();
    });
    return unsubscribe;
  }, [refreshAuth]);

  const signOut = useCallback(async () => {
    await signOutAccount();
    setUser(null);
    setProfiles([]);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profiles,
        isLoading,
        isSupabaseConfigured,
        refreshAuth,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

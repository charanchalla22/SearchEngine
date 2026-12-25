
'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import {
  adminService,
  type AdminUser,
} from '@/lib/services/admin.service';

import type { AdminProfile } from '@/types/leedscout';

interface AdminAuthUser {
  uid: string;
  displayName: string;
  email: string;
}

interface AuthContextValue {
  user: AdminAuthUser | null;
  adminProfile: AdminProfile | null;
  isAdmin: boolean;
  loading: boolean;
  authError: string | null;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  signOutAdmin: () => Promise<void>;
  refreshAdminProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const createAdminProfile = (user: AdminUser): AdminProfile => ({
  uid: user.id,
  email: user.email,
  name: user.fullName,
  role: user.role,
  isActive: user.isActive,
  notifyOnSpike: true,
  lastLoginAt: null,
  createdAt: user.createdAt,
  updatedAt: user.createdAt,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminAuthUser | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadAdminState = async (signal?: AbortSignal) => {
    try {
      const response = await adminService.me(signal);
      const admin = response.user;

      if (!admin || !admin.isActive) {
        setUser(null);
        setAdminProfile(null);
        setIsAdmin(false);
        return;
      }

      setUser({
        uid: admin.id,
        displayName: admin.fullName,
        email: admin.email,
      });

      setAdminProfile(createAdminProfile(admin));
      setIsAdmin(true);
    } catch {
      setUser(null);
      setAdminProfile(null);
      setIsAdmin(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    const initialize = async () => {
      await loadAdminState(controller.signal);

      if (!controller.signal.aborted) {
        setLoading(false);
      }
    };

    void initialize();

    return () => {
      controller.abort();
    };
  }, []);

  const signInWithEmail = async (
    email: string,
    password: string
  ): Promise<boolean> => {
    setAuthError(null);

    try {
      const response = await adminService.login({
        email: email.trim().toLowerCase(),
        password,
      });

      const admin = response.user;

      if (!admin || !admin.isActive) {
        setAuthError('Admin access is unavailable.');
        return false;
      }

      setUser({
        uid: admin.id,
        displayName: admin.fullName,
        email: admin.email,
      });

      setAdminProfile(createAdminProfile(admin));
      setIsAdmin(true);

      return true;
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Unable to sign in. Please try again.'
      );

      return false;
    }
  };

  const signOutAdmin = async (): Promise<void> => {
    try {
      await adminService.logout();
    } finally {
      setUser(null);
      setAdminProfile(null);
      setIsAdmin(false);
      setAuthError(null);
    }
  };

  const refreshAdminProfile = async (): Promise<void> => {
    await loadAdminState();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        adminProfile,
        isAdmin,
        loading,
        authError,
        signInWithEmail,
        signOutAdmin,
        refreshAdminProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return ctx;
}

'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider, testConnection } from '@/lib/firebase';
import { ensureInitialFirestoreSeed } from '@/lib/seed-defaults';
import type { AdminProfile } from '@/types/leedscout';

const BOOTSTRAP_ADMIN_EMAIL = '22761a1264@gmail.com';

interface AuthContextValue {
  user: User | null;
  adminProfile: AdminProfile | null;
  isAdmin: boolean;
  loading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<boolean>;
  signOutAdmin: () => Promise<void>;
  refreshAdminProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadAdminState = async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setAdminProfile(null);
      setIsAdmin(false);
      return;
    }

    const email = (firebaseUser.email || '').toLowerCase();
    const isBootstrap =
      firebaseUser.emailVerified && email === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

    try {
      const adminRef = doc(db, 'admins', firebaseUser.uid);
      const snap = await getDoc(adminRef);

      if (snap.exists()) {
        const data = snap.data() as AdminProfile;
        setAdminProfile(data);
        setIsAdmin(Boolean(data.isActive) || isBootstrap);
        try {
          await updateDoc(adminRef, {
            lastLoginAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Non-fatal
        }
        if (data.isActive || isBootstrap) {
          await ensureInitialFirestoreSeed(firebaseUser.uid, data.name || 'Soren Lindqvist');
        }
      } else if (isBootstrap) {
        const displayName = firebaseUser.displayName || 'LeedScout Admin';
        await setDoc(adminRef, {
          uid: firebaseUser.uid,
          email,
          name: displayName,
          role: 'super_admin',
          isActive: true,
          notifyOnSpike: true,
          lastLoginAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const newSnap = await getDoc(adminRef);
        if (newSnap.exists()) {
          setAdminProfile(newSnap.data() as AdminProfile);
        }
        setIsAdmin(true);
        await ensureInitialFirestoreSeed(firebaseUser.uid, displayName);
      } else {
        setAdminProfile(null);
        setIsAdmin(false);
      }
    } catch (err) {
      console.error('Error verifying admin privileges:', err);
      setAdminProfile(null);
      setIsAdmin(false);
    }
  };

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      await loadAdminState(firebaseUser);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const signInWithGoogle = async (): Promise<boolean> => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      const email = (fbUser.email || '').toLowerCase();
      const isBootstrap = fbUser.emailVerified && email === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

      const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
      if (!isBootstrap && (!adminSnap.exists() || !adminSnap.data()?.isActive)) {
        await signOut(auth);
        setAuthError(
          'This Google account is not provisioned as an authorized LeedScout operator.'
        );
        return false;
      }

      await loadAdminState(fbUser);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in could not be completed.';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError(message);
      }
      return false;
    }
  };

  const signOutAdmin = async (): Promise<void> => {
    await signOut(auth);
    setAdminProfile(null);
    setIsAdmin(false);
  };

  const refreshAdminProfile = async (): Promise<void> => {
    await loadAdminState(auth.currentUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        adminProfile,
        isAdmin,
        loading,
        authError,
        signInWithGoogle,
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

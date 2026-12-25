'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/components/AuthContext';

export default function AdminLoginPage() {
  const { user, isAdmin, loading, authError, signInWithGoogle } = useAuth();
  const router = useRouter();
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!loading && user && isAdmin) {
      router.replace('/admin');
    }
  }, [loading, user, isAdmin, router]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    const ok = await signInWithGoogle();
    if (ok) {
      router.replace('/admin');
    }
    setSigningIn(false);
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex items-center justify-center p-6">
      <main className="w-full max-w-md flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-primary-container border border-primary/40 flex items-center justify-center text-secondary">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-headline text-2xl font-semibold text-on-surface">
              LeedScout Admin Console
            </h1>
            <p className="font-body text-xs text-on-surface-variant mt-1">
              Protected operator portal · Invite-only access
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-surface-container border border-outline p-6 sm:p-8 flex flex-col gap-5">
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-1.5">
            <p className="font-label text-xs font-medium text-on-surface">
              Verified Operator Authentication
            </p>
            <p className="font-body text-xs text-on-surface-variant leading-relaxed">
              Sign in with your authorized Google operator account to manage waitlist applicants,
              publish roadmap milestones, and dispatch broadcast updates.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded bg-error-container border border-error/40 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-on-error-container"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={signingIn || loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded bg-primary text-on-primary font-label text-sm font-medium hover:bg-secondary transition-colors duration-150 disabled:opacity-60 cursor-pointer"
          >
            {signingIn || loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Verifying Session...</span>
              </>
            ) : (
              <>
                <span>Sign In with Google</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>

          <div className="pt-4 border-t border-outline-variant flex items-center justify-between text-xs text-on-surface-variant">
            <span>Role: Super Admin / Operator</span>
            <Link href="/" className="text-secondary hover:underline">
              Return to Public Site
            </Link>
          </div>
        </div>

        <p className="text-center font-body text-xs text-on-surface-variant">
          Public admin registration is disabled. Only verified operator accounts can access console
          endpoints.
        </p>
      </main>
    </div>
  );
}

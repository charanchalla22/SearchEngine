import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Login — SearchEngine by Leedfintech',
  description: 'Sign in to your SearchEngine account to check your waitlist position.',
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[100svh] bg-[var(--background)]" />}>
      <LoginForm />
    </Suspense>
  );
}

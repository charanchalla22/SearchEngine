import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';

export const metadata: Metadata = {
  title: 'Reset Password — SearchEngine by Leedfintech',
  description: 'Set a new password using your verified reset link.',
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-[100svh] bg-[var(--background)]" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}

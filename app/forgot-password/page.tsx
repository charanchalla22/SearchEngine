import React from 'react';
import type { Metadata } from 'next';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';

export const metadata: Metadata = {
  title: 'Forgot Password — SearchEngine by Leedfintech',
  description: 'Request password reset instructions for your SearchEngine account.',
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}

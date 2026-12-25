import React from 'react';
import type { Metadata } from 'next';
import { OtpVerificationForm } from '@/components/auth/OtpVerificationForm';

export const metadata: Metadata = {
  title: 'Verify Email — SearchEngine by Leedfintech',
  description: 'Enter your verification code to confirm your email address.',
};

export default function VerifyOtpPage() {
  return <OtpVerificationForm />;
}

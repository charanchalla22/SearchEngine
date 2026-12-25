import React from 'react';
import type { Metadata } from 'next';
import { SignupForm } from '@/components/auth/SignupForm';

export const metadata: Metadata = {
  title: 'Create Account — SearchEngine by Leedfintech',
  description: 'Create an account to verify your email and access your SearchEngine waitlist status.',
};

export default function SignupPage() {
  return <SignupForm />;
}

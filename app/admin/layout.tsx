import React from 'react';
import { AuthProvider } from '@/components/AuthContext';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}

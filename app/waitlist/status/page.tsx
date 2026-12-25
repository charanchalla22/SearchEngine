import React from 'react';
import type { Metadata } from 'next';
import { WaitlistStatusView } from '@/components/waitlist/WaitlistStatusView';

export const metadata: Metadata = {
  title: 'Waitlist Status — SearchEngine by Leedfintech',
  description: 'View your authenticated SearchEngine waitlist status and queue position.',
};

export default function WaitlistPositionStatusPage() {
  return <WaitlistStatusView />;
}

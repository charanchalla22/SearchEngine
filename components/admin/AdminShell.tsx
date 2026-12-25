'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Megaphone,
  Menu,
  Network,
  Sliders,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { fetchAllWaitlistApplicants } from '@/lib/services/waitlist.service';

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, adminProfile, isAdmin, loading, signOutAdmin } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      router.replace('/admin/login');
    }
  }, [loading, user, isAdmin, router]);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    fetchAllWaitlistApplicants()
      .then((list) => {
        if (!active) return;
        const count = list.filter((a) => a.status === 'Pending' || a.status === 'Under Review').length;
        setPendingCount(count);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAdmin, pathname]);

  if (loading || !user || !isAdmin) {
    return (
      <div className="min-h-screen bg-background text-on-background flex flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="w-7 h-7 text-primary animate-spin" />
        <p className="font-body text-sm text-on-surface-variant">
          Verifying operator session...
        </p>
      </div>
    );
  }

  const displayName = adminProfile?.name || user.displayName || 'LeedScout Admin';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navItems = [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    {
      href: '/admin/waitlist',
      label: 'Waitlist Queue',
      icon: Users,
      count: pendingCount,
    },
    { href: '/admin/broadcasts', label: 'Broadcasts', icon: Megaphone },
    { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/admin/settings', label: 'Roadmap & Settings', icon: Sliders },
  ];

  const handleSignOut = async () => {
    await signOutAdmin();
    router.replace('/admin/login');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background text-on-background">
      {/* Persistent Admin Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 bg-surface-container-low border-b lg:border-b-0 lg:border-r border-outline flex flex-col justify-between p-4">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between px-2 py-1">
            <Link href="/admin" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded bg-primary-container border border-primary/40 flex items-center justify-center text-secondary">
                <Network className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="font-headline text-sm font-semibold text-on-surface leading-none">
                  LeedScout
                </p>
                <p className="font-label text-[11px] text-secondary mt-0.5">Admin Console</p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setNavOpen((prev) => !prev)}
              aria-label="Toggle sidebar navigation"
              className="lg:hidden w-9 h-9 rounded bg-surface-container border border-outline flex items-center justify-center text-on-surface cursor-pointer"
            >
              {navOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>

          <nav
            aria-label="Admin Navigation"
            className={`${navOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-1`}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setNavOpen(false)}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded font-label text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-primary-container text-on-primary-container'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span className="font-mono text-xs text-warning tabular-nums">
                      {item.count}
                    </span>
                  )}
                </Link>
              );
            })}

            <Link
              href="/"
              className="mt-2 flex items-center gap-3 px-3 py-2 rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-label text-xs"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Public Website</span>
            </Link>
          </nav>
        </div>

        <div className={`${navOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-2 pt-4 border-t border-outline-variant`}>
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-8 h-8 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center font-label text-xs font-medium shrink-0">
              {initials || 'AD'}
            </div>
            <div className="min-w-0">
              <p className="font-label text-xs font-medium text-on-surface truncate">
                {displayName}
              </p>
              <p className="font-body text-[11px] text-on-surface-variant truncate">
                {adminProfile?.role === 'super_admin' ? 'Super Admin' : 'Operator'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2 px-3 py-2 rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-label text-xs cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 lg:p-8 flex flex-col gap-8 max-w-7xl w-full">{children}</main>
    </div>
  );
}

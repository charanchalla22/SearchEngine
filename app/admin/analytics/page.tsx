'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AdminShell } from '@/components/admin/AdminShell';
import { fetchAllWaitlistApplicants } from '@/lib/services/waitlist.service';
import { fetchAllBroadcastsAdmin } from '@/lib/services/content.service';
import { WAITLIST_ROLES, WAITLIST_USE_CASES, type BroadcastCampaign, type WaitlistApplicant } from '@/types/leedscout';

const PIE_COLORS = ['#3987FF', '#00D9FF', '#815CFF', '#10B981', '#F59E0B', '#FF5449'];

export default function AdminAnalyticsPage() {
  const [applicants, setApplicants] = useState<WaitlistApplicant[]>([]);
  const [broadcasts, setBroadcasts] = useState<BroadcastCampaign[]>([]);
  const [daysWindow, setDaysWindow] = useState<7 | 30 | 90 | 365>(30);
  const [referenceNowMs, setReferenceNowMs] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([fetchAllWaitlistApplicants(), fetchAllBroadcastsAdmin()])
      .then(([wl, bc]) => {
        if (!active) return;
        setApplicants(wl);
        setBroadcasts(bc);
        setReferenceNowMs(Date.now());
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const scopedApplicants = useMemo(() => {
    if (!referenceNowMs) return applicants;
    const cutoff = referenceNowMs - daysWindow * 86_400_000;
    return applicants.filter((a) => {
      const ms = a.createdAt?.toMillis?.();
      return ms ? ms >= cutoff : true;
    });
  }, [applicants, daysWindow, referenceNowMs]);

  const roleData = useMemo(() => {
    return WAITLIST_ROLES.map((role) => ({
      name: role,
      value: scopedApplicants.filter((a) => a.role === role).length,
    })).filter((d) => d.value > 0);
  }, [scopedApplicants]);

  const useCaseData = useMemo(() => {
    return WAITLIST_USE_CASES.map((uc) => ({
      name: uc.replace(' Applications', '').replace(' Automation', ''),
      count: scopedApplicants.filter((a) => a.useCase === uc).length,
    }));
  }, [scopedApplicants]);

  const verificationData = useMemo(() => {
    return [
      { name: 'Verified', count: scopedApplicants.filter((a) => a.status === 'Verified').length },
      {
        name: 'Pending / Review',
        count: scopedApplicants.filter(
          (a) => a.status === 'Pending' || a.status === 'Under Review' || a.status === 'Info Requested'
        ).length,
      },
      { name: 'Rejected', count: scopedApplicants.filter((a) => a.status === 'Rejected').length },
    ];
  }, [scopedApplicants]);

  const totalSent = broadcasts.reduce((s, b) => s + (b.sentCount || 0), 0);
  const totalTargeted = broadcasts.reduce((s, b) => s + (b.recipientCount || 0), 0);

  return (
    <AdminShell>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
            Waitlist &amp; Broadcast Analytics
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Role distribution, use-case alignment, verification ratios, and campaign delivery metrics.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded border border-outline self-start">
          {(
            [
              { d: 7, label: '7D' },
              { d: 30, label: '30D' },
              { d: 90, label: '90D' },
              { d: 365, label: '1Y' },
            ] as const
          ).map((item) => (
            <button
              key={item.d}
              type="button"
              onClick={() => setDaysWindow(item.d)}
              className={`px-3 py-1.5 rounded font-label text-xs font-medium cursor-pointer ${
                daysWindow === item.d
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-lg bg-surface-container border border-outline p-5">
          <p className="font-label text-xs text-on-surface-variant">Window Registrations</p>
          <p className="font-headline text-3xl font-bold text-on-surface tabular-nums mt-1">
            {loading ? '—' : scopedApplicants.length}
          </p>
        </div>
        <div className="rounded-lg bg-surface-container border border-outline p-5">
          <p className="font-label text-xs text-on-surface-variant">Approval Rate</p>
          <p className="font-headline text-3xl font-bold text-success tabular-nums mt-1">
            {scopedApplicants.length > 0
              ? `${Math.round(
                  (scopedApplicants.filter((a) => a.status === 'Verified').length /
                    scopedApplicants.length) *
                    100
                )}%`
              : '0%'}
          </p>
        </div>
        <div className="rounded-lg bg-surface-container border border-outline p-5">
          <p className="font-label text-xs text-on-surface-variant">Emails Delivered / Targeted</p>
          <p className="font-headline text-3xl font-bold text-secondary tabular-nums mt-1">
            {loading ? '—' : `${totalSent} / ${totalTargeted}`}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-4">
          <h2 className="font-title text-base font-semibold text-on-surface">
            Intended Use-Case Distribution
          </h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={useCaseData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#1B2840" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#9BA9C0" fontSize={11} tickLine={false} />
                <YAxis allowDecimals={false} stroke="#9BA9C0" fontSize={11} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#16233B' }}
                  contentStyle={{
                    backgroundColor: '#101A2E',
                    borderColor: '#263552',
                    borderRadius: '8px',
                    color: '#F5F7FF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Applicants" fill="#00D9FF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-4">
          <h2 className="font-title text-base font-semibold text-on-surface">
            Applicant Role Breakdown
          </h2>
          {roleData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-on-surface-variant">
              No role data available for this date range yet.
            </div>
          ) : (
            <div className="w-full h-64 flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={roleData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={86}
                    paddingAngle={3}
                  >
                    {roleData.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101A2E',
                      borderColor: '#263552',
                      borderRadius: '8px',
                      color: '#F5F7FF',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-4">
        <h2 className="font-title text-base font-semibold text-on-surface">
          Verification Funnel Summary
        </h2>
        <div className="w-full h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={verificationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="#1B2840" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="#9BA9C0" fontSize={12} tickLine={false} />
              <YAxis allowDecimals={false} stroke="#9BA9C0" fontSize={12} tickLine={false} />
              <Tooltip
                cursor={{ fill: '#16233B' }}
                contentStyle={{
                  backgroundColor: '#101A2E',
                  borderColor: '#263552',
                  borderRadius: '8px',
                  color: '#F5F7FF',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" name="Applicants" fill="#815CFF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </AdminShell>
  );
}

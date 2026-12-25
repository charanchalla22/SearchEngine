
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Ban,
  CalendarPlus,
  CheckCircle2,
  Hourglass,
  Mail,
  Megaphone,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AdminShell } from '@/components/admin/AdminShell';
import { fetchAllWaitlistApplicants } from '@/lib/services/waitlist.service';
import {
  fetchActivityLogsAdmin,
  fetchAllAnnouncementsAdmin,
  fetchAllBroadcastsAdmin,
} from '@/lib/services/content.service';
import { convertToDate, formatRelativeTime } from '@/lib/crypto-utils';
import type {
  ActivityLogEntry,
  AnnouncementItem,
  BroadcastCampaign,
  WaitlistApplicant,
} from '@/types/leedscout';

type RangeKey = 'daily' | 'weekly' | 'monthly';

export default function AdminDashboardPage() {
  const [applicants, setApplicants] = useState<WaitlistApplicant[]>([]);
  const [broadcasts, setBroadcasts] = useState<BroadcastCampaign[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [activities, setActivities] = useState<ActivityLogEntry[]>([]);
  const [smtpConfigured, setSmtpConfigured] = useState<boolean | null>(null);
  const [range, setRange] = useState<RangeKey>('daily');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchAllWaitlistApplicants(),
      fetchAllBroadcastsAdmin(),
      fetchAllAnnouncementsAdmin(),
      fetchActivityLogsAdmin(8),
      fetch('/api/email/status')
        .then((r) => r.json())
        .catch(() => ({ configured: false })),
    ])
      .then(([wl, bc, ann, act, smtp]) => {
        if (!active) return;
        setApplicants(wl);
        setBroadcasts(bc);
        setAnnouncements(ann);
        setActivities(act);
        setSmtpConfigured(Boolean(smtp?.configured));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = applicants.length;
    const verified = applicants.filter((a) => a.status === 'Verified').length;
    const pending = applicants.filter(
      (a) =>
        a.status === 'Pending' ||
        a.status === 'Under Review' ||
        a.status === 'Info Requested'
    ).length;
    const rejected = applicants.filter((a) => a.status === 'Rejected').length;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const todayCount = applicants.filter((a) => {
      const d = convertToDate(a.createdAt);
      return d ? d >= startOfToday : false;
    }).length;

    const publishedAnn = announcements.filter(
      (a) => a.status === 'published'
    ).length;

    const totalSent = broadcasts.reduce(
      (sum, c) => sum + (c.sentCount || 0),
      0
    );

    const totalRecipients = broadcasts.reduce(
      (sum, c) => sum + (c.recipientCount || 0),
      0
    );

    const deliveryRate =
      totalRecipients > 0
        ? ((totalSent / totalRecipients) * 100).toFixed(1)
        : '—';

    const approvalRate =
      total > 0 ? ((verified / total) * 100).toFixed(1) : '0.0';

    const pendingPct =
      total > 0 ? ((pending / total) * 100).toFixed(1) : '0.0';

    const rejectedPct =
      total > 0 ? ((rejected / total) * 100).toFixed(1) : '0.0';

    return {
      total,
      verified,
      pending,
      rejected,
      todayCount,
      publishedAnn,
      broadcastCount: broadcasts.length,
      deliveryRate,
      approvalRate,
      pendingPct,
      rejectedPct,
    };
  }, [applicants, broadcasts, announcements]);

  const chartData = useMemo(() => {
    const now = new Date();

    if (range === 'daily') {
      const days: { lbl: string; count: number; key: string }[] = [];

      for (let i = 6; i >= 0; i -= 1) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);

        const key = d.toISOString().slice(0, 10);
        const lbl = d.toLocaleDateString('en-US', {
          weekday: 'short',
        });

        days.push({ lbl, count: 0, key });
      }

      for (const a of applicants) {
        const d = convertToDate(a.createdAt);
        if (!d) continue;

        const key = d.toISOString().slice(0, 10);
        const slot = days.find((x) => x.key === key);

        if (slot) slot.count += 1;
      }

      return days;
    }

    if (range === 'weekly') {
      const weeks = Array.from({ length: 6 }, (_, idx) => ({
        lbl: `W${6 - idx}`,
        count: 0,
      }));

      for (const a of applicants) {
        const d = convertToDate(a.createdAt);
        if (!d) continue;

        const diffDays = Math.floor(
          (now.getTime() - d.getTime()) / 86_400_000
        );

        const weekIdx = Math.floor(diffDays / 7);

        if (weekIdx >= 0 && weekIdx < 6) {
          weeks[5 - weekIdx].count += 1;
        }
      }

      return weeks;
    }

    const months: {
      lbl: string;
      yearMonth: string;
      count: number;
    }[] = [];

    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);

      const ym = `${d.getFullYear()}-${String(
        d.getMonth() + 1
      ).padStart(2, '0')}`;

      months.push({
        lbl: d.toLocaleDateString('en-US', { month: 'short' }),
        yearMonth: ym,
        count: 0,
      });
    }

    for (const a of applicants) {
      const d = convertToDate(a.createdAt);
      if (!d) continue;

      const ym = `${d.getFullYear()}-${String(
        d.getMonth() + 1
      ).padStart(2, '0')}`;

      const slot = months.find((m) => m.yearMonth === ym);

      if (slot) slot.count += 1;
    }

    return months;
  }, [applicants, range]);

  const statusTone = (status: WaitlistApplicant['status']) => {
    if (status === 'Verified') return 'text-success';
    if (status === 'Rejected') return 'text-error';
    return 'text-warning';
  };

  return (
    <AdminShell>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
            Dashboard Overview
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Real-time waitlist growth, verification status, and broadcast telemetry.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span
            className={`font-label text-xs font-medium ${
              smtpConfigured ? 'text-success' : 'text-on-surface-variant'
            }`}
          >
            {smtpConfigured === null
              ? 'Checking SMTP...'
              : smtpConfigured
                ? 'SMTP Connected'
                : 'SMTP Log-Only Mode'}
          </span>

          <Link
            href="/admin/broadcasts"
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-medium hover:bg-secondary transition-colors whitespace-nowrap shrink-0"
          >
            <Megaphone className="w-4 h-4" aria-hidden="true" />
            <span>New Broadcast</span>
          </Link>
        </div>
      </header>

      {/* 6 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <article className="rounded-lg bg-surface-container border border-outline p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label text-xs font-medium">Total Registrations</span>
            <Users className="w-5 h-5 text-primary" aria-hidden="true" />
          </div>
          <p className="font-headline text-3xl font-bold text-on-surface tabular-nums">
            {loading ? '—' : stats.total.toLocaleString()}
          </p>
          <p className="font-body text-xs text-on-surface-variant">
            Live database records
          </p>
        </article>

        <article className="rounded-lg bg-surface-container border border-outline p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label text-xs font-medium">Verified Users</span>
            <UserCheck className="w-5 h-5 text-success" aria-hidden="true" />
          </div>
          <p className="font-headline text-3xl font-bold text-on-surface tabular-nums">
            {loading ? '—' : stats.verified.toLocaleString()}
          </p>
          <p className="font-body text-xs text-on-surface-variant tabular-nums">
            {stats.approvalRate}% approval rate
          </p>
        </article>

        <article className="rounded-lg bg-surface-container border border-outline p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label text-xs font-medium">Pending Applications</span>
            <Hourglass className="w-5 h-5 text-warning" aria-hidden="true" />
          </div>
          <p className="font-headline text-3xl font-bold text-on-surface tabular-nums">
            {loading ? '—' : stats.pending.toLocaleString()}
          </p>
          <p className="font-body text-xs text-warning tabular-nums">
            {stats.pending} awaiting review
          </p>
        </article>

        <article className="rounded-lg bg-surface-container border border-outline p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label text-xs font-medium">Rejected Applications</span>
            <Ban className="w-5 h-5 text-error" aria-hidden="true" />
          </div>
          <p className="font-headline text-3xl font-bold text-on-surface tabular-nums">
            {loading ? '—' : stats.rejected.toLocaleString()}
          </p>
          <p className="font-body text-xs text-on-surface-variant">
            Filtered submissions
          </p>
        </article>

        <article className="rounded-lg bg-surface-container border border-outline p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label text-xs font-medium">New Registrations Today</span>
            <TrendingUp className="w-5 h-5 text-secondary" aria-hidden="true" />
          </div>
          <p className="font-headline text-3xl font-bold text-on-surface tabular-nums">
            {loading ? '—' : stats.todayCount.toLocaleString()}
          </p>
          <p className="font-body text-xs text-secondary">
            Since 00:00 local time
          </p>
        </article>

        <article className="rounded-lg bg-surface-container border border-outline p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="font-label text-xs font-medium">
              Published Updates &amp; Broadcasts
            </span>
            <Mail className="w-5 h-5 text-tertiary" aria-hidden="true" />
          </div>
          <p className="font-headline text-3xl font-bold text-on-surface tabular-nums">
            {loading ? '—' : `${stats.publishedAnn} / ${stats.broadcastCount}`}
          </p>
          <p className="font-body text-xs text-on-surface-variant tabular-nums">
            Delivery rate:{' '}
            {stats.deliveryRate === '—'
              ? 'No sends yet'
              : `${stats.deliveryRate}%`}
          </p>
        </article>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-title text-lg font-semibold text-on-surface">
                Registration Growth
              </h2>
              <p className="font-body text-xs text-on-surface-variant">
                Waitlist signups over time
              </p>
            </div>

            <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded border border-outline">
              {(['daily', 'weekly', 'monthly'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-3 py-1 rounded font-label text-xs capitalize cursor-pointer transition-colors ${
                    range === r
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="#1B2840"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="lbl"
                  stroke="#9BA9C0"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="#9BA9C0"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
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
                <Bar
                  dataKey="count"
                  name="Registrations"
                  fill="#3987FF"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-5">
          <div>
            <h2 className="font-title text-lg font-semibold text-on-surface">
              Status Distribution
            </h2>
            <p className="font-body text-xs text-on-surface-variant">
              Current applicant breakdown
            </p>
          </div>

          <div className="flex flex-col gap-4 my-auto">
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between font-label text-xs">
                <span className="text-on-surface">Verified</span>
                <span className="text-success tabular-nums">
                  {stats.approvalRate}% ({stats.verified})
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                <div
                  className="h-full bg-success rounded-full transition-all duration-300"
                  style={{ width: `${stats.approvalRate}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between font-label text-xs">
                <span className="text-on-surface">Pending / Review</span>
                <span className="text-warning tabular-nums">
                  {stats.pendingPct}% ({stats.pending})
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                <div
                  className="h-full bg-warning rounded-full transition-all duration-300"
                  style={{ width: `${stats.pendingPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between font-label text-xs">
                <span className="text-on-surface">Rejected</span>
                <span className="text-error tabular-nums">
                  {stats.rejectedPct}% ({stats.rejected})
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                <div
                  className="h-full bg-error rounded-full transition-all duration-300"
                  style={{ width: `${stats.rejectedPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Registrations & Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-lg font-semibold text-on-surface">
              Recent Registrations
            </h2>
            <Link
              href="/admin/waitlist"
              className="font-label text-xs text-primary hover:text-secondary"
            >
              View All
            </Link>
          </div>

          {applicants.length === 0 ? (
            <div className="py-8 text-center text-xs text-on-surface-variant">
              {loading
                ? 'Loading registrations...'
                : 'No waitlist registrations yet. Visitors can sign up from the public landing page.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="border-b border-outline">
                  <tr>
                    <th className="py-2.5 font-label text-xs text-on-surface-variant">
                      Applicant
                    </th>
                    <th className="py-2.5 font-label text-xs text-on-surface-variant">
                      Role
                    </th>
                    <th className="py-2.5 font-label text-xs text-on-surface-variant">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {applicants.slice(0, 5).map((app) => (
                    <tr key={app.applicantId}>
                      <td className="py-3">
                        <p className="font-body text-sm text-on-surface">
                          {app.fullName}
                        </p>
                        <p className="font-mono text-xs text-on-surface-variant tabular-nums">
                          {app.referenceId}
                        </p>
                      </td>
                      <td className="py-3 font-body text-xs text-on-surface-variant">
                        {app.role}
                      </td>
                      <td
                        className={`py-3 font-label text-xs font-medium ${statusTone(
                          app.status
                        )}`}
                      >
                        {app.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-4">
          <h2 className="font-title text-lg font-semibold text-on-surface">
            Recent Admin Activity
          </h2>

          {activities.length === 0 ? (
            <p className="py-6 text-xs text-on-surface-variant">
              {loading
                ? 'Loading activity...'
                : 'No operator activity logged yet.'}
            </p>
          ) : (
            <ul className="flex flex-col gap-3.5">
              {activities.map((act) => (
                <li key={act.id} className="flex items-start gap-3">
                  {act.entityType === 'broadcast' ? (
                    <Megaphone
                      className="w-4 h-4 text-primary mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  ) : act.entityType === 'roadmap' ? (
                    <CalendarPlus
                      className="w-4 h-4 text-tertiary mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <CheckCircle2
                      className="w-4 h-4 text-success mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  )}

                  <div className="min-w-0">
                    <p className="font-body text-xs text-on-surface">
                      {act.details}
                    </p>
                    <p className="font-body text-[11px] text-on-surface-variant">
                      {formatRelativeTime(act.timestamp)} · {act.adminName}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </AdminShell>
  );
}

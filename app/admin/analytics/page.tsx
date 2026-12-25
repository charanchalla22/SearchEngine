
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
import { convertToDate } from '@/lib/crypto-utils';

import {
  WAITLIST_ROLES,
  WAITLIST_USE_CASES,
  type BroadcastCampaign,
  type WaitlistApplicant,
} from '@/types/leedscout';

const PIE_COLORS = [
  '#3987FF',
  '#00D9FF',
  '#815CFF',
  '#10B981',
  '#F59E0B',
  '#FF5449',
];

export default function AdminAnalyticsPage() {
  const [applicants, setApplicants] = useState<WaitlistApplicant[]>([]);
  const [broadcasts, setBroadcasts] = useState<BroadcastCampaign[]>([]);
  const [daysWindow, setDaysWindow] = useState<7 | 30 | 90 | 365>(30);
  const [referenceNowMs, setReferenceNowMs] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchAllWaitlistApplicants(),
      fetchAllBroadcastsAdmin(),
    ])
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
      const date = convertToDate(a.createdAt);
      const ms = date?.getTime();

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
      value: scopedApplicants.filter((a) => a.useCase === uc).length,
    })).filter((d) => d.value > 0);
  }, [scopedApplicants]);

  const broadcastStats = useMemo(() => {
    const total = broadcasts.length;

    const sent = broadcasts.filter(
      (b) => b.status === 'Completed'
    ).length;

    const draft = broadcasts.filter(
      (b) => b.status === 'Draft'
    ).length;

    return { total, sent, draft };
  }, [broadcasts]);

  const totalApplicants = scopedApplicants.length;

  const verifiedApplicants = scopedApplicants.filter(
    (a) => a.status === 'Verified'
  ).length;

  const pendingApplicants = scopedApplicants.filter(
    (a) => a.status === 'Pending'
  ).length;

  const rejectedApplicants = scopedApplicants.filter(
    (a) => a.status === 'Rejected'
  ).length;

  const approvalRate =
    totalApplicants > 0
      ? Math.round((verifiedApplicants / totalApplicants) * 100)
      : 0;

  if (loading) {
    return (
      <AdminShell>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-sm text-muted-foreground">
            Loading analytics...
          </div>
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Analytics</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Overview of waitlist and broadcast performance.
            </p>
          </div>

          <select
            value={daysWindow}
            onChange={(e) =>
              setDaysWindow(Number(e.target.value) as 7 | 30 | 90 | 365)
            }
            className="rounded-lg border border-border bg-background px-4 py-2 text-sm"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last 365 days</option>
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Applicants', value: totalApplicants },
            { label: 'Verified', value: verifiedApplicants },
            { label: 'Pending', value: pendingApplicants },
            { label: 'Rejected', value: rejectedApplicants },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-border bg-card p-5"
            >
              <p className="text-sm text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-2 text-3xl font-bold">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 text-lg font-semibold">
              Applicants by Role
            </h2>

            <div className="h-72">
              {roleData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={roleData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      label
                    >
                      {roleData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[index % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  No applicant data available.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 text-lg font-semibold">
              Applicants by Use Case
            </h2>

            <div className="h-72">
              {useCaseData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={useCaseData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar
                      dataKey="value"
                      fill="#3987FF"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  No use case data available.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">
            Broadcast Overview
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">
                Total Campaigns
              </p>
              <p className="mt-1 text-2xl font-bold">
                {broadcastStats.total}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">
                Sent Campaigns
              </p>
              <p className="mt-1 text-2xl font-bold">
                {broadcastStats.sent}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">
                Draft Campaigns
              </p>
              <p className="mt-1 text-2xl font-bold">
                {broadcastStats.draft}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Approval rate: {approvalRate}%
          </p>
        </div>
      </div>
    </AdminShell>
  );
}

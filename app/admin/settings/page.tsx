
'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Save, Trash2, UploadCloud } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useAuth } from '@/components/AuthContext';
import { apiRequest } from '@/lib/api-client';
import {
  deleteRoadmapMilestone,
  fetchActivityLogsAdmin,
  fetchAllRoadmapAdmin,
  fetchPlatformSettingsAdmin,
  savePlatformSettingsAdmin,
  updateAdminProfileName,
  upsertRoadmapMilestone,
} from '@/lib/services/content.service';
import { formatRelativeTime } from '@/lib/crypto-utils';
import {
  ROADMAP_STATUSES,
  type ActivityLogEntry,
  type RoadmapMilestone,
  type RoadmapStatus,
} from '@/types/leedscout';

type EmailStatusResponse = {
  smtpConfigured: boolean;
  senderAddress: string;
};

export default function AdminSettingsPage() {
  const { user, adminProfile, refreshAdminProfile } = useAuth();
  const [milestones, setMilestones] = useState<RoadmapMilestone[]>([]);
  const [activities, setActivities] = useState<ActivityLogEntry[]>([]);
  const [operatorNameDraft, setOperatorNameDraft] = useState<string | null>(null);
  const operatorName = operatorNameDraft ?? adminProfile?.name ?? user?.displayName ?? '';
  const [notifyOnSpike, setNotifyOnSpike] = useState(true);
  const [smtpStatus, setSmtpStatus] = useState({
    configured: false,
    transport: 'Checking...',
    sender: 'Not configured',
  });
  const [dailyQuotaLimit, setDailyQuotaLimit] = useState(10000);
  const [dailyEmailsSent, setDailyEmailsSent] = useState(0);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Add Milestone form
  const [showAdd, setShowAdd] = useState(false);
  const [newPhase, setNewPhase] = useState('Phase 6');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDate, setNewDate] = useState('Q1 2028');
  const [newStatus, setNewStatus] = useState<RoadmapStatus>('Planned');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = async () => {
    const [rm, settings, acts, smtp] = await Promise.all([
      fetchAllRoadmapAdmin(),
      fetchPlatformSettingsAdmin(),
      fetchActivityLogsAdmin(15),
      apiRequest<EmailStatusResponse>(
        '/api/content/admin/email-status'
      ).catch(() => null),
    ]);

    setMilestones(rm);
    setDailyQuotaLimit(settings.dailyQuotaLimit);
    setDailyEmailsSent(settings.dailyEmailsSent);
    setNotifyOnSpike(settings.notifyOnSpike);
    setActivities(acts);

    if (smtp) {
      setSmtpStatus({
        configured: smtp.smtpConfigured,
        transport: smtp.smtpConfigured ? 'SMTP / Nodemailer' : 'Not configured',
        sender: smtp.senderAddress || 'Not configured',
      });
    }
  };

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchAllRoadmapAdmin(),
      fetchPlatformSettingsAdmin(),
      fetchActivityLogsAdmin(15),
      apiRequest<EmailStatusResponse>(
        '/api/content/admin/email-status'
      ).catch(() => null),
    ]).then(([rm, settings, acts, smtp]) => {
      if (!active) return;

      setMilestones(rm);
      setDailyQuotaLimit(settings.dailyQuotaLimit);
      setDailyEmailsSent(settings.dailyEmailsSent);
      setNotifyOnSpike(settings.notifyOnSpike);
      setActivities(acts);

      if (smtp) {
        setSmtpStatus({
          configured: smtp.smtpConfigured,
          transport: smtp.smtpConfigured ? 'SMTP / Nodemailer' : 'Not configured',
          sender: smtp.senderAddress || 'Not configured',
        });
      } else {
        setSmtpStatus({
          configured: false,
          transport: 'Unable to check',
          sender: 'Not available',
        });
      }
    }).catch((error) => {
      console.error('Failed to load admin settings:', error);
    });

    return () => {
      active = false;
    };
  }, []);

  const handleMilestoneChange = (
    id: string,
    field: keyof RoadmapMilestone,
    val: string | number | boolean
  ) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: val } : m))
    );
  };

  const handlePublishRoadmap = async () => {
    if (!user) return;
    setSaving(true);
    const adminName = operatorName || user.displayName || 'Admin';
    try {
      for (const m of milestones) {
        await upsertRoadmapMilestone({
          id: m.id,
          phaseLabel: m.phaseLabel,
          title: m.title,
          description: m.description,
          status: m.status,
          expectedDate: m.expectedDate,
          displayOrder: m.displayOrder,
          isPublished: m.isPublished,
          adminUid: user.uid,
          adminName,
        });
      }
      await loadData();
      showToast('Roadmap milestones published to public site.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTitle.trim() || !newDesc.trim()) return;
    setSaving(true);
    try {
      await upsertRoadmapMilestone({
        phaseLabel: newPhase,
        title: newTitle,
        description: newDesc,
        status: newStatus,
        expectedDate: newDate,
        displayOrder: milestones.length + 1,
        isPublished: true,
        adminUid: user.uid,
        adminName: operatorName || user.displayName || 'Admin',
      });
      setNewTitle('');
      setNewDesc('');
      setShowAdd(false);
      await loadData();
      showToast('New roadmap milestone created.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMilestone = async (m: RoadmapMilestone) => {
    if (!user) return;
    await deleteRoadmapMilestone(
      m.id,
      m.title,
      user.uid,
      operatorName || user.displayName || 'Admin'
    );
    await loadData();
    showToast(`Deleted milestone "${m.title}".`);
  };

  const handleSaveProfileSettings = async () => {
    if (!user || !operatorName.trim()) return;
    setSaving(true);
    try {
      await updateAdminProfileName(user.uid, operatorName, notifyOnSpike);
      await savePlatformSettingsAdmin({
        senderAddress: smtpStatus.sender,
        dailyQuotaLimit,
        dailyEmailsSent,
        notifyOnSpike,
        adminUid: user.uid,
        adminName: operatorName,
      });
      await refreshAdminProfile();
      await loadData();
      showToast('Operator profile and notification settings saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
            Roadmap &amp; Admin Settings
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Manage public roadmap milestones, SMTP configuration, operator profile, and audit logs.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handlePublishRoadmap}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary font-label text-sm font-medium hover:bg-secondary transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <UploadCloud className="w-4 h-4" aria-hidden="true" />
          <span>Publish Roadmap Changes</span>
        </button>
      </header>

      {toast && (
        <div className="rounded-lg bg-success-container border border-success/40 px-4 py-2.5 flex items-center gap-2 text-xs text-on-success-container">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Roadmap Table */}
      <section className="rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-title text-lg font-semibold text-on-surface">
            Public Roadmap Milestones
          </h2>
          <button
            type="button"
            onClick={() => setShowAdd((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container-high border border-outline font-label text-xs text-on-surface hover:border-primary cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Milestone</span>
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAddMilestone}
            className="rounded-lg bg-surface-container-low border border-outline p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
          >
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-on-surface-variant">Phase</span>
              <input
                type="text"
                required
                value={newPhase}
                onChange={(e) => setNewPhase(e.target.value)}
                className="rounded bg-surface-container border border-outline px-3 py-1.5 text-xs text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-on-surface-variant">Title</span>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="SDK Extensions"
                className="rounded bg-surface-container border border-outline px-3 py-1.5 text-xs text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-on-surface-variant">Expected Date</span>
              <input
                type="text"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="rounded bg-surface-container border border-outline px-3 py-1.5 text-xs text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-on-surface-variant">Status</span>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as RoadmapStatus)}
                className="rounded bg-surface-container border border-outline px-3 py-1.5 text-xs text-on-surface"
              >
                {ROADMAP_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 rounded bg-primary text-on-primary text-xs font-medium cursor-pointer"
            >
              Create
            </button>
            <label className="sm:col-span-2 lg:col-span-5 flex flex-col gap-1">
              <span className="text-[11px] text-on-surface-variant">Description</span>
              <input
                type="text"
                required
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Short summary of milestone deliverables..."
                className="rounded bg-surface-container border border-outline px-3 py-1.5 text-xs text-on-surface"
              />
            </label>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline">
              <tr>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant">Phase</th>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant">
                  Milestone Title
                </th>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant">
                  Expected Date
                </th>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant">Status</th>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant">Published</th>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant text-right">
                  Remove
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {milestones.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-mono text-xs text-secondary">{m.phaseLabel}</td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={m.title}
                      onChange={(e) => handleMilestoneChange(m.id, 'title', e.target.value)}
                      className="rounded bg-surface-container-low border border-outline px-2.5 py-1 text-xs text-on-surface w-full min-w-[160px]"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={m.expectedDate}
                      onChange={(e) => handleMilestoneChange(m.id, 'expectedDate', e.target.value)}
                      className="rounded bg-surface-container-low border border-outline px-2.5 py-1 font-mono text-xs text-on-surface-variant w-28"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={m.status}
                      onChange={(e) => handleMilestoneChange(m.id, 'status', e.target.value)}
                      className="rounded bg-surface-container-low border border-outline px-2.5 py-1 font-label text-xs text-on-surface"
                    >
                      {ROADMAP_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Publish ${m.title}`}
                      checked={m.isPublished}
                      onChange={(e) =>
                        handleMilestoneChange(m.id, 'isPublished', e.target.checked)
                      }
                      className="rounded bg-surface-container-low border-outline text-primary"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteMilestone(m)}
                      aria-label={`Delete ${m.title}`}
                      className="p-1.5 rounded text-error hover:bg-error-container/40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Operator Profile & Email Config */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-4">
          <h2 className="font-title text-lg font-semibold text-on-surface">
            Operator Profile &amp; Preferences
          </h2>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-on-surface">Operator Name</span>
            <input
              type="text"
              value={operatorName}
              onChange={(e) => setOperatorNameDraft(e.target.value)}
              className="rounded bg-surface-container-low border border-outline px-3.5 py-2 font-body text-sm text-on-surface"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-on-surface">
              Authenticated Operator Email
            </span>
            <input
              type="text"
              disabled
              value={user?.email || ''}
              className="rounded bg-surface-container-low border border-outline-variant px-3.5 py-2 font-mono text-xs text-on-surface-variant"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer pt-1">
            <span className="font-body text-xs text-on-surface">
              Notify admins on new waitlist spike
            </span>
            <input
              type="checkbox"
              checked={notifyOnSpike}
              onChange={(e) => setNotifyOnSpike(e.target.checked)}
              className="rounded bg-surface-container-low border-outline text-primary"
            />
          </label>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveProfileSettings}
            className="self-start inline-flex items-center gap-2 px-4 py-2 rounded bg-surface-container-high border border-outline text-on-surface font-label text-xs font-medium hover:border-primary cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile &amp; Preferences</span>
          </button>
        </div>

        <div className="rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-lg font-semibold text-on-surface">
              Email &amp; SMTP Configuration
            </h2>
            <span
              className={`font-label text-xs font-medium ${
                smtpStatus.configured ? 'text-success' : 'text-warning'
              }`}
            >
              {smtpStatus.configured ? 'Connected' : 'Not Configured'}
            </span>
          </div>

          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2">
            <p className="font-body text-xs text-on-surface-variant">
              Transport: <span className="font-mono text-on-surface">{smtpStatus.transport}</span>
            </p>
            <p className="font-body text-xs text-on-surface-variant">
              Sender: <span className="font-mono text-secondary">{smtpStatus.sender}</span>
            </p>
            <p className="font-body text-xs text-on-surface-variant">
              Daily Quota:{' '}
              <span className="font-mono text-on-surface tabular-nums">
                {dailyEmailsSent.toLocaleString()} / {dailyQuotaLimit.toLocaleString()}
              </span>
            </p>
          </div>

          <p className="font-body text-xs text-on-surface-variant leading-relaxed">
            Configure <code className="font-mono text-secondary">SMTP_HOST</code>,{' '}
            <code className="font-mono text-secondary">SMTP_PORT</code>,{' '}
            <code className="font-mono text-secondary">SMTP_USER</code>, and{' '}
            <code className="font-mono text-secondary">SMTP_PASS</code> in server environment
            secrets to enable live outbound SMTP email delivery.
          </p>
        </div>
      </section>

      {/* Audit Activity History */}
      <section className="rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-4">
        <h2 className="font-title text-lg font-semibold text-on-surface">
          Operator Audit Activity Log
        </h2>
        {activities.length === 0 ? (
          <p className="text-xs text-on-surface-variant">No operator events logged yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="border-b border-outline">
                <tr>
                  <th className="py-2 pr-4 font-label text-on-surface-variant">Action</th>
                  <th className="py-2 pr-4 font-label text-on-surface-variant">Details</th>
                  <th className="py-2 pr-4 font-label text-on-surface-variant">Operator</th>
                  <th className="py-2 font-label text-on-surface-variant text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {activities.map((act) => (
                  <tr key={act.id}>
                    <td className="py-2.5 pr-4 text-secondary font-medium">{act.action}</td>
                    <td className="py-2.5 pr-4 text-on-surface">{act.details}</td>
                    <td className="py-2.5 pr-4 text-on-surface-variant">{act.adminName}</td>
                    <td className="py-2.5 text-on-surface-variant text-right tabular-nums">
                      {formatRelativeTime(act.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminShell>
  );
}

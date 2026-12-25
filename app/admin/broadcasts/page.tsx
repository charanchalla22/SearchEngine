'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bold,
  Code,
  Italic,
  Link2,
  Loader2,
  MailCheck,
  Send,
  Trash2,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useAuth } from '@/components/AuthContext';
import { fetchAllWaitlistApplicants } from '@/lib/services/waitlist.service';
import {
  createOrSaveBroadcastCampaign,
  deleteAnnouncementAdmin,
  fetchAllAnnouncementsAdmin,
  fetchAllBroadcastsAdmin,
  fetchRecentEmailLogsAdmin,
  filterBroadcastRecipients,
  recordEmailDeliveryLogs,
  saveAnnouncementAdmin,
} from '@/lib/services/content.service';
import { formatFirestoreDate } from '@/lib/crypto-utils';
import {
  ANNOUNCEMENT_CATEGORIES,
  WAITLIST_ROLES,
  type AnnouncementCategory,
  type AnnouncementItem,
  type BroadcastAudience,
  type BroadcastCampaign,
  type BroadcastStatus,
  type EmailLogEntry,
  type WaitlistApplicant,
} from '@/types/leedscout';

export default function AdminBroadcastsPage() {
  const { user, adminProfile } = useAuth();
  const [applicants, setApplicants] = useState<WaitlistApplicant[]>([]);
  const [broadcasts, setBroadcasts] = useState<BroadcastCampaign[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [rightTab, setRightTab] = useState<'history' | 'announcements'>('history');

  // Composer state
  const [title, setTitle] = useState('Phase 2 Update: Structured JSON Extraction Engine');
  const [subject, setSubject] = useState('LeedScout Update: Structured JSON Extraction Engine');
  const [category, setCategory] = useState<AnnouncementCategory>('Development Progress');
  const [audience, setAudience] = useState<BroadcastAudience>('verified');
  const [targetRole, setTargetRole] = useState<string>('Developer');
  const [body, setBody] = useState(
    'We have completed the first milestone of our structured extraction engine. Verified waitlist members will receive Phase 3 sandbox invitations shortly.'
  );
  const [publishToUpdates, setPublishToUpdates] = useState(true);
  const [includeUnsubscribe, setIncludeUnsubscribe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const loadAll = async () => {
    const [wl, bc, ann, logs] = await Promise.all([
      fetchAllWaitlistApplicants(),
      fetchAllBroadcastsAdmin(),
      fetchAllAnnouncementsAdmin(),
      fetchRecentEmailLogsAdmin(),
    ]);
    setApplicants(wl);
    setBroadcasts(bc);
    setAnnouncements(ann);
    setEmailLogs(logs);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchAllWaitlistApplicants(),
      fetchAllBroadcastsAdmin(),
      fetchAllAnnouncementsAdmin(),
      fetchRecentEmailLogsAdmin(),
    ])
      .then(([wl, bc, ann, logs]) => {
        if (!active) return;
        setApplicants(wl);
        setBroadcasts(bc);
        setAnnouncements(ann);
        setEmailLogs(logs);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const eligibleRecipients = useMemo(
    () => filterBroadcastRecipients(applicants, audience, targetRole),
    [applicants, audience, targetRole]
  );

  const stats = useMemo(() => {
    const totalRecipients = broadcasts.reduce((s, c) => s + (c.recipientCount || 0), 0);
    const sent = emailLogs.filter((l) => l.status === 'sent').length;
    const failed = emailLogs.filter((l) => l.status === 'failed').length;
    const pending = emailLogs.filter((l) => l.status === 'pending').length;
    return { totalRecipients, sent, failed, pending };
  }, [broadcasts, emailLogs]);

  const insertSnippet = (before: string, after = '') => {
    const el = bodyRef.current;
    if (!el) return;
    const start = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const selected = body.slice(start, end) || 'text';
    const next = body.slice(0, start) + before + selected + after + body.slice(end);
    setBody(next);
  };

  const handleSaveDraft = async () => {
    if (!user) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      await createOrSaveBroadcastCampaign({
        title,
        subject,
        category,
        emailContent: body,
        targetAudience: audience,
        targetRole: audience === 'role_specific' ? targetRole : '',
        recipientCount: eligibleRecipients.length,
        sentCount: 0,
        failedCount: 0,
        pendingCount: eligibleRecipients.length,
        status: 'Draft',
        publishToUpdates,
        includeUnsubscribe,
        adminUid: user.uid,
        adminName: adminProfile?.name || user.displayName || 'Admin',
      });
      await loadAll();
      setFeedback({ tone: 'success', text: 'Draft saved to Broadcast History.' });
    } catch (err) {
      setFeedback({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Could not save draft.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendTest = async () => {
    if (!user || !user.email) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          mode: 'test_email',
          subject: `[TEST] ${subject}`,
          bodyText: body,
          recipients: [{ id: user.uid, email: user.email, fullName: adminProfile?.name || 'Admin' }],
          includeUnsubscribe,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send test email');
      setFeedback({
        tone: 'success',
        text: data.smtpConfigured
          ? `Test email dispatched to ${user.email}.`
          : `SMTP is not configured in environment variables—simulated test preview for ${user.email}.`,
      });
    } catch (err) {
      setFeedback({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Test email failed.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublishAndSend = async () => {
    if (!user) return;
    setSubmitting(true);
    setFeedback(null);
    const adminName = adminProfile?.name || user.displayName || 'Admin';

    try {
      // 1. Publish website announcement if toggled
      if (publishToUpdates) {
        const shortDesc = body.split('\n')[0].slice(0, 240);
        await saveAnnouncementAdmin({
          title,
          shortDescription: shortDesc.length >= 5 ? shortDesc : title,
          content: body,
          category,
          status: 'published',
          authorUid: user.uid,
          authorName: adminName,
        });
      }

      // 2. Dispatch emails in batches of 50 if recipients exist
      const idToken = await user.getIdToken();
      let sentCount = 0;
      let failedCount = 0;
      let pendingCount = 0;
      let smtpWasConfigured = false;

      const allResults: Array<{
        recipientId: string;
        recipientEmail: string;
        status: 'sent' | 'failed' | 'pending' | 'skipped_unsubscribed';
        lastError?: string;
      }> = [];

      for (let i = 0; i < eligibleRecipients.length; i += 50) {
        const chunk = eligibleRecipients.slice(i, i + 50);
        const res = await fetch('/api/email/send', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            mode: 'broadcast_batch',
            subject,
            bodyText: body,
            recipients: chunk.map((r) => ({
              id: r.applicantId,
              email: r.email,
              fullName: r.fullName,
              referenceId: r.referenceId,
            })),
            includeUnsubscribe,
          }),
        });
        const data = await res.json();
        if (data.smtpConfigured) smtpWasConfigured = true;
        if (Array.isArray(data.results)) {
          for (const item of data.results) {
            allResults.push(item);
            if (item.status === 'sent') sentCount += 1;
            else if (item.status === 'failed') failedCount += 1;
            else pendingCount += 1;
          }
        }
      }

      let finalStatus: BroadcastStatus = 'Completed';
      if (eligibleRecipients.length === 0) finalStatus = 'Completed';
      else if (!smtpWasConfigured) finalStatus = 'Queued';
      else if (failedCount > 0 && sentCount > 0) finalStatus = 'Partially Failed';
      else if (failedCount > 0 && sentCount === 0) finalStatus = 'Failed';

      const campaignId = await createOrSaveBroadcastCampaign({
        title,
        subject,
        category,
        emailContent: body,
        targetAudience: audience,
        targetRole: audience === 'role_specific' ? targetRole : '',
        recipientCount: eligibleRecipients.length,
        sentCount,
        failedCount,
        pendingCount,
        status: finalStatus,
        publishToUpdates,
        includeUnsubscribe,
        adminUid: user.uid,
        adminName,
      });

      if (allResults.length > 0) {
        await recordEmailDeliveryLogs(campaignId, allResults);
      }

      await loadAll();
      setFeedback({
        tone: 'success',
        text:
          eligibleRecipients.length === 0
            ? 'Published update to the public website (0 eligible email recipients in selected audience).'
            : smtpWasConfigured
              ? `Broadcast completed: ${sentCount} sent, ${failedCount} failed${publishToUpdates ? ', and published to public Updates' : ''}.`
              : `Campaign queued for ${eligibleRecipients.length} recipients (SMTP unconfigured — logged as pending)${publishToUpdates ? ' and published to public Updates' : ''}.`,
      });
    } catch (err) {
      setFeedback({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Broadcast failed.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAnnouncementStatus = async (item: AnnouncementItem) => {
    if (!user) return;
    await saveAnnouncementAdmin({
      id: item.id,
      title: item.title,
      shortDescription: item.shortDescription,
      content: item.content,
      category: item.category,
      coverImage: item.coverImage,
      status: item.status === 'published' ? 'draft' : 'published',
      authorUid: user.uid,
      authorName: adminProfile?.name || user.displayName || 'Admin',
    });
    await loadAll();
  };

  const handleDeleteAnnouncement = async (item: AnnouncementItem) => {
    if (!user) return;
    await deleteAnnouncementAdmin(
      item.id,
      item.title,
      user.uid,
      adminProfile?.name || user.displayName || 'Admin'
    );
    await loadAll();
  };

  return (
    <AdminShell>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
            Broadcasts &amp; Announcements
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Compose public website updates and send targeted email notifications to waitlisted
            users.
          </p>
        </div>
      </header>

      {/* Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg bg-surface-container border border-outline p-4">
          <p className="font-label text-xs text-on-surface-variant">Total Campaign Targets</p>
          <p className="font-headline text-2xl font-bold text-on-surface tabular-nums mt-1">
            {loading ? '—' : stats.totalRecipients.toLocaleString()}
          </p>
        </div>
        <div className="rounded-lg bg-surface-container border border-outline p-4">
          <p className="font-label text-xs text-on-surface-variant">Successfully Sent</p>
          <p className="font-headline text-2xl font-bold text-success tabular-nums mt-1">
            {loading ? '—' : stats.sent.toLocaleString()}
          </p>
        </div>
        <div className="rounded-lg bg-surface-container border border-outline p-4">
          <p className="font-label text-xs text-on-surface-variant">Failed Deliveries</p>
          <p className="font-headline text-2xl font-bold text-error tabular-nums mt-1">
            {loading ? '—' : stats.failed.toLocaleString()}
          </p>
        </div>
        <div className="rounded-lg bg-surface-container border border-outline p-4">
          <p className="font-label text-xs text-on-surface-variant">Pending / Queued</p>
          <p className="font-headline text-2xl font-bold text-warning tabular-nums mt-1">
            {loading ? '—' : stats.pending.toLocaleString()}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Composer */}
        <div className="lg:col-span-7 rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-5">
          <h2 className="font-title text-lg font-semibold text-on-surface">
            Create Announcement &amp; Broadcast
          </h2>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-on-surface">
              Announcement Title
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded bg-surface-container-low border border-outline px-3.5 py-2.5 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-on-surface">Email Subject</span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="rounded bg-surface-container-low border border-outline px-3.5 py-2.5 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-medium text-on-surface">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AnnouncementCategory)}
                className="rounded bg-surface-container-low border border-outline px-3.5 py-2.5 font-body text-sm text-on-surface"
              >
                {ANNOUNCEMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-medium text-on-surface">
                Target Audience ({eligibleRecipients.length} eligible)
              </span>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as BroadcastAudience)}
                className="rounded bg-surface-container-low border border-outline px-3.5 py-2.5 font-body text-sm text-on-surface"
              >
                <option value="verified">Verified Users Only</option>
                <option value="all">All Eligible Waitlist Users</option>
                <option value="developers_founders">Developers &amp; Founders</option>
                <option value="role_specific">Specific Role</option>
              </select>
            </label>
          </div>

          {audience === 'role_specific' && (
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-medium text-on-surface">Select Role</span>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="rounded bg-surface-container-low border border-outline px-3.5 py-2.5 font-body text-sm text-on-surface"
              >
                {WAITLIST_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* Editor */}
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-on-surface">
              Announcement Body
            </span>
            <div className="rounded-lg border border-outline bg-surface-container-low overflow-hidden">
              <div className="px-3 py-2 border-b border-outline flex items-center gap-2 bg-surface-container-high">
                <button
                  type="button"
                  onClick={() => insertSnippet('**', '**')}
                  aria-label="Bold"
                  className="p-1.5 rounded hover:bg-surface-container text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet('_', '_')}
                  aria-label="Italic"
                  className="p-1.5 rounded hover:bg-surface-container text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  <Italic className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet('`', '`')}
                  aria-label="Code"
                  className="p-1.5 rounded hover:bg-surface-container text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  <Code className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet('[', '](https://leedscout.dev)')}
                  aria-label="Link"
                  className="p-1.5 rounded hover:bg-surface-container text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  <Link2 className="w-4 h-4" />
                </button>
              </div>
              <textarea
                ref={bodyRef}
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full bg-transparent border-0 p-3.5 font-body text-sm text-on-surface focus:ring-0 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-outline-variant">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={publishToUpdates}
                onChange={(e) => setPublishToUpdates(e.target.checked)}
                className="rounded bg-surface-container-low border-outline text-primary"
              />
              <span className="font-body text-xs text-on-surface">
                Publish to public website Updates section
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeUnsubscribe}
                onChange={(e) => setIncludeUnsubscribe(e.target.checked)}
                className="rounded bg-surface-container-low border-outline text-primary"
              />
              <span className="font-body text-xs text-on-surface">Include unsubscribe link</span>
            </label>
          </div>

          {feedback && (
            <div
              className={`rounded border px-4 py-2.5 text-xs ${
                feedback.tone === 'success'
                  ? 'bg-success-container border-success/40 text-on-success-container'
                  : 'bg-error-container border-error/40 text-on-error-container'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={handleSendTest}
              className="px-4 py-2 rounded bg-surface-container-high border border-outline text-on-surface font-label text-xs font-medium hover:border-primary cursor-pointer"
            >
              Send Test Email
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSaveDraft}
              className="px-4 py-2 rounded bg-surface-container-high border border-outline text-on-surface font-label text-xs font-medium hover:border-primary cursor-pointer"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={submitting || title.trim().length < 3 || body.trim().length < 10}
              onClick={handlePublishAndSend}
              className="inline-flex items-center gap-2 px-5 py-2 rounded bg-primary text-on-primary font-label text-sm font-medium hover:bg-secondary transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>Publish &amp; Send Broadcast</span>
            </button>
          </div>
        </div>

        {/* History & Announcements Tabs */}
        <div className="lg:col-span-5 rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-4">
          <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded border border-outline self-start">
            <button
              type="button"
              onClick={() => setRightTab('history')}
              className={`px-3 py-1.5 rounded font-label text-xs font-medium cursor-pointer ${
                rightTab === 'history'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Broadcast History ({broadcasts.length})
            </button>
            <button
              type="button"
              onClick={() => setRightTab('announcements')}
              className={`px-3 py-1.5 rounded font-label text-xs font-medium cursor-pointer ${
                rightTab === 'announcements'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Website Updates ({announcements.length})
            </button>
          </div>

          {rightTab === 'history' ? (
            broadcasts.length === 0 ? (
              <p className="text-xs text-on-surface-variant py-6">
                No broadcast campaigns recorded yet.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {broadcasts.map((c) => (
                  <article
                    key={c.id}
                    className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-label text-secondary">{c.category}</span>
                      <span
                        className={`font-label font-medium ${
                          c.status === 'Completed'
                            ? 'text-success'
                            : c.status === 'Failed'
                              ? 'text-error'
                              : 'text-warning'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <h3 className="font-title text-sm font-semibold text-on-surface">{c.title}</h3>
                    <p className="font-body text-xs text-on-surface-variant tabular-nums">
                      {formatFirestoreDate(c.createdAt)} · {c.sentCount} / {c.recipientCount}{' '}
                      delivered
                    </p>
                  </article>
                ))}
              </div>
            )
          ) : announcements.length === 0 ? (
            <p className="text-xs text-on-surface-variant py-6">
              No website announcements found.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {announcements.map((ann) => (
                <article
                  key={ann.id}
                  className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-label text-secondary">{ann.category}</span>
                    <span
                      className={`font-label font-medium capitalize ${
                        ann.status === 'published' ? 'text-success' : 'text-warning'
                      }`}
                    >
                      {ann.status}
                    </span>
                  </div>
                  <h3 className="font-title text-sm font-semibold text-on-surface">{ann.title}</h3>
                  <div className="flex items-center justify-between pt-2 border-t border-outline-variant text-xs">
                    <button
                      type="button"
                      onClick={() => handleToggleAnnouncementStatus(ann)}
                      className="inline-flex items-center gap-1 text-primary hover:text-secondary cursor-pointer"
                    >
                      <MailCheck className="w-3.5 h-3.5" />
                      <span>{ann.status === 'published' ? 'Unpublish' : 'Publish'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAnnouncement(ann)}
                      className="inline-flex items-center gap-1 text-error hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </AdminShell>
  );
}

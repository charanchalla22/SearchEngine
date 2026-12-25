'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useAuth } from '@/components/AuthContext';
import {
  bulkUpdateWaitlistStatus,
  deleteWaitlistApplicant,
  fetchAllWaitlistApplicants,
  fetchApplicantHistory,
  updateApplicantModeration,
} from '@/lib/services/waitlist.service';
import { convertToDate, escapeCsvCell, formatFirestoreDate, formatRelativeTime } from '@/lib/crypto-utils';
import {
  WAITLIST_ROLES,
  WAITLIST_STATUSES,
  type StatusHistoryEvent,
  type WaitlistApplicant,
  type WaitlistStatus,
} from '@/types/leedscout';

const PAGE_SIZE = 10;

export default function AdminWaitlistPage() {
  const { user, adminProfile } = useAuth();
  const [applicants, setApplicants] = useState<WaitlistApplicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState<'ALL' | '30D' | '7D' | 'TODAY'>('ALL');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Drawer state
  const [drawerApplicant, setDrawerApplicant] = useState<WaitlistApplicant | null>(null);
  const [drawerNotes, setDrawerNotes] = useState('');
  const [drawerReason, setDrawerReason] = useState('');
  const [history, setHistory] = useState<StatusHistoryEvent[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmReject, setConfirmReject] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [referenceNowMs, setReferenceNowMs] = useState(0);

  useEffect(() => {
    let active = true;
    fetchAllWaitlistApplicants()
      .then((list) => {
        if (!active) return;
        setApplicants(list);
        setReferenceNowMs(Date.now());
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const now = referenceNowMs;
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    return applicants.filter((a) => {
      const matchQ =
        !q ||
        a.fullName.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.referenceId.toLowerCase().includes(q) ||
        (a.organization || '').toLowerCase().includes(q);
      const matchR = roleFilter === 'ALL' || a.role === roleFilter;
      const matchS = statusFilter === 'ALL' || a.status === statusFilter;

      let matchD = true;
      if (now > 0) {
        const createdMs = convertToDate(a.createdAt)?.getTime() ?? 0;
        if (dateFilter === 'TODAY') matchD = createdMs >= startOfToday.getTime();
        else if (dateFilter === '7D') matchD = createdMs >= now - 7 * 86_400_000;
        else if (dateFilter === '30D') matchD = createdMs >= now - 30 * 86_400_000;
      }

      return matchQ && matchR && matchS && matchD;
    });
  }, [applicants, searchQuery, roleFilter, statusFilter, dateFilter, referenceNowMs]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openDrawer = async (applicant: WaitlistApplicant) => {
    setDrawerApplicant(applicant);
    setDrawerNotes(applicant.adminNotes || '');
    setDrawerReason('');
    setConfirmReject(false);
    setConfirmDelete(false);
    setHistoryLoading(true);
    try {
      const evs = await fetchApplicantHistory(applicant.applicantId);
      setHistory(evs);
    } catch {
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleModeration = async (newStatus: WaitlistStatus) => {
    if (!drawerApplicant || !user) return;
    setSaving(true);
    try {
      await updateApplicantModeration({
        applicant: drawerApplicant,
        newStatus,
        adminNotes: drawerNotes,
        reason: drawerReason,
        adminUid: user.uid,
        adminEmail: user.email || '',
        adminName: adminProfile?.name || user.displayName || 'Admin',
      });

      const updated: WaitlistApplicant = {
        ...drawerApplicant,
        status: newStatus,
        adminNotes: drawerNotes,
      };
      setDrawerApplicant(updated);
      setApplicants((prev) =>
        prev.map((a) => (a.applicantId === updated.applicantId ? updated : a))
      );
      setConfirmReject(false);
      setDrawerReason('');
      const evs = await fetchApplicantHistory(updated.applicantId);
      setHistory(evs);
      showToast(`Updated ${updated.referenceId} to ${newStatus}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!drawerApplicant || !user) return;
    setSaving(true);
    try {
      await deleteWaitlistApplicant({
        applicant: drawerApplicant,
        adminUid: user.uid,
        adminName: adminProfile?.name || user.displayName || 'Admin',
      });
      setApplicants((prev) =>
        prev.filter((a) => a.applicantId !== drawerApplicant.applicantId)
      );
      setDrawerApplicant(null);
      setConfirmDelete(false);
      showToast('Applicant record deleted');
    } finally {
      setSaving(false);
    }
  };

  const handleBulk = async (newStatus: WaitlistStatus) => {
    if (!user || selectedIds.size === 0) return;
    const targets = applicants.filter((a) => selectedIds.has(a.applicantId));
    setSaving(true);
    try {
      await bulkUpdateWaitlistStatus({
        applicants: targets,
        newStatus,
        adminUid: user.uid,
        adminEmail: user.email || '',
        adminName: adminProfile?.name || user.displayName || 'Admin',
      });
      setApplicants((prev) =>
        prev.map((a) => (selectedIds.has(a.applicantId) ? { ...a, status: newStatus } : a))
      );
      setSelectedIds(new Set());
      showToast(`Updated ${targets.length} applicants to ${newStatus}`);
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Reference ID',
      'Full Name',
      'Email',
      'Organization',
      'Role',
      'Use Case',
      'Status',
      'Registered Date',
    ];
    const rows = filtered.map((a) => [
      escapeCsvCell(a.referenceId),
      escapeCsvCell(a.fullName),
      escapeCsvCell(a.email),
      escapeCsvCell(a.organization || ''),
      escapeCsvCell(a.role),
      escapeCsvCell(a.useCase),
      escapeCsvCell(a.status),
      escapeCsvCell(formatFirestoreDate(a.createdAt)),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `leedscout-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const toggleAllVisible = (checked: boolean) => {
    if (!checked) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(paginated.map((a) => a.applicantId)));
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const statusTone = (status: WaitlistStatus) => {
    if (status === 'Accepted') return 'text-success';
    if (status === 'Rejected') return 'text-error';
    if (status === 'Under Review') return 'text-secondary';
    return 'text-warning';
  };

  return (
    <AdminShell>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
            Waitlist Management
          </h1>
          <p className="font-body text-sm text-on-surface-variant">
            Review, filter, accept, reject, and export registered waitlist applicants.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-surface-container-high border border-outline text-on-surface font-label text-sm font-medium hover:border-primary transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </header>

      {toast && (
        <div className="rounded-lg bg-success-container border border-success/40 px-4 py-2.5 flex items-center gap-2 text-xs text-on-success-container">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Filters */}
      <section className="rounded-lg bg-surface-container border border-outline p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative flex items-center">
          <Search
            className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, or ID..."
            className="w-full rounded bg-surface-container-low border border-outline pl-9 pr-3 py-2 font-body text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="rounded bg-surface-container-low border border-outline px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
        >
          <option value="ALL">All Roles</option>
          {WAITLIST_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by verification status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded bg-surface-container-low border border-outline px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {WAITLIST_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by registration date"
          value={dateFilter}
          onChange={(e) => {
            setDateFilter(e.target.value as 'ALL' | '30D' | '7D' | 'TODAY');
            setReferenceNowMs(Date.now());
            setPage(1);
          }}
          className="rounded bg-surface-container-low border border-outline px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
        >
          <option value="ALL">All Time</option>
          <option value="30D">Last 30 Days</option>
          <option value="7D">Last 7 Days</option>
          <option value="TODAY">Today</option>
        </select>
      </section>

      {/* Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div className="rounded-lg bg-primary-container/60 border border-primary/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="font-label text-xs font-medium text-on-primary-container tabular-nums">
            {selectedIds.size} applicant{selectedIds.size === 1 ? '' : 's'} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleBulk('Accepted')}
              className="px-3 py-1.5 rounded bg-success-container border border-success/40 text-on-success-container text-xs font-medium cursor-pointer"
            >
              Accept Selected
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleBulk('Under Review')}
              className="px-3 py-1.5 rounded bg-surface-container-high border border-outline text-on-surface text-xs font-medium cursor-pointer"
            >
              Mark Under Review
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleBulk('Rejected')}
              className="px-3 py-1.5 rounded bg-error-container border border-error/40 text-on-error-container text-xs font-medium cursor-pointer"
            >
              Reject Selected
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl bg-surface-container border border-outline overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline">
              <tr>
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all on page"
                    checked={
                      paginated.length > 0 &&
                      paginated.every((a) => selectedIds.has(a.applicantId))
                    }
                    onChange={(e) => toggleAllVisible(e.target.checked)}
                    className="rounded bg-surface-container border-outline text-primary"
                  />
                </th>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant">
                  Applicant ID
                </th>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant">Full Name</th>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant">
                  Email Address
                </th>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant">
                  Organization
                </th>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant">Role</th>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant">Date</th>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant">Status</th>
                <th className="px-4 py-3 font-label text-xs text-on-surface-variant text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-xs text-on-surface-variant">
                    <Loader2 className="w-5 h-5 animate-spin inline-block mr-2" />
                    Loading waitlist queue...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-xs text-on-surface-variant">
                    No applicants match your current filter criteria.
                  </td>
                </tr>
              ) : (
                paginated.map((a) => (
                  <tr
                    key={a.applicantId}
                    className="hover:bg-surface-container-high transition-colors duration-100"
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${a.fullName}`}
                        checked={selectedIds.has(a.applicantId)}
                        onChange={() => toggleRow(a.applicantId)}
                        className="rounded bg-surface-container border-outline text-primary"
                      />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-secondary tabular-nums whitespace-nowrap">
                      {a.referenceId}
                    </td>
                    <td className="px-4 py-3 font-body text-sm text-on-surface whitespace-nowrap">
                      {a.fullName}
                    </td>
                    <td className="px-4 py-3 font-body text-xs text-on-surface-variant">
                      {a.email}
                    </td>
                    <td className="px-4 py-3 font-body text-xs text-on-surface-variant">
                      {a.organization || 'â€”'}
                    </td>
                    <td className="px-4 py-3 font-body text-xs text-on-surface">{a.role}</td>
                    <td className="px-4 py-3 font-mono text-xs text-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatFirestoreDate(a.createdAt)}
                    </td>
                    <td className={`px-4 py-3 font-label text-xs font-medium whitespace-nowrap ${statusTone(a.status)}`}>
                      {a.status}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openDrawer(a)}
                        className="px-3 py-1 rounded bg-surface-container-high border border-outline font-label text-xs text-on-surface hover:border-primary cursor-pointer whitespace-nowrap"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-outline-variant flex items-center justify-between">
          <span className="font-body text-xs text-on-surface-variant tabular-nums">
            Showing {paginated.length} of {filtered.length} matching applicants (Page {currentPage}{' '}
            of {totalPages})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded bg-surface-container-low border border-outline font-label text-xs text-on-surface-variant disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded bg-surface-container-low border border-outline font-label text-xs text-on-surface disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Applicant Detail Slide-Over Drawer */}
      {drawerApplicant && (
        <div
          className="fixed inset-0 z-50 bg-background/75 backdrop-blur-sm flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-name"
          onClick={() => setDrawerApplicant(null)}
        >
          <div
            className="w-full max-w-md bg-surface-container border-l border-outline p-6 flex flex-col gap-5 overflow-y-auto min-h-screen"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
              <div>
                <span className="font-mono text-xs text-secondary tabular-nums">
                  {drawerApplicant.referenceId}
                </span>
                <h2 id="drawer-name" className="font-headline text-lg font-semibold text-on-surface mt-0.5">
                  {drawerApplicant.fullName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerApplicant(null)}
                aria-label="Close applicant details"
                className="w-8 h-8 rounded bg-surface-container-high border border-outline flex items-center justify-center text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-left">
              <div className="rounded bg-surface-container-low border border-outline-variant p-3">
                <p className="font-label text-[11px] text-on-surface-variant">Email</p>
                <p className="font-body text-xs text-on-surface mt-0.5 break-all">
                  {drawerApplicant.email}
                </p>
              </div>
              <div className="rounded bg-surface-container-low border border-outline-variant p-3">
                <p className="font-label text-[11px] text-on-surface-variant">Organization</p>
                <p className="font-body text-xs text-on-surface mt-0.5">
                  {drawerApplicant.organization || 'â€”'}
                </p>
              </div>
              <div className="rounded bg-surface-container-low border border-outline-variant p-3">
                <p className="font-label text-[11px] text-on-surface-variant">Use Case</p>
                <p className="font-body text-xs text-on-surface mt-0.5">
                  {drawerApplicant.useCase}
                </p>
              </div>
              <div className="rounded bg-surface-container-low border border-outline-variant p-3">
                <p className="font-label text-[11px] text-on-surface-variant">Status</p>
                <p className={`font-label text-xs font-medium mt-0.5 ${statusTone(drawerApplicant.status)}`}>
                  {drawerApplicant.status}
                </p>
              </div>
            </div>

            {drawerApplicant.message && (
              <div className="rounded bg-surface-container-low border border-outline-variant p-3">
                <p className="font-label text-[11px] text-on-surface-variant mb-1">
                  Applicant Notes
                </p>
                <p className="font-body text-xs text-on-surface leading-relaxed">
                  {drawerApplicant.message}
                </p>
              </div>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-medium text-on-surface">
                Internal Admin Notes
              </span>
              <textarea
                rows={3}
                value={drawerNotes}
                onChange={(e) => setDrawerNotes(e.target.value)}
                placeholder="Add review notes or cohort assignment..."
                className="rounded bg-surface-container-low border border-outline px-3 py-2 font-body text-xs text-on-surface focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-medium text-on-surface">
                Status Change Reason (Optional)
              </span>
              <input
                type="text"
                value={drawerReason}
                onChange={(e) => setDrawerReason(e.target.value)}
                placeholder="e.g. Verified RAG cohort #1"
                className="rounded bg-surface-container-low border border-outline px-3 py-2 font-body text-xs text-on-surface focus:border-primary focus:outline-none"
              />
            </label>

            <div className="flex flex-col gap-2">
              <p className="font-label text-xs font-medium text-on-surface">Moderation Actions</p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleModeration('Verified')}
                  className="py-2 rounded bg-success-container text-on-success-container border border-success/40 font-label text-xs font-medium hover:opacity-90 cursor-pointer"
                >
                  Accept Applicant
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setConfirmReject(true)}
                  className="py-2 rounded bg-error-container text-on-error-container border border-error/40 font-label text-xs font-medium hover:opacity-90 cursor-pointer"
                >
                  Reject Application
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleModeration('Under Review')}
                  className="py-2 rounded bg-primary-container text-on-primary-container border border-primary/40 font-label text-xs font-medium cursor-pointer"
                >
                  Mark Under Review
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleModeration('Info Requested')}
                  className="py-2 rounded bg-surface-container-high border border-outline text-on-surface font-label text-xs font-medium cursor-pointer"
                >
                  Request Info
                </button>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleModeration(drawerApplicant.status)}
                className="w-full py-2 rounded bg-surface-container-high border border-outline text-on-surface font-label text-xs hover:border-primary cursor-pointer"
              >
                Save Notes Only
              </button>
            </div>

            {confirmReject && (
              <div className="rounded-lg bg-error-container/70 border border-error/50 p-3 flex flex-col gap-2">
                <p className="text-xs text-on-error-container font-medium">
                  Confirm rejecting {drawerApplicant.fullName}?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleModeration('Rejected')}
                    className="px-3 py-1.5 rounded bg-error text-on-error text-xs font-medium cursor-pointer"
                  >
                    Confirm Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReject(false)}
                    className="px-3 py-1.5 rounded bg-surface-container text-on-surface text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Status History */}
            <div className="pt-3 border-t border-outline-variant flex flex-col gap-2">
              <p className="font-label text-xs font-medium text-on-surface">Status History</p>
              {historyLoading ? (
                <p className="text-xs text-on-surface-variant">Loading history...</p>
              ) : history.length === 0 ? (
                <p className="text-xs text-on-surface-variant">
                  Initial registration status: Pending.
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {history.map((ev) => (
                    <li
                      key={ev.id}
                      className="rounded bg-surface-container-low border border-outline-variant p-2.5 text-xs"
                    >
                      <p className="text-on-surface">
                        {ev.previousStatus} â†’ <strong>{ev.newStatus}</strong>
                      </p>
                      {ev.reason && <p className="text-on-surface-variant mt-0.5">{ev.reason}</p>}
                      <p className="text-[11px] text-on-surface-variant mt-1">
                        {formatRelativeTime(ev.timestamp)} Â· {ev.adminEmail}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-3 border-t border-outline-variant">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-error hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Applicant Record</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleDelete}
                    className="px-3 py-1.5 rounded bg-error text-on-error text-xs font-medium cursor-pointer"
                  >
                    Permanently Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-1.5 rounded bg-surface-container-high text-on-surface text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}


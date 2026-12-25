import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { createSlug, generateDocId } from '@/lib/crypto-utils';
import { DEFAULT_ANNOUNCEMENTS, DEFAULT_ROADMAP_ITEMS } from '@/lib/seed-defaults';
import type {
  ActivityLogEntry,
  AnnouncementCategory,
  AnnouncementItem,
  AnnouncementStatus,
  BroadcastAudience,
  BroadcastCampaign,
  BroadcastStatus,
  EmailLogEntry,
  PlatformSettings,
  RoadmapMilestone,
  RoadmapStatus,
  WaitlistApplicant,
} from '@/types/leedscout';

// PUBLIC READS
export async function fetchPublishedAnnouncements(): Promise<AnnouncementItem[]> {
  try {
    const q = query(
      collection(db, 'announcements'),
      where('status', '==', 'published'),
      orderBy('publishedAt', 'desc')
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_ANNOUNCEMENTS.map((a) => ({
        ...a,
        publishedAt: null,
        createdAt: null,
        updatedAt: null,
      }));
    }
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnnouncementItem, 'id'>) }));
  } catch (err) {
    // Fallback if composite index hasn't finished building yet: query without orderBy and sort client-side
    try {
      const qFallback = query(collection(db, 'announcements'), where('status', '==', 'published'));
      const snap = await getDocs(qFallback);
      if (snap.empty) {
        return DEFAULT_ANNOUNCEMENTS.map((a) => ({
          ...a,
          publishedAt: null,
          createdAt: null,
          updatedAt: null,
        }));
      }
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<AnnouncementItem, 'id'>) }))
        .sort((a, b) => (b.publishedAt?.toMillis?.() ?? 0) - (a.publishedAt?.toMillis?.() ?? 0));
    } catch {
      console.warn('Public announcements fallback used:', err);
      return DEFAULT_ANNOUNCEMENTS.map((a) => ({
        ...a,
        publishedAt: null,
        createdAt: null,
        updatedAt: null,
      }));
    }
  }
}

export async function fetchPublishedRoadmap(): Promise<RoadmapMilestone[]> {
  try {
    const q = query(collection(db, 'roadmap'), where('isPublished', '==', true));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_ROADMAP_ITEMS.map((r) => ({ ...r, createdAt: null, updatedAt: null }));
    }
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<RoadmapMilestone, 'id'>) }))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (err) {
    console.warn('Public roadmap fallback used:', err);
    return DEFAULT_ROADMAP_ITEMS.map((r) => ({ ...r, createdAt: null, updatedAt: null }));
  }
}

// ADMIN READS & WRITES: ANNOUNCEMENTS
export async function fetchAllAnnouncementsAdmin(): Promise<AnnouncementItem[]> {
  try {
    const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnnouncementItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'announcements');
  }
}

export async function saveAnnouncementAdmin(params: {
  id?: string;
  title: string;
  shortDescription: string;
  content: string;
  category: AnnouncementCategory;
  coverImage?: string;
  status: AnnouncementStatus;
  authorUid: string;
  authorName: string;
}): Promise<string> {
  const id = params.id || generateDocId('ann');
  const slug = createSlug(params.title);
  const ref = doc(db, 'announcements', id);
  const batch = writeBatch(db);

  if (params.id) {
    batch.update(ref, {
      title: params.title.trim(),
      slug,
      shortDescription: params.shortDescription.trim(),
      content: params.content.trim(),
      category: params.category,
      coverImage: (params.coverImage || '').trim(),
      status: params.status,
      publishedAt: params.status === 'published' ? serverTimestamp() : null,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(ref, {
      title: params.title.trim(),
      slug,
      shortDescription: params.shortDescription.trim(),
      content: params.content.trim(),
      category: params.category,
      coverImage: (params.coverImage || '').trim(),
      status: params.status,
      publishedAt: params.status === 'published' ? serverTimestamp() : null,
      authorUid: params.authorUid,
      authorName: params.authorName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(doc(db, 'activity_logs', generateDocId('act')), {
    adminUid: params.authorUid,
    adminName: params.authorName,
    action: `${params.id ? 'Updated' : 'Created'} announcement (${params.status})`,
    entityType: 'announcement',
    entityId: id,
    details: params.title.trim().slice(0, 120),
    timestamp: serverTimestamp(),
  });

  try {
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `announcements/${id}`);
  }
}

export async function deleteAnnouncementAdmin(
  id: string,
  title: string,
  adminUid: string,
  adminName: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'announcements', id));
    await setDoc(doc(db, 'activity_logs', generateDocId('act')), {
      adminUid,
      adminName,
      action: 'Deleted announcement',
      entityType: 'announcement',
      entityId: id,
      details: title.slice(0, 120),
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `announcements/${id}`);
  }
}

// ADMIN READS & WRITES: ROADMAP
export async function fetchAllRoadmapAdmin(): Promise<RoadmapMilestone[]> {
  try {
    const snap = await getDocs(collection(db, 'roadmap'));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<RoadmapMilestone, 'id'>) }))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'roadmap');
  }
}

export async function upsertRoadmapMilestone(params: {
  id?: string;
  phaseLabel: string;
  title: string;
  description: string;
  status: RoadmapStatus;
  expectedDate: string;
  displayOrder: number;
  isPublished: boolean;
  adminUid: string;
  adminName: string;
}): Promise<string> {
  const id = params.id || generateDocId('phase');
  const ref = doc(db, 'roadmap', id);
  const batch = writeBatch(db);

  if (params.id) {
    batch.update(ref, {
      phaseLabel: params.phaseLabel.trim(),
      title: params.title.trim(),
      description: params.description.trim(),
      status: params.status,
      expectedDate: params.expectedDate.trim(),
      displayOrder: params.displayOrder,
      isPublished: params.isPublished,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(ref, {
      phaseLabel: params.phaseLabel.trim(),
      title: params.title.trim(),
      description: params.description.trim(),
      status: params.status,
      expectedDate: params.expectedDate.trim(),
      displayOrder: params.displayOrder,
      isPublished: params.isPublished,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(doc(db, 'activity_logs', generateDocId('act')), {
    adminUid: params.adminUid,
    adminName: params.adminName,
    action: `Updated roadmap milestone ${params.phaseLabel}`,
    entityType: 'roadmap',
    entityId: id,
    details: `${params.title} -> ${params.status}`,
    timestamp: serverTimestamp(),
  });

  try {
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `roadmap/${id}`);
  }
}

export async function deleteRoadmapMilestone(
  id: string,
  title: string,
  adminUid: string,
  adminName: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'roadmap', id));
    await setDoc(doc(db, 'activity_logs', generateDocId('act')), {
      adminUid,
      adminName,
      action: 'Deleted roadmap milestone',
      entityType: 'roadmap',
      entityId: id,
      details: title,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `roadmap/${id}`);
  }
}

// ADMIN READS & WRITES: BROADCASTS & EMAIL LOGS
export async function fetchAllBroadcastsAdmin(): Promise<BroadcastCampaign[]> {
  try {
    const q = query(collection(db, 'broadcasts'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BroadcastCampaign, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'broadcasts');
  }
}

export async function fetchRecentEmailLogsAdmin(): Promise<EmailLogEntry[]> {
  try {
    const q = query(collection(db, 'email_logs'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EmailLogEntry, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'email_logs');
  }
}

export function filterBroadcastRecipients(
  applicants: WaitlistApplicant[],
  targetAudience: BroadcastAudience,
  targetRole?: string
): WaitlistApplicant[] {
  const optedIn = applicants.filter((a) => a.emailPreferences?.announcements !== false);
  switch (targetAudience) {
    case 'verified':
      return optedIn.filter((a) => a.status === 'Verified');
    case 'developers_founders':
      return optedIn.filter((a) => a.role === 'Developer' || a.role === 'Founder');
    case 'role_specific':
      return targetRole ? optedIn.filter((a) => a.role === targetRole) : optedIn;
    case 'all':
    default:
      return optedIn;
  }
}

export async function createOrSaveBroadcastCampaign(params: {
  id?: string;
  title: string;
  subject: string;
  category: string;
  emailContent: string;
  targetAudience: BroadcastAudience;
  targetRole?: string;
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  pendingCount: number;
  status: BroadcastStatus;
  publishToUpdates: boolean;
  includeUnsubscribe: boolean;
  adminUid: string;
  adminName: string;
}): Promise<string> {
  const id = params.id || generateDocId('cmp');
  const ref = doc(db, 'broadcasts', id);
  const batch = writeBatch(db);

  if (params.id) {
    batch.update(ref, {
      title: params.title.trim(),
      subject: params.subject.trim(),
      category: params.category.trim(),
      emailContent: params.emailContent.trim(),
      targetAudience: params.targetAudience,
      targetRole: params.targetRole || '',
      recipientCount: params.recipientCount,
      sentCount: params.sentCount,
      failedCount: params.failedCount,
      pendingCount: params.pendingCount,
      status: params.status,
      publishToUpdates: params.publishToUpdates,
      includeUnsubscribe: params.includeUnsubscribe,
      completedAt: params.status === 'Completed' || params.status === 'Partially Failed' ? serverTimestamp() : null,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(ref, {
      title: params.title.trim(),
      subject: params.subject.trim(),
      category: params.category.trim(),
      emailContent: params.emailContent.trim(),
      targetAudience: params.targetAudience,
      targetRole: params.targetRole || '',
      recipientCount: params.recipientCount,
      sentCount: params.sentCount,
      failedCount: params.failedCount,
      pendingCount: params.pendingCount,
      status: params.status,
      publishToUpdates: params.publishToUpdates,
      includeUnsubscribe: params.includeUnsubscribe,
      scheduledAt: null,
      completedAt: params.status === 'Completed' || params.status === 'Partially Failed' ? serverTimestamp() : null,
      createdByUid: params.adminUid,
      createdByName: params.adminName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(doc(db, 'activity_logs', generateDocId('act')), {
    adminUid: params.adminUid,
    adminName: params.adminName,
    action: `Broadcast ${params.status.toLowerCase()}`,
    entityType: 'broadcast',
    entityId: id,
    details: `${params.title.trim().slice(0, 100)} · ${params.recipientCount} recipients`,
    timestamp: serverTimestamp(),
  });

  try {
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `broadcasts/${id}`);
  }
}

export async function recordEmailDeliveryLogs(
  campaignId: string,
  results: Array<{
    recipientId: string;
    recipientEmail: string;
    status: 'sent' | 'failed' | 'pending' | 'skipped_unsubscribed';
    lastError?: string;
  }>
): Promise<void> {
  if (results.length === 0) return;
  const batch = writeBatch(db);
  for (const r of results.slice(0, 200)) {
    const logId = generateDocId('eml');
    batch.set(doc(db, 'email_logs', logId), {
      campaignId,
      recipientEmail: r.recipientEmail,
      recipientId: r.recipientId,
      status: r.status,
      attempts: 1,
      lastError: (r.lastError || '').slice(0, 500),
      sentAt: r.status === 'sent' ? serverTimestamp() : null,
      createdAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'email_logs');
  }
}

// ACTIVITY LOGS & SETTINGS
export async function fetchActivityLogsAdmin(maxCount = 25): Promise<ActivityLogEntry[]> {
  try {
    const q = query(collection(db, 'activity_logs'), orderBy('timestamp', 'desc'), limit(maxCount));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLogEntry, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'activity_logs');
  }
}

export async function fetchPlatformSettingsAdmin(): Promise<PlatformSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'platform'));
    if (snap.exists()) {
      return snap.data() as PlatformSettings;
    }
    return {
      senderAddress: 'updates@leedscout.dev',
      dailyQuotaLimit: 10000,
      dailyEmailsSent: 0,
      notifyOnSpike: true,
      updatedAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/platform');
  }
}

export async function savePlatformSettingsAdmin(params: {
  senderAddress: string;
  dailyQuotaLimit: number;
  dailyEmailsSent: number;
  notifyOnSpike: boolean;
  adminUid: string;
  adminName: string;
}): Promise<void> {
  const ref = doc(db, 'settings', 'platform');
  try {
    await setDoc(ref, {
      senderAddress: params.senderAddress.trim(),
      dailyQuotaLimit: params.dailyQuotaLimit,
      dailyEmailsSent: params.dailyEmailsSent,
      notifyOnSpike: params.notifyOnSpike,
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'activity_logs', generateDocId('act')), {
      adminUid: params.adminUid,
      adminName: params.adminName,
      action: 'Updated platform settings',
      entityType: 'settings',
      entityId: 'platform',
      details: `Notification spike alert: ${params.notifyOnSpike ? 'Enabled' : 'Disabled'}`,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/platform');
  }
}

export async function updateAdminProfileName(
  uid: string,
  name: string,
  notifyOnSpike: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'admins', uid), {
      name: name.trim(),
      notifyOnSpike,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `admins/${uid}`);
  }
}

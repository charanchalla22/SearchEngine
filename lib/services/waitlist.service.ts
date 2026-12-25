import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { generateDocId, generateReferenceId, sha256Hex } from '@/lib/crypto-utils';
import type {
  EmailPreferences,
  StatusHistoryEvent,
  WaitlistApplicant,
  WaitlistLookup,
  WaitlistRole,
  WaitlistStatus,
  WaitlistUseCase,
} from '@/types/leedscout';

export interface RegisterWaitlistInput {
  fullName: string;
  email: string;
  organization?: string;
  role: WaitlistRole;
  useCase: WaitlistUseCase;
  message?: string;
  consent: boolean;
  registrationSource?: string;
}

export async function registerWaitlistApplicant(input: RegisterWaitlistInput): Promise<{
  applicantId: string;
  referenceId: string;
  emailPreferences: EmailPreferences;
}> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const applicantId = await sha256Hex(normalizedEmail);
  const referenceId = generateReferenceId();
  const emailPreferences: EmailPreferences = {
    essential: true,
    roadmap: true,
    announcements: true,
  };

  // Check lookup doc first to give a friendly duplicate error before write
  try {
    const existingLookup = await getDoc(doc(db, 'waitlist_lookup', applicantId));
    if (existingLookup.exists()) {
      throw new Error('DUPLICATE_EMAIL');
    }
  } catch (err) {
    if (err instanceof Error && err.message === 'DUPLICATE_EMAIL') {
      throw new Error('This email address is already registered on the LeedScout waitlist.');
    }
  }

  const batch = writeBatch(db);
  const waitlistRef = doc(db, 'waitlist', applicantId);
  const lookupRef = doc(db, 'waitlist_lookup', applicantId);

  batch.set(waitlistRef, {
    applicantId,
    referenceId,
    fullName: input.fullName.trim(),
    email: normalizedEmail,
    organization: (input.organization || '').trim(),
    role: input.role,
    useCase: input.useCase,
    message: (input.message || '').trim(),
    consent: true,
    emailVerified: false,
    status: 'Pending',
    adminNotes: '',
    registrationSource: input.registrationSource || 'landing-waitlist',
    emailPreferences,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(lookupRef, {
    applicantId,
    referenceId,
    role: input.role,
    status: 'Pending',
    emailVerified: false,
    emailPreferences,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes('already exists') || msg.toLowerCase().includes('permission')) {
      // Check if duplicate exists
      try {
        const check = await getDoc(lookupRef);
        if (check.exists()) {
          throw new Error('This email address is already registered on the LeedScout waitlist.');
        }
      } catch (inner) {
        if (inner instanceof Error && inner.message.includes('already registered')) {
          throw inner;
        }
      }
    }
    handleFirestoreError(error, OperationType.WRITE, `waitlist/${applicantId}`);
  }

  return { applicantId, referenceId, emailPreferences };
}

export async function lookupWaitlistStatusByEmail(
  email: string,
  referenceId?: string
): Promise<WaitlistLookup | null> {
  const applicantId = await sha256Hex(email);
  const path = `waitlist_lookup/${applicantId}`;
  try {
    const snap = await getDoc(doc(db, 'waitlist_lookup', applicantId));
    if (!snap.exists()) return null;
    const data = snap.data() as WaitlistLookup;
    if (referenceId && referenceId.trim().toUpperCase() !== data.referenceId.toUpperCase()) {
      return null;
    }
    return data;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateWaitlistEmailPreferences(
  applicantId: string,
  emailPreferences: EmailPreferences
): Promise<void> {
  const lookupRef = doc(db, 'waitlist_lookup', applicantId);
  try {
    await updateDoc(lookupRef, {
      emailPreferences: {
        essential: true,
        roadmap: Boolean(emailPreferences.roadmap),
        announcements: Boolean(emailPreferences.announcements),
      },
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `waitlist_lookup/${applicantId}`);
  }
}

export async function fetchAllWaitlistApplicants(): Promise<WaitlistApplicant[]> {
  try {
    const q = query(collection(db, 'waitlist'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as WaitlistApplicant);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'waitlist');
  }
}

export async function fetchApplicantHistory(applicantId: string): Promise<StatusHistoryEvent[]> {
  const path = `waitlist/${applicantId}/history`;
  try {
    const q = query(collection(db, 'waitlist', applicantId, 'history'), orderBy('timestamp', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<StatusHistoryEvent, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateApplicantModeration(params: {
  applicant: WaitlistApplicant;
  newStatus: WaitlistStatus;
  adminNotes: string;
  reason?: string;
  adminUid: string;
  adminEmail: string;
  adminName: string;
}): Promise<void> {
  const { applicant, newStatus, adminNotes, reason, adminUid, adminEmail, adminName } = params;
  const batch = writeBatch(db);
  const waitlistRef = doc(db, 'waitlist', applicant.applicantId);
  const lookupRef = doc(db, 'waitlist_lookup', applicant.applicantId);

  batch.update(waitlistRef, {
    status: newStatus,
    adminNotes: adminNotes.trim().slice(0, 2000),
    updatedAt: serverTimestamp(),
  });

  batch.update(lookupRef, {
    status: newStatus,
    updatedAt: serverTimestamp(),
  });

  if (newStatus !== applicant.status) {
    const histId = generateDocId('hist');
    batch.set(doc(db, 'waitlist', applicant.applicantId, 'history', histId), {
      previousStatus: applicant.status,
      newStatus,
      adminUid,
      adminEmail,
      reason: (reason || '').trim().slice(0, 500),
      timestamp: serverTimestamp(),
    });
  }

  const logId = generateDocId('act');
  batch.set(doc(db, 'activity_logs', logId), {
    adminUid,
    adminName,
    action: newStatus !== applicant.status ? `Updated applicant status to ${newStatus}` : 'Updated applicant notes',
    entityType: 'waitlist',
    entityId: applicant.referenceId,
    details: `${applicant.referenceId} (${applicant.fullName}) -> ${newStatus}`,
    timestamp: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `waitlist/${applicant.applicantId}`);
  }
}

export async function bulkUpdateWaitlistStatus(params: {
  applicants: WaitlistApplicant[];
  newStatus: WaitlistStatus;
  adminUid: string;
  adminEmail: string;
  adminName: string;
}): Promise<void> {
  const { applicants, newStatus, adminUid, adminEmail, adminName } = params;
  if (applicants.length === 0) return;

  const batch = writeBatch(db);
  for (const app of applicants.slice(0, 100)) {
    batch.update(doc(db, 'waitlist', app.applicantId), {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'waitlist_lookup', app.applicantId), {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });
    if (app.status !== newStatus) {
      batch.set(doc(db, 'waitlist', app.applicantId, 'history', generateDocId('hist')), {
        previousStatus: app.status,
        newStatus,
        adminUid,
        adminEmail,
        reason: 'Bulk moderation action',
        timestamp: serverTimestamp(),
      });
    }
  }

  batch.set(doc(db, 'activity_logs', generateDocId('act')), {
    adminUid,
    adminName,
    action: `Bulk updated ${applicants.length} applicants to ${newStatus}`,
    entityType: 'waitlist',
    entityId: 'bulk',
    details: `${applicants.length} records set to ${newStatus}`,
    timestamp: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'waitlist/bulk');
  }
}

export async function deleteWaitlistApplicant(params: {
  applicant: WaitlistApplicant;
  adminUid: string;
  adminName: string;
}): Promise<void> {
  const { applicant, adminUid, adminName } = params;
  try {
    await deleteDoc(doc(db, 'waitlist', applicant.applicantId));
    await deleteDoc(doc(db, 'waitlist_lookup', applicant.applicantId));
    const batch = writeBatch(db);
    batch.set(doc(db, 'activity_logs', generateDocId('act')), {
      adminUid,
      adminName,
      action: 'Deleted waitlist applicant',
      entityType: 'waitlist',
      entityId: applicant.referenceId,
      details: `Removed ${applicant.referenceId} (${applicant.fullName})`,
      timestamp: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `waitlist/${applicant.applicantId}`);
  }
}

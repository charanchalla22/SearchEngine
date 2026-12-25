import { apiRequest } from "@/lib/api-client";

import type {
  EmailPreferences,
  StatusHistoryEvent,
  WaitlistApplicant,
  WaitlistLookup,
  WaitlistRole,
  WaitlistStatus,
  WaitlistUseCase,
} from "@/types/leedscout";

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

interface WaitlistResponse {
  applicantId: string;
  referenceId: string;
  status?: WaitlistStatus;
  emailPreferences: EmailPreferences;
  alreadyRegistered?: boolean;
  registeredAt?: string | Date;
}

export async function registerWaitlistApplicant(
  input: RegisterWaitlistInput
): Promise<{
  applicantId: string;
  referenceId: string;
  emailPreferences: EmailPreferences;
}> {
  const result = await apiRequest<WaitlistResponse>("/api/waitlist/join", {
    method: "POST",
    body: JSON.stringify(input),
  });

  if (result.alreadyRegistered) {
    throw new Error(
      "This email address is already registered on the LeedScout waitlist."
    );
  }

  return {
    applicantId: result.applicantId,
    referenceId: result.referenceId,
    emailPreferences: result.emailPreferences || {
      essential: true,
      roadmap: true,
      announcements: true,
    },
  };
}

export async function lookupWaitlistStatusByEmail(
  email: string,
  referenceId?: string
): Promise<WaitlistLookup | null> {
  if (!email.trim() || !referenceId?.trim()) {
    return null;
  }

  const result = await apiRequest<any>("/api/waitlist/lookup", {
    method: "POST",
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      referenceId: referenceId.trim().toUpperCase(),
    }),
  });

  if (!result?.registered) {
    return null;
  }

  return {
    applicantId: result.applicantId,
    referenceId: result.referenceId,
    role: result.role || "Other",
    status: result.status,
    emailVerified: Boolean(result.emailVerified),
    emailPreferences: result.emailPreferences || {
      essential: true,
      roadmap: true,
      announcements: true,
    },
    createdAt: result.createdAt,
    updatedAt: result.updatedAt,
  };
}

export async function updateWaitlistEmailPreferences(
  applicantId: string,
  emailPreferences: EmailPreferences
): Promise<void> {
  await apiRequest(
    `/api/waitlist/preferences/${encodeURIComponent(applicantId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        roadmap: Boolean(emailPreferences.roadmap),
        announcements: Boolean(emailPreferences.announcements),
      }),
    }
  );
}

export async function fetchAllWaitlistApplicants(): Promise<
  WaitlistApplicant[]
> {
  return apiRequest<WaitlistApplicant[]>("/api/waitlist/admin");
}

export async function fetchApplicantHistory(
  applicantId: string
): Promise<StatusHistoryEvent[]> {
  return apiRequest<StatusHistoryEvent[]>(
    `/api/waitlist/admin/${encodeURIComponent(applicantId)}/history`
  );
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
  await apiRequest(
    `/api/waitlist/admin/${encodeURIComponent(params.applicant.applicantId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        status: params.newStatus,
        adminNotes: params.adminNotes.trim().slice(0, 2000),
        reason: (params.reason || "").trim().slice(0, 500),
      }),
    }
  );
}

export async function bulkUpdateWaitlistStatus(params: {
  applicants: WaitlistApplicant[];
  newStatus: WaitlistStatus;
  adminUid: string;
  adminEmail: string;
  adminName: string;
}): Promise<void> {
  const applicantIds = params.applicants
    .slice(0, 100)
    .map((applicant) => applicant.applicantId);

  if (applicantIds.length === 0) return;

  await apiRequest("/api/waitlist/admin/bulk", {
    method: "PATCH",
    body: JSON.stringify({
      applicantIds,
      status: params.newStatus,
    }),
  });
}

export async function deleteWaitlistApplicant(params: {
  applicant: WaitlistApplicant;
  adminUid: string;
  adminName: string;
}): Promise<void> {
  await apiRequest(
    `/api/waitlist/admin/${encodeURIComponent(params.applicant.applicantId)}`,
    {
      method: "DELETE",
    }
  );
}
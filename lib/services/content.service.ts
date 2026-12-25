import { apiRequest } from "@/lib/api-client";
import { createSlug } from "@/lib/crypto-utils";
import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_ROADMAP_ITEMS,
} from "@/lib/seed-defaults";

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
} from "@/types/leedscout";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

function normalizeItem<T>(item: any): T {
  const { _id, ...rest } = item;

  return {
    ...rest,
    id: item.id || _id,
  } as T;
}

async function contentRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await apiRequest<ApiResponse<T>>(
    `/api/content${endpoint}`,
    options
  );

  if (!response.success) {
    throw new Error(response.message || "Content request failed");
  }

  return response.data;
}

function jsonBody(data: unknown): RequestInit {
  return {
    method: "POST",
    body: JSON.stringify(data),
  };
}

// PUBLIC READS

export async function fetchPublishedAnnouncements(): Promise<AnnouncementItem[]> {
  try {
    const items = await contentRequest<any[]>("/announcements");

    if (!items.length) {
      return DEFAULT_ANNOUNCEMENTS.map((item) => ({
        ...item,
        publishedAt: null,
        createdAt: null,
        updatedAt: null,
      }));
    }

    return items.map((item) => normalizeItem<AnnouncementItem>(item));
  } catch (error) {
    console.warn("Unable to fetch announcements:", error);

    return DEFAULT_ANNOUNCEMENTS.map((item) => ({
      ...item,
      publishedAt: null,
      createdAt: null,
      updatedAt: null,
    }));
  }
}

export async function fetchPublishedRoadmap(): Promise<RoadmapMilestone[]> {
  try {
    const items = await contentRequest<any[]>("/roadmap");

    if (!items.length) {
      return DEFAULT_ROADMAP_ITEMS.map((item) => ({
        ...item,
        createdAt: null,
        updatedAt: null,
      }));
    }

    return items.map((item) => normalizeItem<RoadmapMilestone>(item));
  } catch (error) {
    console.warn("Unable to fetch roadmap:", error);

    return DEFAULT_ROADMAP_ITEMS.map((item) => ({
      ...item,
      createdAt: null,
      updatedAt: null,
    }));
  }
}

// ANNOUNCEMENTS - ADMIN

export async function fetchAllAnnouncementsAdmin(): Promise<AnnouncementItem[]> {
  const items = await contentRequest<any[]>("/admin/announcements");

  return items.map((item) => normalizeItem<AnnouncementItem>(item));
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
  const payload = {
    ...(params.id ? { id: params.id } : {}),
    title: params.title.trim(),
    slug: createSlug(params.title),
    shortDescription: params.shortDescription.trim(),
    content: params.content.trim(),
    category: params.category,
    coverImage: (params.coverImage || "").trim(),
    status: params.status,
    publishedAt:
      params.status === "published" ? new Date().toISOString() : null,
    authorUid: params.authorUid,
    authorName: params.authorName,
  };

  const result = await contentRequest<any>(
    "/admin/announcements",
    jsonBody(payload)
  );

  return result.id || result._id;
}

export async function deleteAnnouncementAdmin(
  id: string,
  _title: string,
  _adminUid: string,
  _adminName: string
): Promise<void> {
  await contentRequest<any>(`/admin/announcements/${id}`, {
    method: "DELETE",
  });
}

// ROADMAP - ADMIN

export async function fetchAllRoadmapAdmin(): Promise<RoadmapMilestone[]> {
  const items = await contentRequest<any[]>("/admin/roadmap");

  return items.map((item) => normalizeItem<RoadmapMilestone>(item));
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
  const payload = {
    ...(params.id ? { id: params.id } : {}),
    phaseLabel: params.phaseLabel.trim(),
    title: params.title.trim(),
    description: params.description.trim(),
    status: params.status,
    expectedDate: params.expectedDate.trim(),
    displayOrder: params.displayOrder,
    isPublished: params.isPublished,
  };

  const result = await contentRequest<any>(
    "/admin/roadmap",
    jsonBody(payload)
  );

  return result.id || result._id;
}

export async function deleteRoadmapMilestone(
  id: string,
  _title: string,
  _adminUid: string,
  _adminName: string
): Promise<void> {
  await contentRequest<any>(`/admin/roadmap/${id}`, {
    method: "DELETE",
  });
}

// BROADCASTS AND EMAIL LOGS

export async function fetchAllBroadcastsAdmin(): Promise<BroadcastCampaign[]> {
  const items = await contentRequest<any[]>("/admin/broadcasts");

  return items.map((item) => normalizeItem<BroadcastCampaign>(item));
}

export async function fetchRecentEmailLogsAdmin(): Promise<EmailLogEntry[]> {
  const items = await contentRequest<any[]>("/admin/email-logs");

  return items.map((item) => normalizeItem<EmailLogEntry>(item));
}

export function filterBroadcastRecipients(
  applicants: WaitlistApplicant[],
  targetAudience: BroadcastAudience,
  targetRole?: string
): WaitlistApplicant[] {
  const optedIn = applicants.filter(
    (applicant) => applicant.emailPreferences?.announcements !== false
  );

  switch (targetAudience) {
    case "verified":
      return optedIn.filter((applicant) => applicant.status === "Verified");

    case "developers_founders":
      return optedIn.filter(
        (applicant) =>
          applicant.role === "Developer" || applicant.role === "Founder"
      );

    case "role_specific":
      return targetRole
        ? optedIn.filter((applicant) => applicant.role === targetRole)
        : optedIn;

    case "all":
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
  const completed =
    params.status === "Completed" ||
    params.status === "Partially Failed";

  const payload = {
    ...(params.id ? { id: params.id } : {}),
    title: params.title.trim(),
    subject: params.subject.trim(),
    category: params.category.trim(),
    emailContent: params.emailContent.trim(),
    targetAudience: params.targetAudience,
    targetRole: params.targetRole || "",
    recipientCount: params.recipientCount,
    sentCount: params.sentCount,
    failedCount: params.failedCount,
    pendingCount: params.pendingCount,
    status: params.status,
    publishToUpdates: params.publishToUpdates,
    includeUnsubscribe: params.includeUnsubscribe,
    completedAt: completed ? new Date().toISOString() : null,
    createdByUid: params.adminUid,
    createdByName: params.adminName,
  };

  const result = await contentRequest<any>(
    "/admin/broadcasts",
    jsonBody(payload)
  );

  return result.id || result._id;
}

export async function recordEmailDeliveryLogs(
  campaignId: string,
  results: Array<{
    recipientId: string;
    recipientEmail: string;
    status: "sent" | "failed" | "pending" | "skipped_unsubscribed";
    lastError?: string;
  }>
): Promise<void> {
  if (results.length === 0) return;

  const logs = results.slice(0, 200).map((result) => ({
    campaignId,
    recipientEmail: result.recipientEmail,
    recipientId: result.recipientId,
    status: result.status,
    attempts: 1,
    lastError: (result.lastError || "").slice(0, 500),
    sentAt:
      result.status === "sent" ? new Date().toISOString() : null,
  }));

  await contentRequest<any>("/admin/email-logs", {
    method: "POST",
    body: JSON.stringify({ logs }),
  });
}

// ACTIVITY LOGS AND SETTINGS

export async function fetchActivityLogsAdmin(
  maxCount = 25
): Promise<ActivityLogEntry[]> {
  const items = await contentRequest<any[]>("/admin/activity-logs");

  return items
    .slice(0, maxCount)
    .map((item) => normalizeItem<ActivityLogEntry>(item));
}

export async function fetchPlatformSettingsAdmin(): Promise<PlatformSettings> {
  const settings = await contentRequest<any>("/admin/settings");

  return normalizeItem<PlatformSettings>(settings);
}

export async function savePlatformSettingsAdmin(params: {
  senderAddress: string;
  dailyQuotaLimit: number;
  dailyEmailsSent: number;
  notifyOnSpike: boolean;
  adminUid: string;
  adminName: string;
}): Promise<void> {
  await contentRequest<any>("/admin/settings", {
    method: "PUT",
    body: JSON.stringify({
      senderAddress: params.senderAddress.trim(),
      dailyQuotaLimit: params.dailyQuotaLimit,
      dailyEmailsSent: params.dailyEmailsSent,
      notifyOnSpike: params.notifyOnSpike,
    }),
  });
}

// ADMIN PROFILE
// This endpoint will be connected in the next backend step.

export async function updateAdminProfileName(
  uid: string,
  name: string,
  notifyOnSpike: boolean
): Promise<void> {
  await apiRequest("/api/admin/profile", {
    method: "PUT",
    body: JSON.stringify({
      uid,
      name: name.trim(),
      notifyOnSpike,
    }),
  });
}
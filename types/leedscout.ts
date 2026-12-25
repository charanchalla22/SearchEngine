import { z } from 'zod';
import type { Timestamp } from 'firebase/firestore';

export const WAITLIST_ROLES = [
  'Developer',
  'Founder',
  'Researcher',
  'Student',
  'Business',
  'Other',
] as const;

export const WAITLIST_USE_CASES = [
  'AI Agents',
  'RAG Applications',
  'AI Chatbots',
  'Research Automation',
  'Developer Tools',
  'Enterprise Applications',
] as const;

export const WAITLIST_STATUSES = [
  'Pending',
  'Under Review',
  'Verified',
  'Rejected',
  'Info Requested',
] as const;

export const ANNOUNCEMENT_CATEGORIES = [
  'Development Progress',
  'Early Access',
  'Product Release',
  'New Features',
  'Beta Launch Announcements',
  'Important Notifications',
] as const;

export const ANNOUNCEMENT_STATUSES = ['draft', 'scheduled', 'published'] as const;

export const ROADMAP_STATUSES = ['Completed', 'In Progress', 'Planned'] as const;

export const BROADCAST_AUDIENCES = [
  'all',
  'verified',
  'developers_founders',
  'role_specific',
  'individual',
] as const;

export const BROADCAST_STATUSES = [
  'Draft',
  'Scheduled',
  'Queued',
  'Sending',
  'Completed',
  'Partially Failed',
  'Failed',
] as const;

export type WaitlistRole = (typeof WAITLIST_ROLES)[number];
export type WaitlistUseCase = (typeof WAITLIST_USE_CASES)[number];
export type WaitlistStatus = (typeof WAITLIST_STATUSES)[number];
export type AnnouncementCategory = (typeof ANNOUNCEMENT_CATEGORIES)[number];
export type AnnouncementStatus = (typeof ANNOUNCEMENT_STATUSES)[number];
export type RoadmapStatus = (typeof ROADMAP_STATUSES)[number];
export type BroadcastAudience = (typeof BROADCAST_AUDIENCES)[number];
export type BroadcastStatus = (typeof BROADCAST_STATUSES)[number];

export interface EmailPreferences {
  essential: boolean;
  roadmap: boolean;
  announcements: boolean;
}

export interface WaitlistApplicant {
  applicantId: string;
  referenceId: string;
  fullName: string;
  email: string;
  organization: string;
  role: WaitlistRole;
  useCase: WaitlistUseCase;
  message: string;
  consent: boolean;
  emailVerified: boolean;
  status: WaitlistStatus;
  adminNotes: string;
  registrationSource: string;
  emailPreferences: EmailPreferences;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface WaitlistLookup {
  applicantId: string;
  referenceId: string;
  role: WaitlistRole;
  status: WaitlistStatus;
  emailVerified: boolean;
  emailPreferences: EmailPreferences;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface StatusHistoryEvent {
  id: string;
  previousStatus: WaitlistStatus;
  newStatus: WaitlistStatus;
  adminUid: string;
  adminEmail: string;
  reason: string;
  timestamp: Timestamp | null;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  content: string;
  category: AnnouncementCategory;
  coverImage?: string;
  status: AnnouncementStatus;
  publishedAt: Timestamp | null;
  authorUid: string;
  authorName: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface RoadmapMilestone {
  id: string;
  phaseLabel: string;
  title: string;
  description: string;
  status: RoadmapStatus;
  expectedDate: string;
  displayOrder: number;
  isPublished: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface BroadcastCampaign {
  id: string;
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
  scheduledAt: Timestamp | null;
  completedAt: Timestamp | null;
  createdByUid: string;
  createdByName: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface EmailLogEntry {
  id: string;
  campaignId: string;
  recipientEmail: string;
  recipientId: string;
  status: 'sent' | 'failed' | 'pending' | 'skipped_unsubscribed';
  attempts: number;
  lastError: string;
  sentAt: Timestamp | null;
  createdAt: Timestamp | null;
}

export interface ActivityLogEntry {
  id: string;
  adminUid: string;
  adminName: string;
  action: string;
  entityType: 'waitlist' | 'announcement' | 'broadcast' | 'roadmap' | 'settings' | 'auth';
  entityId: string;
  details: string;
  timestamp: Timestamp | null;
}

export interface AdminProfile {
  uid: string;
  email: string;
  name: string;
  role: 'super_admin' | 'operator';
  isActive: boolean;
  notifyOnSpike: boolean;
  lastLoginAt: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PlatformSettings {
  senderAddress: string;
  dailyQuotaLimit: number;
  dailyEmailsSent: number;
  notifyOnSpike: boolean;
  updatedAt: Timestamp | null;
}

export const waitlistRegistrationSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name (min 2 characters).').max(120),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(254),
  organization: z.string().trim().max(160),
  role: z.enum(WAITLIST_ROLES, { message: 'Please select your role.' }),
  useCase: z.enum(WAITLIST_USE_CASES, { message: 'Please select your intended use case.' }),
  message: z.string().trim().max(1000),
  consent: z.literal(true, { message: 'Please accept the privacy policy consent.' }),
});

export const announcementFormSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(180),
  shortDescription: z.string().trim().min(5, 'Summary must be at least 5 characters.').max(400),
  content: z.string().trim().min(10, 'Content must be at least 10 characters.').max(10000),
  category: z.enum(ANNOUNCEMENT_CATEGORIES),
  coverImage: z.string().trim().max(500).optional().default(''),
  status: z.enum(ANNOUNCEMENT_STATUSES),
});

export const roadmapFormSchema = z.object({
  phaseLabel: z.string().trim().min(2).max(32),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(500),
  status: z.enum(ROADMAP_STATUSES),
  expectedDate: z.string().trim().min(2).max(40),
  displayOrder: z.number().int().min(0).max(1000),
  isPublished: z.boolean(),
});

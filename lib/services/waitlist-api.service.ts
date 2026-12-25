import { apiRequest } from '@/lib/api-client';
import { devMockWaitlistAdapter, isDevMockEnabled } from '@/lib/dev-mock-adapter';
import type {
  WaitlistJoinRequest,
  WaitlistJoinResponse,
  WaitlistStatusData,
} from '@/types/waitlist';

/**
 * Proposed backend-ready waitlist API contract.
 * Keeps existing Firestore waitlist service (`lib/services/waitlist.service.ts`) intact
 * until backend integration replaces it.
 *
 * SECURITY:
 * - Never exposes public email-only lookup.
 * - `getStatus` requires an authenticated HttpOnly session on the backend.
 * - Production NEVER falls back to mock queue numbers.
 */
export const waitlistApiService = {
  async join(input: WaitlistJoinRequest, signal?: AbortSignal): Promise<WaitlistJoinResponse> {
    if (isDevMockEnabled()) return devMockWaitlistAdapter.join(input);
    return apiRequest<WaitlistJoinResponse>('/api/waitlist/join', {
      method: 'POST',
      body: input,
      signal,
    });
  },

  async getStatus(signal?: AbortSignal): Promise<WaitlistStatusData> {
    if (isDevMockEnabled()) return devMockWaitlistAdapter.getStatus();
    return apiRequest<WaitlistStatusData>('/api/waitlist/status', {
      method: 'GET',
      signal,
      notifyOnUnauthorized: true,
    });
  },
};

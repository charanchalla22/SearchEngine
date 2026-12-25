export type WaitlistMembershipState =
  | 'waiting'
  | 'under_review'
  | 'invited'
  | 'approved'
  | 'not_registered'
  | 'rejected';

export interface WaitlistJoinRequest {
  fullName: string;
  email: string;
  organization?: string;
  role: string;
  useCase: string;
  deploymentInterest?: 'Cloud' | 'Self-hosted' | 'Local' | 'Not sure';
  notes?: string;
  consent: true;
}

export interface WaitlistJoinResponse {
  referenceId: string;
  status: WaitlistMembershipState;
  alreadyRegistered: boolean;
  registeredAt: string;
}

/**
 * Authenticated waitlist status payload returned by GET /api/waitlist/status.
 * All queue position values MUST originate from an authenticated backend response.
 */
export interface WaitlistStatusData {
  registered: boolean;
  status: WaitlistMembershipState;
  referenceId?: string;
  position?: number;
  peopleAhead?: number;
  registeredAt?: string;
  invitationSentAt?: string;
  message?: string;
}

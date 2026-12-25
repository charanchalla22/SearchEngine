'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeUnknownError } from '@/lib/api-client';
import { waitlistApiService } from '@/lib/services/waitlist-api.service';
import type { ApiClientError } from '@/types/api';
import type { WaitlistJoinRequest, WaitlistJoinResponse, WaitlistStatusData } from '@/types/waitlist';

export type WaitlistViewState =
  | 'idle'
  | 'loading'
  | 'unauthenticated'
  | 'registered'
  | 'not_registered'
  | 'invited'
  | 'approved'
  | 'backend_unavailable'
  | 'network_error'
  | 'error';

export function useWaitlist() {
  const [statusData, setStatusData] = useState<WaitlistStatusData | null>(null);
  const [viewState, setViewState] = useState<WaitlistViewState>('idle');
  const [error, setError] = useState<ApiClientError | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const fetchStatus = useCallback(async (opts: { background?: boolean } = {}) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (opts.background) {
      setIsRefreshing(true);
    } else {
      setViewState('loading');
    }
    setError(null);

    try {
      const data = await waitlistApiService.getStatus(controller.signal);
      setStatusData(data);

      if (!data.registered || data.status === 'not_registered') {
        setViewState('not_registered');
      } else if (data.status === 'approved') {
        setViewState('approved');
      } else if (data.status === 'invited') {
        setViewState('invited');
      } else {
        setViewState('registered');
      }
      return data;
    } catch (err) {
      const normalized = normalizeUnknownError(err);
      if (normalized.code === 'ABORTED') return null;
      setError(normalized);

      if (normalized.code === 'UNAUTHENTICATED') {
        setViewState('unauthenticated');
      } else if (normalized.code === 'BACKEND_UNAVAILABLE' || normalized.code === 'NOT_FOUND') {
        setViewState('backend_unavailable');
      } else if (normalized.code === 'NETWORK_ERROR' || normalized.code === 'TIMEOUT') {
        setViewState('network_error');
      } else {
        setViewState('error');
      }
      return null;
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsRefreshing(false);
    }
  }, []);

  const joinWaitlist = useCallback(async (input: WaitlistJoinRequest): Promise<WaitlistJoinResponse> => {
    setError(null);
    try {
      return await waitlistApiService.join(input);
    } catch (err) {
      const normalized = normalizeUnknownError(err);
      setError(normalized);
      throw normalized;
    }
  }, []);

  const resetWaitlist = useCallback(() => {
    abortRef.current?.abort();
    setStatusData(null);
    setError(null);
    setViewState('idle');
  }, []);

  return {
    statusData,
    viewState,
    error,
    isRefreshing,
    fetchStatus,
    joinWaitlist,
    resetWaitlist,
  };
}

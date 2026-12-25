import { ApiClientError, type ApiErrorCode, type ApiErrorShape } from '@/types/api';

const DEFAULT_TIMEOUT_MS = 12_000;

/**
 * Resolves the configured API base URL safely from public env config.
 * Empty string means same-origin requests (/api/...).
 */
export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!configured) return '';
  return configured.replace(/\/+$/, '');
}

/**
 * Event dispatched whenever the backend responds with 401 on a session-bound request.
 */
export const SESSION_EXPIRED_EVENT = 'searchengine:session-expired';

function mapStatusToErrorCode(status: number): ApiErrorCode {
  if (status === 400 || status === 422) return 'VALIDATION_ERROR';
  if (status === 401) return 'UNAUTHENTICATED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status === 429) return 'RATE_LIMITED';
  if (status === 502 || status === 503 || status === 504) return 'BACKEND_UNAVAILABLE';
  return 'UNKNOWN_ERROR';
}

function defaultMessageForStatus(status: number): string {
  if (status === 400 || status === 422) return 'Please check the highlighted details and try again.';
  if (status === 401) return 'Please sign in to continue.';
  if (status === 403) return 'You do not have permission to perform this action.';
  if (status === 404) return 'The requested service or record could not be found.';
  if (status === 409) return 'This record already exists.';
  if (status === 429) return 'Too many attempts. Please wait a moment and try again.';
  if (status >= 500) return 'The service is temporarily unavailable. Please try again shortly.';
  return 'Unable to complete your request. Please try again.';
}

async function normalizeHttpError(res: Response): Promise<ApiClientError> {
  const fallbackCode = mapStatusToErrorCode(res.status);
  const fallbackMessage = defaultMessageForStatus(res.status);

  try {
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const body = (await res.json()) as {
        error?: Partial<ApiErrorShape> | string;
        message?: string;
        code?: ApiErrorCode;
        fieldErrors?: Record<string, string>;
        retryAfterSeconds?: number;
      };

      if (body.error && typeof body.error === 'object') {
        return new ApiClientError({
          code: body.error.code ?? fallbackCode,
          message:
            typeof body.error.message === 'string' && body.error.message.trim()
              ? body.error.message
              : fallbackMessage,
          status: res.status,
          fieldErrors: body.error.fieldErrors,
          retryAfterSeconds: body.error.retryAfterSeconds,
        });
      }

      const rawMsg =
        typeof body.error === 'string'
          ? body.error
          : typeof body.message === 'string'
            ? body.message
            : '';

      return new ApiClientError({
        code: body.code ?? fallbackCode,
        message: rawMsg.trim() ? rawMsg : fallbackMessage,
        status: res.status,
        fieldErrors: body.fieldErrors,
        retryAfterSeconds: body.retryAfterSeconds,
      });
    }
  } catch {
    // Ignore JSON parse errors and fall back to safe generic error message
  }

  return new ApiClientError({
    code: fallbackCode,
    message: fallbackMessage,
    status: res.status,
  });
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
  headers?: Record<string, string>;
  /** When true, emits SESSION_EXPIRED_EVENT if a 401 is returned */
  notifyOnUnauthorized?: boolean;
}

const activeInFlightKeys = new Set<string>();

/**
 * Centralized typed HTTP client using cookie-based credentials (`credentials: 'include'`).
 * - Never stores auth tokens, passwords, or OTPs in web storage.
 * - Never logs request bodies or sensitive payloads.
 * - Normalizes API errors into safe, user-facing `ApiClientError` instances.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    method = 'GET',
    body,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    headers = {},
    notifyOnUnauthorized = false,
  } = options;

  const isMutation = method !== 'GET';
  const url = `${getApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;
  const dedupeKey = isMutation ? `${method}:${url}` : null;

  if (dedupeKey && activeInFlightKeys.has(dedupeKey)) {
    throw new ApiClientError({
      code: 'RATE_LIMITED',
      message: 'A request is already in progress. Please wait a moment.',
    });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort('timeout'), timeoutMs);

  const onExternalAbort = () => controller.abort('aborted');
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new ApiClientError({ code: 'ABORTED', message: 'Request cancelled.' });
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  if (dedupeKey) activeInFlightKeys.add(dedupeKey);

  try {
    const res = await fetch(url, {
      method,
      credentials: 'include',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        'X-Requested-With': 'XMLHttpRequest',
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (!res.ok) {
      const normalized = await normalizeHttpError(res);
      if (normalized.status === 401 && notifyOnUnauthorized && typeof window !== 'undefined') {
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      }
      throw normalized;
    }

    if (res.status === 204) {
      return undefined as T;
    }

    const data = (await res.json()) as T | { success: true; data: T };
    if (data && typeof data === 'object' && 'success' in data && 'data' in data) {
      return (data as { success: true; data: T }).data;
    }
    return data as T;
  } catch (err) {
    if (err instanceof ApiClientError) {
      throw err;
    }

    if (controller.signal.aborted) {
      if (controller.signal.reason === 'timeout') {
        throw new ApiClientError({
          code: 'TIMEOUT',
          message: 'The request timed out. Please check your connection and try again.',
        });
      }
      throw new ApiClientError({
        code: 'ABORTED',
        message: 'Request cancelled.',
      });
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new ApiClientError({
        code: 'NETWORK_ERROR',
        message: 'You appear to be offline. Check your network connection and retry.',
      });
    }

    throw new ApiClientError({
      code: 'BACKEND_UNAVAILABLE',
      message: 'Backend services are not connected yet. Please try again once the API is available.',
    });
  } finally {
    clearTimeout(timeoutId);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
    if (dedupeKey) activeInFlightKeys.delete(dedupeKey);
  }
}

export function normalizeUnknownError(err: unknown): ApiClientError {
  if (err instanceof ApiClientError) return err;
  return new ApiClientError({
    code: 'UNKNOWN_ERROR',
    message: 'Something went wrong. Please try again.',
  });
}

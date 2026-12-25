
export async function sha256Hex(input: string): Promise<string> {
  const normalized = input.trim().toLowerCase();
  const encoder = new TextEncoder();
  const data = encoder.encode(normalized);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateReferenceId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);

  for (let i = 0; i < bytes.length; i += 1) {
    suffix += chars[bytes[i] % chars.length];
  }

  return `LS-2026-${suffix}`;
}

export function createSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120) || `update-${Date.now()}`;
}

export function generateDocId(prefix = 'id'): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return `${prefix}_${Date.now()}_${hex}`;
}

type DateInput =
  | Date
  | string
  | { toDate?: () => Date; toMillis?: () => number }
  | null
  | undefined;

export function convertToDate(value: DateInput): Date | null {
  if (!value) return null;

  let date: Date;

  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'string') {
    date = new Date(value);
  } else if (typeof value.toDate === 'function') {
    date = value.toDate();
  } else if (typeof value.toMillis === 'function') {
    date = new Date(value.toMillis());
  } else {
    return null;
  }

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatFirestoreDate(
  ts: DateInput,
  options: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }
): string {
  const date = convertToDate(ts);

  if (!date) return '—';

  return date.toLocaleDateString('en-US', options);
}

export function formatRelativeTime(ts: DateInput): string {
  const date = convertToDate(ts);

  if (!date) return 'Just now';

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) {
    return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;
  }

  const diffHr = Math.floor(diffMin / 60);

  if (diffHr < 24) {
    return `${diffHr} hour${diffHr === 1 ? '' : 's'} ago`;
  }

  const diffDays = Math.floor(diffHr / 24);

  if (diffDays === 1) return 'Yesterday';

  return `${diffDays} days ago`;
}

export function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  const sanitized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;

  return `"${sanitized.replace(/"/g, '""')}"`;
}

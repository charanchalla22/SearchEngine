
import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { z } from 'zod';

const sendEmailSchema = z.object({
  mode: z.enum(['waitlist_confirmation', 'broadcast_batch', 'test_email']),
  subject: z.string().trim().min(1).max(200),
  bodyText: z.string().trim().min(1).max(20000),
  recipients: z
    .array(
      z.object({
        id: z.string().min(1).max(128),
        email: z.string().email().max(254),
        fullName: z.string().max(120).optional(),
        referenceId: z.string().max(32).optional(),
      })
    )
    .min(1)
    .max(50),
  includeUnsubscribe: z.boolean().optional().default(true),
});

const recentConfirmations = new Map<string, number>();

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildHtmlEmail(params: {
  subject: string;
  bodyText: string;
  recipientName?: string;
  referenceId?: string;
  includeUnsubscribe?: boolean;
  appUrl: string;
}): string {
  const safeSubject = escapeHtml(params.subject);
  const safeBody = escapeHtml(params.bodyText).replace(/\n/g, '<br/>');
  const safeGreeting = params.recipientName
    ? `Hi ${escapeHtml(params.recipientName)},`
    : 'Hello,';

  const refBlock = params.referenceId
    ? `<div style="margin:20px 0;padding:12px 16px;background:#101A2E;border:1px solid #263552;border-radius:8px;font-family:monospace;color:#00D9FF;">Reference ID: ${escapeHtml(params.referenceId)}</div>`
    : '';

  const unsubBlock = params.includeUnsubscribe
    ? `<p style="margin-top:24px;font-size:12px;color:#9BA9C0;">You can manage email preferences or check status at <a href="${escapeHtml(params.appUrl)}/status" style="color:#3987FF;">${escapeHtml(params.appUrl)}/status</a>.</p>`
    : '';

  return `
  <div style="background:#080D1A;color:#F5F7FF;font-family:sans-serif;padding:32px 16px;">
    <div style="max-width:600px;margin:0 auto;background:#111C30;border:1px solid #263552;border-radius:12px;padding:28px;">
      <div style="font-size:18px;font-weight:700;color:#F5F7FF;margin-bottom:16px;">LeedScout · ${safeSubject}</div>
      <p style="font-size:14px;line-height:1.6;color:#F5F7FF;">${safeGreeting}</p>
      <div style="font-size:14px;line-height:1.6;color:#9BA9C0;margin-top:12px;">${safeBody}</div>
      ${refBlock}
      <hr style="border:none;border-top:1px solid #1B2840;margin:24px 0;"/>
      <p style="font-size:12px;color:#9BA9C0;">LeedScout — AI-Powered Web Search API · LEEDFIN TECH PRIVATE LIMITED</p>
      ${unsubBlock}
    </div>
  </div>`;
}

// Verify the MongoDB session and admin permissions through Express.
async function verifyAdminSession(req: NextRequest): Promise<number> {
  const cookie = req.headers.get('cookie');

  if (!cookie) {
    return 401;
  }

  const apiBaseUrl =
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  try {
    const response = await fetch(`${apiBaseUrl}/api/admin/me`, {
      method: 'GET',
      headers: {
        cookie,
      },
      cache: 'no-store',
    });

    return response.ok ? 200 : response.status;
  } catch {
    return 503;
  }
}

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = sendEmailSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid email payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      mode,
      subject,
      bodyText,
      recipients,
      includeUnsubscribe,
    } = parsed.data;

    if (mode === 'broadcast_batch' || mode === 'test_email') {
      const authStatus = await verifyAdminSession(req);

      if (authStatus !== 200) {
        if (authStatus === 401 || authStatus === 403) {
          return NextResponse.json(
            { error: 'Admin authentication required.' },
            { status: authStatus }
          );
        }

        return NextResponse.json(
          { error: 'Unable to verify admin session.' },
          { status: 503 }
        );
      }
    } else {
      if (recipients.length !== 1) {
        return NextResponse.json(
          { error: 'Single recipient required' },
          { status: 400 }
        );
      }

      const targetEmail = recipients[0].email.toLowerCase();
      const lastSent = recentConfirmations.get(targetEmail) || 0;

      if (Date.now() - lastSent < 60_000) {
        return NextResponse.json({
          smtpConfigured: false,
          results: [
            {
              recipientId: recipients[0].id,
              recipientEmail: targetEmail,
              status: 'pending',
              lastError: 'Rate limited',
            },
          ],
        });
      }

      recentConfirmations.set(targetEmail, Date.now());
    }

    const host = process.env.SMTP_HOST?.trim() || '';
    const port = Number(process.env.SMTP_PORT || '587');
    const user = process.env.SMTP_USER?.trim() || '';
    const pass = process.env.SMTP_PASSWORD?.trim() || '';
    const from =
      process.env.EMAIL_FROM?.trim() ||
      'LeedScout <updates@leedscout.dev>';
    const appUrl =
      process.env.APP_URL?.trim() || 'https://leedscout.dev';

    if (!host || !user || !pass) {
      return NextResponse.json({
        smtpConfigured: false,
        message:
          'SMTP credentials are not configured in server environment variables.',
        results: recipients.map((r) => ({
          recipientId: r.id,
          recipientEmail: r.email,
          status: 'pending' as const,
          lastError: 'SMTP provider not configured',
        })),
      });
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const results: Array<{
      recipientId: string;
      recipientEmail: string;
      status: 'sent' | 'failed';
      lastError?: string;
    }> = [];

    for (const r of recipients) {
      try {
        await transporter.sendMail({
          from,
          to: r.email,
          subject,
          text: bodyText,
          html: buildHtmlEmail({
            subject,
            bodyText,
            recipientName: r.fullName,
            referenceId: r.referenceId,
            includeUnsubscribe,
            appUrl,
          }),
        });

        results.push({
          recipientId: r.id,
          recipientEmail: r.email,
          status: 'sent',
        });
      } catch {
        results.push({
          recipientId: r.id,
          recipientEmail: r.email,
          status: 'failed',
          lastError: 'SMTP delivery failed',
        });
      }
    }

    return NextResponse.json({
      smtpConfigured: true,
      results,
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to process email dispatch' },
      { status: 500 }
    );
  }
}

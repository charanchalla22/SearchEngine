import { NextResponse } from 'next/server';

export async function GET() {
  const host = process.env.SMTP_HOST?.trim() || '';
  const user = process.env.SMTP_USER?.trim() || '';
  const pass = process.env.SMTP_PASSWORD?.trim() || '';
  const sender = process.env.EMAIL_FROM?.trim() || 'updates@leedscout.dev';

  const configured = Boolean(host && user && pass);

  return NextResponse.json({
    configured,
    transport: configured ? 'Nodemailer SMTP (TLS)' : 'Not configured (log-only mode)',
    sender,
  });
}

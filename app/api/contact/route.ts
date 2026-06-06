import { NextRequest, NextResponse } from 'next/server';

// Real lead delivery. This replaces the old fake `alert()` forms so that
// submissions actually reach the business inbox. Email is sent via Resend's
// REST API (no SDK / extra dependency needed).
//
// Required environment variables (see .env.example):
//   RESEND_API_KEY     - your Resend API key (https://resend.com)
//   CONTACT_TO_EMAIL   - inbox that receives leads (default kiddieohio@gmail.com)
//   CONTACT_FROM_EMAIL - verified sender (default onboarding@resend.dev for testing)

export const runtime = 'nodejs';

type FormType = 'contact' | 'careers';

interface LeadPayload {
  formType?: FormType;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  message?: string;
}

const TO_EMAIL = process.env.CONTACT_TO_EMAIL || 'kiddieohio@gmail.com';
const FROM_EMAIL = process.env.CONTACT_FROM_EMAIL || 'KIDDIECARE Website <onboarding@resend.dev>';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(req: NextRequest) {
  let body: LeadPayload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
  }

  const formType: FormType = body.formType === 'careers' ? 'careers' : 'contact';
  const name = (body.name || '').trim();
  const email = (body.email || '').trim();
  const phone = (body.phone || '').trim();
  const role = (body.role || '').trim();
  const message = (body.message || '').trim();

  // Server-side validation — the source of truth, not just HTML `required`.
  const errors: string[] = [];
  if (name.length < 2) errors.push('A valid name is required.');
  if (!EMAIL_RE.test(email)) errors.push('A valid email address is required.');
  if (phone.replace(/\D/g, '').length < 7) errors.push('A valid phone number is required.');
  if (message.length < 5) errors.push('Please include a message.');
  if (formType === 'careers' && !role) errors.push('Please select a position.');

  if (errors.length > 0) {
    return NextResponse.json({ ok: false, error: errors.join(' ') }, { status: 422 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Fail loudly and honestly rather than showing a fake success message.
    console.error('[contact] RESEND_API_KEY is not set — cannot deliver lead.');
    return NextResponse.json(
      { ok: false, error: 'The form is not fully configured yet. Please call or email us directly.' },
      { status: 503 },
    );
  }

  const subject =
    formType === 'careers'
      ? `New job application from ${name}`
      : `New contact enquiry from ${name}`;

  const rows: [string, string][] = [
    ['Name', name],
    ['Email', email],
    ['Phone', phone],
  ];
  if (formType === 'careers') rows.push(['Position', role]);
  rows.push(['Message', message]);

  const html = `
    <h2>${escapeHtml(subject)}</h2>
    <table style="border-collapse:collapse">
      ${rows
        .map(
          ([k, v]) =>
            `<tr><td style="padding:4px 12px 4px 0;font-weight:bold;vertical-align:top">${escapeHtml(
              k,
            )}</td><td style="padding:4px 0">${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`,
        )
        .join('')}
    </table>
    <p style="color:#888;font-size:12px">Sent from the KIDDIECARE website (${formType} form).</p>
  `;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [TO_EMAIL],
        reply_to: email,
        subject,
        html,
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      console.error('[contact] Resend error:', res.status, detail);
      return NextResponse.json(
        { ok: false, error: 'We could not send your message right now. Please try again or call us.' },
        { status: 502 },
      );
    }
  } catch (err) {
    console.error('[contact] Network error sending email:', err);
    return NextResponse.json(
      { ok: false, error: 'We could not send your message right now. Please try again or call us.' },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}

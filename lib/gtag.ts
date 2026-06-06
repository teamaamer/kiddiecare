// Centralized Google Ads / analytics tracking helpers.
//
// IMPORTANT: We only fire CONVERSION events after a real action completes
// (e.g. a form actually submitted to the server and returned success, or a
// user genuinely clicked a phone / email / WhatsApp link). Never fire a
// conversion on a plain button click — that produces the fake results this
// project was set up to avoid.

export const GOOGLE_ADS_ID = 'AW-17979190143';

// Conversion labels come from your Google Ads account:
//   Google Ads → Goals → Conversions → (your action) → Tag setup → the value
//   after the slash in `send_to: 'AW-17979190143/XXXXXXXX'`.
// Fill these in to start counting real conversions in Google Ads. Until a
// label is set, we still fire a GA-style `event` (useful if you add GA4/GTM
// later) but skip the Ads conversion so nothing fake is reported.
// The only two conversions we count: someone texting to book an appointment,
// and someone tapping the phone number to call. Paste the label from each
// Google Ads conversion action (the part after the slash in
// `send_to: 'AW-17979190143/XXXX'`).
export const CONVERSION_LABELS = {
  appointmentSms: '', // e.g. 'abcDEFgh1jk' — "Book Appointment (SMS)" action
  phoneCall: '', //              — "Phone Call" action
} as const;

type GtagFn = (...args: unknown[]) => void;

function getGtag(): GtagFn | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { gtag?: GtagFn };
  return typeof w.gtag === 'function' ? w.gtag : null;
}

/** Fire a generic analytics event (safe for GA4 / GTM if you add them later). */
export function trackEvent(name: string, params: Record<string, unknown> = {}): void {
  const gtag = getGtag();
  if (!gtag) return;
  gtag('event', name, params);
}

/**
 * Fire a Google Ads conversion — ONLY call this after the real action
 * succeeded. If no label is configured we no-op the Ads conversion so we
 * never report an un-mapped/fake conversion.
 */
export function trackConversion(
  label: keyof typeof CONVERSION_LABELS,
  params: Record<string, unknown> = {},
): void {
  const gtag = getGtag();
  if (!gtag) return;
  const conversionLabel = CONVERSION_LABELS[label];
  if (conversionLabel) {
    gtag('event', 'conversion', {
      send_to: `${GOOGLE_ADS_ID}/${conversionLabel}`,
      ...params,
    });
  }
}

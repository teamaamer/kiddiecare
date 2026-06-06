// Single source of truth for contact actions, so every button stays in sync.

export const PHONE_DISPLAY = '(380) 999-8564';
export const PHONE_E164 = '+13809998564';

export const SMS_BODY = "Hi! I'd like to schedule a tour / appointment at KIDDIECARE.";

// `?&body=` is the cross-platform form that works on both iOS and Android.
export const SMS_HREF = `sms:${PHONE_E164}?&body=${encodeURIComponent(SMS_BODY)}`;
export const TEL_HREF = `tel:${PHONE_E164}`;

/** True for protocol links (sms:, tel:, mailto:, http) that need a plain <a>. */
export function isExternalHref(href: string): boolean {
  return /^(sms:|tel:|mailto:|https?:)/i.test(href);
}

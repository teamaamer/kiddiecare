'use client';

import { useEffect } from 'react';
import { trackEvent, trackConversion } from '@/lib/gtag';

// Site-wide click tracking via a single delegated listener. We count exactly
// two conversions — a tap on the SMS "book appointment" button, and a tap on
// the phone number to call — and only when a user genuinely clicks the link
// (a real action), never on arbitrary buttons.
export default function Analytics() {
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const link = target?.closest('a');
      if (!link) return;

      const href = link.getAttribute('href') || '';

      if (href.startsWith('sms:')) {
        trackEvent('appointment_sms_click', { link_url: href });
        trackConversion('appointmentSms');
      } else if (href.startsWith('tel:')) {
        trackEvent('phone_call_click', { link_url: href });
        trackConversion('phoneCall');
      }
    };

    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  return null;
}

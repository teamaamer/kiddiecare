'use client';

import { useEffect } from 'react';
import { trackEvent, trackConversion } from '@/lib/gtag';

// Site-wide click tracking via a single delegated listener, so we don't have
// to edit every phone / email / WhatsApp link. These fire only when a user
// genuinely clicks the link (a real action), not on arbitrary buttons.
export default function Analytics() {
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const link = target?.closest('a');
      if (!link) return;

      const href = link.getAttribute('href') || '';

      if (href.startsWith('sms:')) {
        trackEvent('sms_click', { link_url: href });
        trackConversion('smsClick');
      } else if (href.startsWith('tel:')) {
        trackEvent('phone_call_click', { link_url: href });
        trackConversion('phoneCall');
      } else if (href.startsWith('mailto:')) {
        trackEvent('email_click', { link_url: href });
        trackConversion('emailClick');
      } else if (/wa\.me|whatsapp/i.test(href)) {
        trackEvent('whatsapp_click', { link_url: href });
        trackConversion('whatsappClick');
      }
    };

    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  return null;
}

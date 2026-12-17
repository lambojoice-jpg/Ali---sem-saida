import { STORE_CONFIG } from '../config/storeConfig';

export function sanitizeWhatsAppPhone(rawPhone?: string): string {
  const digits = String(rawPhone || STORE_CONFIG.phonePrimary || '').replace(/[^0-9]/g, '');
  if (!digits) return '244951000202';
  if (digits.length === 9 && digits.startsWith('9')) {
    return `244${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(message?: string, phone?: string): string {
  const cleanPhone = sanitizeWhatsAppPhone(phone);
  const base = `https://api.whatsapp.com/send?phone=${cleanPhone}`;
  if (!message) return base;
  return `${base}&text=${encodeURIComponent(message)}`;
}

/**
 * Opens WhatsApp synchronously inside a user-initiated gesture.
 * Calling this after an await triggers browser popup blockers on iOS/Android/Desktop.
 */
export function openWhatsAppUrl(url: string): boolean {
  if (typeof window === 'undefined' || !url) return false;

  try {
    const popup = window.open(url, '_blank', 'noopener,noreferrer');
    if (popup) {
      return true;
    }
  } catch {
    // fall through to anchor dispatch
  }

  try {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return true;
  } catch {
    try {
      window.location.href = url;
      return true;
    } catch {
      return false;
    }
  }
}

export function openWhatsAppChat(message: string, phone?: string): boolean {
  return openWhatsAppUrl(buildWhatsAppUrl(message, phone));
}

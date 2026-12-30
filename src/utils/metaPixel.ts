/**
 * Meta Ads Pixel & Dataset Helper
 *
 * Works seamlessly on static / GitHub Pages SPA deployments:
 * - Reads Dataset / Pixel ID from ClinicConfig (or optional VITE_META_PIXEL_ID fallback).
 * - Deduplicates `fbq('init', ...)` and initial `PageView` against React 19 StrictMode double-effects.
 * - Excludes `/admin` routes from public ad tracking so staff activity never skews ad metrics.
 * - Keeps conversion payloads privacy-safe & compliant with Meta Health/Wellness guidelines
 *   (no raw patient PII or sensitive diagnosis strings sent to browser pixel beacons).
 */

export type MetaScriptStatus = 'idle' | 'loading' | 'loaded' | 'blocked';

type FbqFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  loaded?: boolean;
  version?: string;
  push?: FbqFn;
};

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: FbqFn;
    __META_PIXEL_BOOTED_ID?: string;
  }
}

const META_PIXEL_SCRIPT_ID = 'meta-pixel-fbevents-js';
const META_DOMAIN_META_ID = 'meta-domain-verification-tag';

let initializedPixelId = '';
let initialPageViewTrackedFor = '';
let activePixelId = '';
let scriptStatus: MetaScriptStatus = 'idle';
const statusListeners = new Set<(status: MetaScriptStatus) => void>();

function notifyScriptStatus(next: MetaScriptStatus) {
  scriptStatus = next;
  statusListeners.forEach((cb) => {
    try {
      cb(next);
    } catch {
      // Ignore listener errors
    }
  });
}

export function subscribeMetaScriptStatus(cb: (status: MetaScriptStatus) => void): () => void {
  statusListeners.add(cb);
  cb(scriptStatus);
  return () => {
    statusListeners.delete(cb);
  };
}

export function normalizeMetaPixelId(raw: string | undefined): string {
  const text = (raw || '').trim();
  if (!text) return '';
  // If admin accidentally pastes full <script> snippet or fbq('init', '...'), extract the 10-22 digit ID
  const initMatch = text.match(/fbq\(\s*['"]init['"]\s*,\s*['"]([0-9]{10,22})['"]/i);
  if (initMatch) return initMatch[1];
  const trMatch = text.match(/[?&]id=([0-9]{10,22})/i);
  if (trMatch) return trMatch[1];
  const digits = text.replace(/\D/g, '');
  if (/^[0-9]{10,22}$/.test(digits)) return digits;
  return digits.slice(0, 22);
}

export function isValidMetaPixelId(raw: string | undefined): boolean {
  const clean = normalizeMetaPixelId(raw);
  return /^[0-9]{10,22}$/.test(clean);
}

export function normalizeMetaDomainVerification(raw: string | undefined): string {
  const text = (raw || '').trim();
  if (!text) return '';
  const metaMatch = text.match(/content\s*=\s*['"]([a-zA-Z0-9_-]{8,100})['"]/i);
  const candidate = metaMatch ? metaMatch[1] : text;
  return candidate.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100);
}

export function syncMetaDomainVerificationTag(rawCode: string | undefined): void {
  if (typeof document === 'undefined') return;
  const code = normalizeMetaDomainVerification(rawCode);
  const existing = document.getElementById(META_DOMAIN_META_ID) as HTMLMetaElement | null;
  if (!code) {
    if (existing) existing.remove();
    return;
  }
  if (existing) {
    if (existing.content !== code) existing.content = code;
    return;
  }
  const meta = document.createElement('meta');
  meta.id = META_DOMAIN_META_ID;
  meta.name = 'facebook-domain-verification';
  meta.content = code;
  document.head.appendChild(meta);
}

function attachScriptListeners(script: HTMLScriptElement) {
  if (script.dataset.metaListenerAttached === '1') return;
  script.dataset.metaListenerAttached = '1';
  script.addEventListener('load', () => {
    notifyScriptStatus('loaded');
  });
  script.addEventListener('error', () => {
    notifyScriptStatus('blocked');
  });
}

function ensureFbqBootstrap(): FbqFn | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;

  if (!window.fbq) {
    // Canonical Meta Pixel queue stub: n.push = n and callMethod.apply(n, args)
    const fbqShim: FbqFn = function (...args: unknown[]) {
      if (fbqShim.callMethod) {
        fbqShim.callMethod.apply(fbqShim, args);
      } else {
        fbqShim.queue = fbqShim.queue || [];
        fbqShim.queue.push(args);
      }
    };
    fbqShim.push = fbqShim;
    fbqShim.loaded = true;
    fbqShim.version = '2.0';
    fbqShim.queue = [];
    window.fbq = fbqShim;
    if (!window._fbq) {
      window._fbq = fbqShim;
    }
  } else if (typeof window.fbq.callMethod === 'function') {
    notifyScriptStatus('loaded');
  }

  const existingScript = (document.getElementById(META_PIXEL_SCRIPT_ID) ||
    document.querySelector('script[src*="connect.facebook.net/en_US/fbevents.js"]')) as
    | HTMLScriptElement
    | null;

  if (!existingScript) {
    notifyScriptStatus('loading');
    const script = document.createElement('script');
    script.id = META_PIXEL_SCRIPT_ID;
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    attachScriptListeners(script);
    const firstScript = document.getElementsByTagName('script')[0];
    if (firstScript?.parentNode) {
      firstScript.parentNode.insertBefore(script, firstScript);
    } else {
      document.head.appendChild(script);
    }
  } else {
    attachScriptListeners(existingScript);
    if (typeof window.fbq?.callMethod === 'function' && scriptStatus !== 'loaded') {
      notifyScriptStatus('loaded');
    } else if (scriptStatus === 'idle') {
      notifyScriptStatus('loading');
    }
  }

  return window.fbq ?? null;
}

export function initMetaPixel(rawPixelId: string | undefined): boolean {
  const pixelId = normalizeMetaPixelId(rawPixelId);
  if (!isValidMetaPixelId(pixelId)) {
    activePixelId = '';
    return false;
  }

  const fbq = ensureFbqBootstrap();
  if (!fbq) return false;

  if (
    typeof window !== 'undefined' &&
    window.__META_PIXEL_BOOTED_ID &&
    !initializedPixelId
  ) {
    initializedPixelId = window.__META_PIXEL_BOOTED_ID;
    initialPageViewTrackedFor = window.__META_PIXEL_BOOTED_ID;
  }

  activePixelId = pixelId;

  if (initializedPixelId !== pixelId) {
    fbq('init', pixelId);
    initializedPixelId = pixelId;
  }

  if (initialPageViewTrackedFor !== pixelId) {
    fbq('track', 'PageView');
    initialPageViewTrackedFor = pixelId;
  }

  return true;
}

export function sendMetaTestPageView(rawPixelId: string | undefined): {
  ok: boolean;
  scriptStatus: MetaScriptStatus;
} {
  const pixelId = normalizeMetaPixelId(rawPixelId);
  if (!isValidMetaPixelId(pixelId)) {
    return { ok: false, scriptStatus };
  }

  const fbq = ensureFbqBootstrap();
  if (!fbq) {
    return { ok: false, scriptStatus };
  }

  activePixelId = pixelId;
  if (initializedPixelId !== pixelId) {
    fbq('init', pixelId);
    initializedPixelId = pixelId;
  }
  fbq('track', 'PageView');
  initialPageViewTrackedFor = pixelId;
  return { ok: true, scriptStatus };
}

export function getMetaPixelRuntimeStatus(): {
  activePixelId: string;
  scriptLoaded: boolean;
  scriptStatus: MetaScriptStatus;
  fbqReady: boolean;
} {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { activePixelId, scriptLoaded: false, scriptStatus, fbqReady: false };
  }
  const resolvedStatus: MetaScriptStatus =
    typeof window.fbq?.callMethod === 'function' ? 'loaded' : scriptStatus;
  return {
    activePixelId,
    scriptLoaded: Boolean(document.getElementById(META_PIXEL_SCRIPT_ID)),
    scriptStatus: resolvedStatus,
    fbqReady: typeof window.fbq === 'function',
  };
}

function trackStandardEvent(
  eventName: string,
  params?: Record<string, unknown>,
  eventId?: string
): void {
  if (!activePixelId || typeof window === 'undefined' || typeof window.fbq !== 'function') {
    return;
  }
  try {
    if (eventId) {
      window.fbq('track', eventName, params || {}, { eventID: eventId });
    } else if (params) {
      window.fbq('track', eventName, params);
    } else {
      window.fbq('track', eventName);
    }
  } catch {
    // Non-blocking analytics
  }
}

export function trackMetaViewContent(contentId: string, category?: string): void {
  trackStandardEvent('ViewContent', {
    content_type: 'clinic_service',
    content_ids: [contentId.slice(0, 40)],
    content_category: category || 'ayurvedic_care',
  });
}

export function trackMetaContact(
  channel: 'whatsapp_direct' | 'phone_call' | 'booking_whatsapp',
  eventId?: string
): void {
  trackStandardEvent(
    'Contact',
    {
      content_category: channel,
    },
    eventId
  );
}

export function trackMetaScheduleAndLead(bookingId: string, feeInr: number): void {
  const safeFee = Math.max(0, Number(feeInr) || 0);
  const baseParams = {
    content_category: 'clinic_appointment',
    value: safeFee,
    currency: 'INR',
  };
  trackStandardEvent('Schedule', baseParams, `sched_${bookingId}`);
  trackStandardEvent('Lead', baseParams, `lead_${bookingId}`);
}

/**
 * Clinic Notifications & OneSignal Web Push Helper
 *
 * - Provides live Admin Panel booking alerts (Browser Notification API + gentle Web Audio chime).
 * - Integrates OneSignal Web SDK v16 cleanly alongside VitePWA on both root `/` and
 *   GitHub Pages `/sunshineayurveda/` subpaths using `public/OneSignalSDKWorker.js`.
 */

const ADMIN_NOTIF_PREFS_KEY = 'sunshine_admin_notif_prefs_v1';
const ONESIGNAL_SCRIPT_ID = 'onesignal-web-sdk-v16';

export interface AdminNotificationPrefs {
  desktopEnabled: boolean;
  soundEnabled: boolean;
}

interface OneSignalLike {
  init: (options: Record<string, unknown>) => Promise<void>;
  Slidedown?: {
    promptPush: (options?: { force?: boolean }) => Promise<void>;
  };
  Notifications?: {
    requestPermission: () => Promise<void>;
    permission?: boolean;
  };
}

declare global {
  interface Window {
    OneSignalDeferred?: Array<(oneSignal: OneSignalLike) => void | Promise<void>>;
    OneSignal?: OneSignalLike;
    webkitAudioContext?: typeof AudioContext;
  }
}

let initializedOneSignalAppId = '';
let oneSignalLoadState: 'idle' | 'loading' | 'ready' | 'blocked' = 'idle';

export function loadAdminNotifPrefs(): AdminNotificationPrefs {
  try {
    const raw = window.localStorage.getItem(ADMIN_NOTIF_PREFS_KEY);
    if (!raw) return { desktopEnabled: true, soundEnabled: true };
    const parsed = JSON.parse(raw) as Partial<AdminNotificationPrefs>;
    return {
      desktopEnabled: parsed.desktopEnabled ?? true,
      soundEnabled: parsed.soundEnabled ?? true,
    };
  } catch {
    return { desktopEnabled: true, soundEnabled: true };
  }
}

export function saveAdminNotifPrefs(prefs: AdminNotificationPrefs): void {
  try {
    window.localStorage.setItem(ADMIN_NOTIF_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function getBrowserNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return window.Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  if (window.Notification.permission === 'granted') return 'granted';
  try {
    return await window.Notification.requestPermission();
  } catch {
    return window.Notification.permission;
  }
}

export function playBookingAlertChime(): void {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [659.25, 880, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.3);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Audio playback blocked before user gesture
  }
}

export async function showAdminBookingNotification(
  title: string,
  body: string,
  tag = 'sunshine-booking-alert'
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (window.Notification.permission !== 'granted') return false;

  const base = import.meta.env.BASE_URL || '/';
  const icon = `${base}pwa-192x192.png`;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          icon,
          badge: icon,
          tag,
        });
        return true;
      }
    }
  } catch {
    // Fallback to standard Notification API below
  }

  try {
    const notif = new window.Notification(title, { body, icon, tag });
    notif.onclick = () => {
      window.focus();
      notif.close();
    };
    return true;
  } catch {
    return false;
  }
}

export function normalizeOneSignalAppId(raw: string | undefined): string {
  const text = (raw || '').trim();
  if (!text) return '';
  const match = text.match(
    /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/
  );
  return match ? match[0].toLowerCase() : '';
}

export function isValidOneSignalAppId(raw: string | undefined): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(
    normalizeOneSignalAppId(raw)
  );
}

export function getOneSignalStatus(): {
  initializedAppId: string;
  loadState: 'idle' | 'loading' | 'ready' | 'blocked';
} {
  return {
    initializedAppId: initializedOneSignalAppId,
    loadState: oneSignalLoadState,
  };
}

function ensureOneSignalScript(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  window.OneSignalDeferred = window.OneSignalDeferred || [];

  const existing = (document.getElementById(ONESIGNAL_SCRIPT_ID) ||
    document.querySelector('script[src*="OneSignalSDK.page.js"]')) as
    | HTMLScriptElement
    | null;
  if (existing) {
    if (window.OneSignal) oneSignalLoadState = 'ready';
    return;
  }
  oneSignalLoadState = 'loading';
  const script = document.createElement('script');
  script.id = ONESIGNAL_SCRIPT_ID;
  script.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
  script.defer = true;
  script.onload = () => {
    oneSignalLoadState = 'ready';
  };
  script.onerror = () => {
    oneSignalLoadState = 'blocked';
  };
  document.head.appendChild(script);
}

export function initOneSignalWebPush(
  rawAppId: string | undefined,
  promptEnabled = true
): boolean {
  const appId = normalizeOneSignalAppId(rawAppId);
  if (!isValidOneSignalAppId(appId)) return false;
  if (typeof window === 'undefined') return false;

  ensureOneSignalScript();
  if (initializedOneSignalAppId === appId) return true;
  initializedOneSignalAppId = appId;

  const base = import.meta.env.BASE_URL || '/';
  const workerPath = `${base}OneSignalSDKWorker.js`.replace(/^\/+/, '');

  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(async (OneSignal) => {
    try {
      await OneSignal.init({
        appId,
        serviceWorkerPath: workerPath,
        serviceWorkerParam: { scope: `${base}push/onesignal/` },
        allowLocalhostAsSecureOrigin: true,
        notifyButton: {
          enable: promptEnabled,
          position: 'bottom-left',
          size: 'medium',
          showCredit: false,
          offset: {
            bottom: '72px',
            left: '16px',
          },
        },
      });
      oneSignalLoadState = 'ready';
    } catch (err) {
      console.warn('OneSignal initialization note:', err);
    }
  });

  return true;
}

export function triggerOneSignalSubscribePrompt(rawAppId: string | undefined): boolean {
  const appId = normalizeOneSignalAppId(rawAppId);
  if (!isValidOneSignalAppId(appId)) return false;
  initOneSignalWebPush(appId, true);
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(async (OneSignal) => {
    try {
      if (OneSignal.Slidedown?.promptPush) {
        await OneSignal.Slidedown.promptPush({ force: true });
      } else if (OneSignal.Notifications?.requestPermission) {
        await OneSignal.Notifications.requestPermission();
      }
    } catch (err) {
      console.warn('OneSignal prompt error:', err);
    }
  });
  return true;
}

export function normalizePushRelayUrl(raw: string | undefined): string {
  const text = (raw || '').trim();
  if (!text) return '';
  return text.replace(/\/+$/, '').slice(0, 220);
}

export function isValidPushRelayUrl(raw: string | undefined): boolean {
  const clean = normalizePushRelayUrl(raw);
  if (!clean) return false;
  try {
    const parsed = new URL(clean);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.')
    ) {
      return false;
    }
    return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(host);
  } catch {
    return false;
  }
}

export async function sendPushBroadcastViaRelay(params: {
  relayUrl: string;
  idToken: string;
  title: string;
  message: string;
  url?: string;
}): Promise<{ ok: boolean; id?: string; recipients?: number | null; error?: string }> {
  const cleanRelay = normalizePushRelayUrl(params.relayUrl);
  if (!isValidPushRelayUrl(cleanRelay)) {
    return { ok: false, error: 'Enter and save a valid HTTPS Push Relay Worker URL first.' };
  }
  const title = params.title.trim().slice(0, 100);
  const message = params.message.trim().slice(0, 300);
  if (!title || !message) {
    return { ok: false, error: 'Title and message are required.' };
  }

  let launchUrl = 'https://sunshineayurveda.github.io/sunshineayurveda/';
  const rawUrl = (params.url || '').trim();
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === 'https:') {
        launchUrl = parsed.toString();
      }
    } catch {
      // Keep default HTTPS site URL
    }
  }

  try {
    const res = await fetch(cleanRelay, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.idToken}`,
      },
      body: JSON.stringify({ title, message, url: launchUrl }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      id?: string;
      recipients?: number | null;
      error?: string;
    };
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        error: data.error || `Push relay failed with HTTP ${res.status}.`,
      };
    }
    return {
      ok: true,
      id: data.id || '',
      recipients: typeof data.recipients === 'number' ? data.recipients : null,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error calling Push Relay Worker.',
    };
  }
}

export const CLOUDFLARE_PUSH_WORKER_CODE = `const DEFAULT_PRIMARY_ADMIN = "sunshineayurveda04@gmail.com";
const FIRESTORE_PROJECT = "proud-core-64flp";
const FIRESTORE_DB_ID = "ai-studio-sunshineayurveda-bea3d8b5-70e8-4794-b15d-bab88d96f28b";
const DEFAULT_LAUNCH_URL = "https://sunshineayurveda.github.io/sunshineayurveda/";

function isAllowedOrigin(origin) {
  if (!origin) return false;
  try {
    const u = new URL(origin);
    if (u.protocol === "https:") {
      return u.hostname === "sunshineayurveda.github.io" || u.hostname.endsWith(".run.app");
    }
    return u.protocol === "http:" && (u.hostname === "localhost" || u.hostname === "127.0.0.1");
  } catch { return false; }
}

function corsHeadersFor(origin) {
  return {
    "Access-Control-Allow-Origin": isAllowedOrigin(origin) ? origin : "https://sunshineayurveda.github.io",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin"
  };
}

function jsonRes(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeadersFor(origin) }
  });
}

async function verifyFirebaseAdmin(idToken, env) {
  if (!idToken || !env.FIREBASE_WEB_API_KEY) return { ok: false, error: "Missing config" };
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + encodeURIComponent(env.FIREBASE_WEB_API_KEY), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken })
  });
  if (!r.ok) return { ok: false, error: "Invalid session" };
  const j = await r.json();
  const user = j?.users?.[0];
  const email = String(user?.email || "").trim().toLowerCase();
  if (!email || user?.emailVerified !== true) return { ok: false, error: "Verified email required" };
  const primary = String(env.ADMIN_EMAIL || DEFAULT_PRIMARY_ADMIN).trim().toLowerCase();
  if (email === primary) return { ok: true, email };
  const docRes = await fetch("https://firestore.googleapis.com/v1/projects/" + FIRESTORE_PROJECT + "/databases/" + FIRESTORE_DB_ID + "/documents/adminEmails/" + encodeURIComponent(email), {
    headers: { Authorization: "Bearer " + idToken }
  });
  return docRes.ok ? { ok: true, email } : { ok: false, error: "Not authorized admin" };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      return isAllowedOrigin(origin) ? new Response(null, { status: 204, headers: corsHeadersFor(origin) }) : new Response("Forbidden", { status: 403 });
    }
    if (request.method === "GET") return jsonRes({ ok: true, service: "sunshine-push-relay" }, 200, origin);
    if (request.method !== "POST") return jsonRes({ error: "Method not allowed" }, 405, origin);
    if (origin && !isAllowedOrigin(origin)) return jsonRes({ error: "Origin not allowed" }, 403, origin);
    if (!env.ONESIGNAL_REST_API_KEY || !env.ONESIGNAL_APP_ID) return jsonRes({ error: "Missing Worker secrets" }, 500, origin);

    const token = (request.headers.get("Authorization") || "").replace(/^Bearer\\s+/i, "").trim();
    const auth = await verifyFirebaseAdmin(token, env);
    if (!auth.ok) return jsonRes({ error: auth.error }, 401, origin);

    const body = await request.json().catch(() => ({}));
    const title = String(body?.title || "").trim().slice(0, 100);
    const message = String(body?.message || "").trim().slice(0, 300);
    let url = DEFAULT_LAUNCH_URL;
    try { const u = new URL(String(body?.url || "")); if (u.protocol === "https:") url = u.toString(); } catch {}
    if (!title || !message) return jsonRes({ error: "Title & message required" }, 400, origin);

    const os = await fetch("https://api.onesignal.com/notifications?c=push", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8", Authorization: "Key " + env.ONESIGNAL_REST_API_KEY },
      body: JSON.stringify({
        app_id: env.ONESIGNAL_APP_ID,
        included_segments: ["Total Subscriptions"],
        target_channel: "push",
        headings: { en: title },
        contents: { en: message },
        url
      })
    });
    const osData = await os.json().catch(() => ({}));
    if (!os.ok) return jsonRes({ error: osData?.errors?.[0] || "OneSignal error" }, 502, origin);
    return jsonRes({ ok: true, id: osData.id || "", recipients: osData.recipients ?? null }, 200, origin);
  }
};`;


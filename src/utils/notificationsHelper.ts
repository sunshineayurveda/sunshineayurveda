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

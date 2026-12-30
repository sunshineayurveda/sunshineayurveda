/**
 * Zero-Trust Cloudflare Worker Relay for Sunshine Ayurveda Clinic Admin Push
 *
 * Pre-configured for Sunshine Ayurveda Clinic (Firebase project proud-core-64flp
 * and OneSignal App ID 9a40e950-a739-4312-a828-4ef440887bd3).
 * Verifies Firebase Admin ID tokens cryptographically via Google JWKS (WebCrypto).
 *
 * ONLY 1 Secret Required in Cloudflare Worker → Settings → Variables & Secrets:
 *   - ONESIGNAL_REST_API_KEY  (from OneSignal → Settings → Keys & IDs → REST API Key)
 */

const ONESIGNAL_APP_ID = '9a40e950-a739-4312-a828-4ef440887bd3';
const PRIMARY_ADMIN = 'sunshineayurveda04@gmail.com';
const FIREBASE_PROJECT = 'proud-core-64flp';
const FIRESTORE_DB_ID = 'ai-studio-sunshineayurveda-bea3d8b5-70e8-4794-b15d-bab88d96f28b';
const DEFAULT_LAUNCH_URL = 'https://sunshineayurveda.github.io/sunshineayurveda/';
const FIREBASE_JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

let cachedJwks = null;
let cachedJwksExpires = 0;

function isAllowedOrigin(origin) {
  if (!origin) return false;
  try {
    const u = new URL(origin);
    if (u.protocol === 'https:') {
      return u.hostname === 'sunshineayurveda.github.io' || u.hostname.endsWith('.run.app');
    }
    return u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1');
  } catch {
    return false;
  }
}

function corsHeadersFor(origin) {
  return {
    'Access-Control-Allow-Origin': isAllowedOrigin(origin)
      ? origin
      : 'https://sunshineayurveda.github.io',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    Vary: 'Origin',
  };
}

function jsonResponse(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeadersFor(origin) },
  });
}

function base64UrlToBytes(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function getFirebaseJwks() {
  const now = Date.now();
  if (cachedJwks && now < cachedJwksExpires) return cachedJwks;
  const res = await fetch(FIREBASE_JWKS_URL);
  if (!res.ok) throw new Error('Unable to load Google public keys.');
  const data = await res.json();
  cachedJwks = data.keys || [];
  cachedJwksExpires = now + 60 * 60 * 1000;
  return cachedJwks;
}

async function verifyFirebaseAdmin(idToken) {
  if (!idToken) return { ok: false, error: 'Missing admin token.' };
  const parts = idToken.split('.');
  if (parts.length !== 3) return { ok: false, error: 'Malformed token.' };

  let header;
  let payload;
  try {
    header = JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[1])));
  } catch {
    return { ok: false, error: 'Invalid token encoding.' };
  }

  if (header.alg !== 'RS256' || !header.kid) {
    return { ok: false, error: 'Unsupported token signature.' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (
    payload.aud !== FIREBASE_PROJECT ||
    payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT}` ||
    !payload.sub ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec ||
    typeof payload.iat !== 'number' ||
    payload.iat > nowSec + 300
  ) {
    return { ok: false, error: 'Expired or invalid Firebase session.' };
  }

  const jwks = await getFirebaseJwks();
  const jwk = jwks.find((k) => k.kid === header.kid);
  if (!jwk) return { ok: false, error: 'Unknown token key.' };

  const cryptoKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );

  const signedBytes = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  const sigBytes = base64UrlToBytes(parts[2]);
  const validSig = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', cryptoKey, sigBytes, signedBytes);
  if (!validSig) return { ok: false, error: 'Invalid token signature.' };

  const email = String(payload.email || '').trim().toLowerCase();
  if (!email || payload.email_verified !== true) {
    return { ok: false, error: 'Verified clinic admin email required.' };
  }

  if (email === PRIMARY_ADMIN) return { ok: true, email };

  const docRes = await fetch(
    `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT}/databases/${FIRESTORE_DB_ID}/documents/adminEmails/${encodeURIComponent(
      email
    )}`,
    { headers: { Authorization: `Bearer ${idToken}` } }
  );
  return docRes.ok ? { ok: true, email } : { ok: false, error: 'Not an authorized clinic admin.' };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') {
      return isAllowedOrigin(origin)
        ? new Response(null, { status: 204, headers: corsHeadersFor(origin) })
        : new Response('Forbidden', { status: 403 });
    }

    if (request.method === 'GET') {
      return jsonResponse({ ok: true, service: 'sunshine-push-relay' }, 200, origin);
    }

    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405, origin);
    }

    if (origin && !isAllowedOrigin(origin)) {
      return jsonResponse({ error: 'Origin not allowed' }, 403, origin);
    }

    if (!env.ONESIGNAL_REST_API_KEY) {
      return jsonResponse(
        { error: 'Add ONESIGNAL_REST_API_KEY secret in Cloudflare Worker Settings.' },
        500,
        origin
      );
    }

    const token = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
    const auth = await verifyFirebaseAdmin(token);
    if (!auth.ok) return jsonResponse({ error: auth.error }, 401, origin);

    const body = await request.json().catch(() => ({}));
    const title = String(body?.title || '').trim().slice(0, 100);
    const message = String(body?.message || '').trim().slice(0, 300);
    let url = DEFAULT_LAUNCH_URL;
    try {
      const u = new URL(String(body?.url || ''));
      if (u.protocol === 'https:') url = u.toString();
    } catch {}

    if (!title || !message) {
      return jsonResponse({ error: 'Notification title and message are required.' }, 400, origin);
    }

    const appId = env.ONESIGNAL_APP_ID || ONESIGNAL_APP_ID;
    const os = await fetch('https://api.onesignal.com/notifications?c=push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Authorization: `Key ${env.ONESIGNAL_REST_API_KEY}`,
      },
      body: JSON.stringify({
        app_id: appId,
        included_segments: ['Total Subscriptions'],
        target_channel: 'push',
        headings: { en: title },
        contents: { en: message },
        url,
      }),
    });

    const osData = await os.json().catch(() => ({}));
    if (!os.ok) {
      return jsonResponse(
        { error: osData?.errors?.[0] || osData?.message || 'OneSignal error' },
        502,
        origin
      );
    }

    return jsonResponse(
      { ok: true, id: osData.id || '', recipients: osData.recipients ?? null },
      200,
      origin
    );
  },
};

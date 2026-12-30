/**
 * Zero-Trust Cloudflare Worker Relay for Sunshine Ayurveda Clinic Admin Push
 *
 * Free tier: 100,000 requests/day on Cloudflare Workers.
 * Keeps ONESIGNAL_REST_API_KEY strictly server-side in Cloudflare Secrets.
 *
 * Required Worker Environment Variables / Secrets:
 *   - ONESIGNAL_REST_API_KEY (Secret: OneSignal → Settings → Keys & IDs → REST API Key)
 *   - ONESIGNAL_APP_ID       (Text:   9a40e950-a739-4312-a828-4ef440887bd3)
 *   - FIREBASE_WEB_API_KEY   (Secret/Text: Firebase Web API Key)
 *   - ADMIN_EMAIL            (Text:   sunshineayurveda04@gmail.com)
 */

const DEFAULT_PRIMARY_ADMIN = 'sunshineayurveda04@gmail.com';
const FIRESTORE_PROJECT = 'proud-core-64flp';
const FIRESTORE_DB_ID = 'ai-studio-sunshineayurveda-bea3d8b5-70e8-4794-b15d-bab88d96f28b';
const DEFAULT_LAUNCH_URL = 'https://sunshineayurveda.github.io/sunshineayurveda/';

function isAllowedOrigin(origin) {
  if (!origin) return false;
  try {
    const u = new URL(origin);
    if (u.protocol === 'https:') {
      return (
        u.hostname === 'sunshineayurveda.github.io' ||
        u.hostname.endsWith('.run.app')
      );
    }
    if (u.protocol === 'http:') {
      return u.hostname === 'localhost' || u.hostname === '127.0.0.1';
    }
    return false;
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
    headers: {
      'Content-Type': 'application/json',
      ...corsHeadersFor(origin),
    },
  });
}

async function verifyFirebaseAdmin(idToken, env) {
  if (!idToken || !env.FIREBASE_WEB_API_KEY) {
    return { ok: false, error: 'Missing Firebase verification configuration.' };
  }

  const lookupRes = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(
      env.FIREBASE_WEB_API_KEY
    )}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );
  if (!lookupRes.ok) {
    return { ok: false, error: 'Invalid or expired admin login session.' };
  }

  const lookupJson = await lookupRes.json();
  const user = lookupJson?.users?.[0];
  const email = String(user?.email || '').trim().toLowerCase();
  if (!email || user?.emailVerified !== true) {
    return { ok: false, error: 'Verified clinic admin email is required.' };
  }

  const primaryAdmin = String(env.ADMIN_EMAIL || DEFAULT_PRIMARY_ADMIN)
    .trim()
    .toLowerCase();
  if (email === primaryAdmin) {
    return { ok: true, email };
  }

  // Also check Firestore adminEmails/{email} using the caller's verified token
  const docUrl = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT}/databases/${FIRESTORE_DB_ID}/documents/adminEmails/${encodeURIComponent(
    email
  )}`;
  const adminDocRes = await fetch(docUrl, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (adminDocRes.ok) {
    return { ok: true, email };
  }

  return { ok: false, error: 'Account is not authorized to send clinic push alerts.' };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') {
      if (!isAllowedOrigin(origin)) {
        return new Response('Forbidden origin', { status: 403 });
      }
      return new Response(null, { status: 204, headers: corsHeadersFor(origin) });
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

    if (!env.ONESIGNAL_REST_API_KEY || !env.ONESIGNAL_APP_ID) {
      return jsonResponse(
        { error: 'Worker missing ONESIGNAL_REST_API_KEY or ONESIGNAL_APP_ID secret.' },
        500,
        origin
      );
    }

    const authHeader = request.headers.get('Authorization') || '';
    const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    const idToken = tokenMatch ? tokenMatch[1].trim() : '';
    const authCheck = await verifyFirebaseAdmin(idToken, env);
    if (!authCheck.ok) {
      return jsonResponse({ error: authCheck.error }, 401, origin);
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON request body.' }, 400, origin);
    }

    const title = String(payload?.title || '').trim().slice(0, 100);
    const message = String(payload?.message || '').trim().slice(0, 300);
    const rawUrl = String(payload?.url || '').trim().slice(0, 220);

    if (!title || !message) {
      return jsonResponse({ error: 'Notification title and message are required.' }, 400, origin);
    }

    let launchUrl = DEFAULT_LAUNCH_URL;
    if (rawUrl) {
      try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol === 'https:') {
          launchUrl = parsed.toString();
        }
      } catch {
        launchUrl = DEFAULT_LAUNCH_URL;
      }
    }

    const osRes = await fetch('https://api.onesignal.com/notifications?c=push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Authorization: `Key ${env.ONESIGNAL_REST_API_KEY}`,
      },
      body: JSON.stringify({
        app_id: env.ONESIGNAL_APP_ID,
        included_segments: ['Total Subscriptions'],
        target_channel: 'push',
        headings: { en: title },
        contents: { en: message },
        url: launchUrl,
      }),
    });

    const osData = await osRes.json().catch(() => ({}));
    if (!osRes.ok) {
      return jsonResponse(
        {
          error:
            osData?.errors?.[0] ||
            osData?.message ||
            `OneSignal rejected request (${osRes.status}).`,
        },
        502,
        origin
      );
    }

    return jsonResponse(
      {
        ok: true,
        id: osData.id || '',
        recipients: typeof osData.recipients === 'number' ? osData.recipients : null,
        sentBy: authCheck.email,
      },
      200,
      origin
    );
  },
};

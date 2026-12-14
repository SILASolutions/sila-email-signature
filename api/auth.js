// Verifies a Google sign-in and sets a signed session cookie for @silagroup.co.in accounts only.
const COOKIE = 'sila_sig_session';
const DOMAIN = 'silagroup.co.in';
const DAYS = 30;

const b64url = (buf) =>
  Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });

export async function POST(request) {
  const secret = process.env.SESSION_SECRET;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!secret || !clientId) return json(500, { error: 'Sign-in is not set up yet.' });

  let credential;
  try {
    ({ credential } = await request.json());
  } catch {
    return json(400, { error: 'Bad request.' });
  }
  if (!credential) return json(400, { error: 'Missing Google sign-in.' });

  // Google checks the token's signature and expiry and returns its claims.
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential));
  if (!r.ok) return json(401, { error: 'Google sign-in could not be verified. Please try again.' });
  const t = await r.json();

  const email = String(t.email || '').toLowerCase();
  if (t.aud !== clientId) return json(401, { error: 'Google sign-in could not be verified. Please try again.' });
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(t.iss)) return json(401, { error: 'Google sign-in could not be verified.' });
  if (String(t.email_verified) !== 'true' || t.hd !== DOMAIN || !email.endsWith('@' + DOMAIN)) {
    return json(403, { error: 'Please sign in with your @silagroup.co.in account.' });
  }

  const payload = b64url(JSON.stringify({ e: email, x: Math.floor(Date.now() / 1000) + DAYS * 86400 }));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = b64url(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload)));
  const cookie = `${COOKIE}=${payload}.${sig}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${DAYS * 86400}`;
  return json(200, { ok: true, email }, { 'set-cookie': cookie });
}

// Only @silagroup.co.in Google accounts may open the signature maker.
// Every page and file is checked here, except the login page and the auth API.
export const config = {
  matcher: ['/((?!login|api/|favicon).*)'],
};

const COOKIE = 'sila_sig_session';

const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function valid(token, secret) {
  if (!token || !secret) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const expected = b64url(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload)));
  if (expected !== sig) return false;
  try {
    const data = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof data.e === 'string' && data.e.toLowerCase().endsWith('@silagroup.co.in') && data.x > Date.now() / 1000;
  } catch {
    return false;
  }
}

export default async function middleware(request) {
  const cookies = request.headers.get('cookie') || '';
  const m = cookies.match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  if (await valid(m && m[1], process.env.SESSION_SECRET)) return; // signed in: continue to the page
  const url = new URL(request.url);
  const login = new URL('/login', request.url);
  if (url.pathname !== '/' && url.pathname !== '/index.html') login.searchParams.set('next', url.pathname);
  return Response.redirect(login, 302);
}

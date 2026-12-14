// Signs the person out and sends them back to the login page.
export function GET(request) {
  return new Response(null, {
    status: 302,
    headers: {
      location: new URL('/login', request.url).toString(),
      'set-cookie': 'sila_sig_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0',
      'cache-control': 'no-store',
    },
  });
}

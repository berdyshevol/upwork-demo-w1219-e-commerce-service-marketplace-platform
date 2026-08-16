import { NextResponse } from 'next/server';
import { isLang, LANG_COOKIE } from '@/lib/i18n';

/** Only same-origin absolute paths, so the toggle cannot be turned into an open redirect. */
function safeTarget(raw: string): string {
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/';
  return raw;
}

export async function POST(request: Request) {
  const form = await request.formData();
  const target = safeTarget(String(form.get('target') ?? '/'));

  const current = request.headers
    .get('cookie')
    ?.split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${LANG_COOKIE}=`))
    ?.slice(LANG_COOKIE.length + 1);

  const next = isLang(current) && current === 'ar' ? 'en' : 'ar';

  // A relative Location keeps the browser on the exact origin it came from.
  // Rebuilding an absolute URL from request.url can normalise the host (e.g.
  // 127.0.0.1 -> localhost), which would land the visitor on an origin that
  // cannot see the cookie we are setting here.
  const response = new NextResponse(null, { status: 303, headers: { location: target } });
  response.cookies.set(LANG_COOKIE, next, {
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}

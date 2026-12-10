import { NextResponse } from 'next/server';

const COOKIE_NAME = 'nd_token';

export async function POST(request) {
  const { token } = await request.json().catch(() => ({}));
  if (!token) {
    return NextResponse.json({ message: 'Token yuborilmadi' }, { status: 400 });
  }

  const isHttps =
    request.nextUrl.protocol === 'https:' ||
    request.headers.get('x-forwarded-proto') === 'https';

  const response = NextResponse.json({ ok: true });
  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(COOKIE_NAME);
  return response;
}

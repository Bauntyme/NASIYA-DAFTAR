import { cookies } from 'next/headers';

const SERVER_API_URL =
  process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function getSessionToken() {
  const cookieStore = await cookies();
  return cookieStore.get('nd_token')?.value || '';
}

export async function tryGetCurrentUser(token) {
  if (!token) return null;

  try {
    const response = await fetch(`${SERVER_API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!response.ok) return null;
    const data = await response.json().catch(() => ({}));
    return data.user || null;
  } catch {
    return null;
  }
}

export async function serverFetch(path, token) {
  try {
    const response = await fetch(`${SERVER_API_URL}${path}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    const data = await response.json().catch(() => ({}));
    return {
      ok: response.ok,
      status: response.status,
      data,
    };
  } catch {
    return {
      ok: false,
      status: 503,
      data: { message: 'Server bilan bog‘lanib bo‘lmadi' },
    };
  }
}

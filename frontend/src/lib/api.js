const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

let backendWarmed = false;

export function warmBackend() {
  if (backendWarmed || typeof window === 'undefined') return;
  backendWarmed = true;
  fetch(`${BASE_URL}/health`, { method: 'GET' }).catch(() => {});
}

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      `Backend serverga ulanib bo‘lmadi (${BASE_URL}). Server ishlayotganini tekshiring.`
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'So‘rov bajarishda xatolik yuz berdi');
    error.status = response.status;
    throw error;
  }

  return data;
}

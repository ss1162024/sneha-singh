import { getFirebaseIdTokenOrNull } from './firebase.ts';

export async function apiRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('X-Requested-With', 'XMLHttpRequest');

  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const fbToken = await getFirebaseIdTokenOrNull();
  if (fbToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${fbToken}`);
  }

  const response = await fetch(url, {
    ...init,
    headers,
    credentials: 'include',
  });

  const text = await response.text();
  let parsed: Record<string, unknown> = {};
  if (text) {
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      parsed = { error: text };
    }
  }

  if (!response.ok) {
    const errMsg =
      typeof parsed['error'] === 'string'
        ? parsed['error']
        : `Request failed (${response.status})`;
    throw new Error(errMsg);
  }

  return parsed as T;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

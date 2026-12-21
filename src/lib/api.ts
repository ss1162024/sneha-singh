import { getFirebaseIdTokenOrNull } from './firebase.ts';

export interface ApiRequestOptions extends RequestInit {
  skipAuth?: boolean;
}

export async function apiRequest<T>(url: string, init: ApiRequestOptions = {}): Promise<T> {
  const { skipAuth = false, ...fetchInit } = init;
  const headers = new Headers(fetchInit.headers);
  headers.set('X-Requested-With', 'XMLHttpRequest');

  if (fetchInit.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (!skipAuth && !headers.has('Authorization')) {
    const fbToken = await getFirebaseIdTokenOrNull();
    if (fbToken) {
      headers.set('Authorization', `Bearer ${fbToken}`);
    }
  }

  const response = await fetch(url, {
    ...fetchInit,
    headers,
    credentials: 'include',
  });

  const contentType = response.headers.get('content-type') || '';
  const text = await response.text();
  const looksLikeHtml =
    contentType.includes('text/html') || text.trimStart().toLowerCase().startsWith('<!doctype');

  let parsed: Record<string, unknown> = {};
  if (text && !looksLikeHtml) {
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
        : looksLikeHtml
          ? 'The backend API is unreachable on this host.'
          : `Request failed (${response.status})`;
    throw new Error(errMsg);
  }

  if (looksLikeHtml) {
    throw new Error(
      'The backend API returned a web page instead of JSON. Deploy as a full-stack Node.js server (npm run start) so /api routes are active.',
    );
  }

  return parsed as T;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

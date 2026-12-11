import 'server-only';
import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
import type { AdminUserProfile } from './types';

export function isHttpsRequest(request?: Request, headerStore?: Headers): boolean {
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;

  if (request) {
    const forwardedProto = request.headers
      .get('x-forwarded-proto')
      ?.split(',')[0]
      ?.trim()
      .toLowerCase();
    if (forwardedProto) return forwardedProto === 'https';
    return request.url.startsWith('https://');
  }

  if (headerStore) {
    const forwardedProto = headerStore
      .get('x-forwarded-proto')
      ?.split(',')[0]
      ?.trim()
      .toLowerCase();
    if (forwardedProto) return forwardedProto === 'https';
    const origin = headerStore.get('origin') || headerStore.get('referer') || '';
    return origin.startsWith('https://');
  }

  return false;
}

export const ACCESS_COOKIE_NAME = 'skd_access_token';
export const REFRESH_COOKIE_NAME = 'skd_refresh_token';

export function getCmsBackendUrl(): string {
  return (process.env.CMS_BACKEND_URL || 'http://127.0.0.1:4000').replace(/\/+$/, '');
}

interface ParsedCookie {
  name: string;
  value: string;
  maxAge?: number;
}

function parseBackendCookies(headers: Headers): ParsedCookie[] {
  const getSetCookie = (headers as unknown as { getSetCookie?: () => string[] }).getSetCookie;
  const rawList =
    typeof getSetCookie === 'function'
      ? getSetCookie.call(headers)
      : headers.get('set-cookie')
        ? [headers.get('set-cookie') as string]
        : [];

  const parsed: ParsedCookie[] = [];
  for (const header of rawList) {
    const parts = header.split(';').map((p) => p.trim());
    const [nameValue, ...attrs] = parts;
    if (!nameValue) continue;
    const eqIndex = nameValue.indexOf('=');
    if (eqIndex <= 0) continue;

    const name = nameValue.slice(0, eqIndex);
    const value = nameValue.slice(eqIndex + 1);
    if (name !== ACCESS_COOKIE_NAME && name !== REFRESH_COOKIE_NAME) continue;

    let maxAge: number | undefined;
    for (const attr of attrs) {
      const [k, v] = attr.split('=');
      if (k?.toLowerCase() === 'max-age' && v) {
        const num = Number.parseInt(v, 10);
        if (!Number.isNaN(num)) maxAge = num;
      }
    }

    parsed.push({ name, value, maxAge });
  }
  return parsed;
}

export function applyBackendCookies(
  res: NextResponse,
  backendHeaders: Headers,
  options?: { secure?: boolean },
): ParsedCookie[] {
  const parsed = parseBackendCookies(backendHeaders);
  const secure = options?.secure ?? false;

  for (const cookie of parsed) {
    if (!cookie.value || cookie.maxAge === 0) {
      res.cookies.delete({ name: cookie.name, path: '/' });
    } else {
      res.cookies.set(cookie.name, cookie.value, {
        httpOnly: true,
        sameSite: 'lax',
        secure,
        path: '/',
        ...(cookie.maxAge !== undefined ? { maxAge: cookie.maxAge } : {}),
      });
    }
  }
  return parsed;
}

export function clearSessionCookies(res: NextResponse): void {
  res.cookies.delete({ name: ACCESS_COOKIE_NAME, path: '/' });
  res.cookies.delete({ name: REFRESH_COOKIE_NAME, path: '/' });
}

export async function proxyAuthenticatedRequest(
  method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  backendPath: string,
  options?: {
    body?: unknown;
    extraHeaders?: Record<string, string>;
  },
): Promise<NextResponse> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
  const backendUrl = getCmsBackendUrl();

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
  }

  const hasBody = options?.body !== undefined && method !== 'GET';
  const serializedBody = hasBody ? JSON.stringify(options.body) : undefined;

  const makeRequest = (token?: string) =>
    fetch(`${backendUrl}${backendPath}`, {
      method,
      headers: {
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options?.extraHeaders ?? {}),
      },
      ...(serializedBody !== undefined ? { body: serializedBody } : {}),
      cache: 'no-store',
    });

  let backendRes = accessToken ? await makeRequest(accessToken) : null;
  let refreshHeaders: Headers | null = null;

  if ((!backendRes || backendRes.status === 401) && refreshToken) {
    const refreshRes = await fetch(`${backendUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `${REFRESH_COOKIE_NAME}=${refreshToken}`,
      },
      body: JSON.stringify({}),
      cache: 'no-store',
    });

    if (refreshRes.ok) {
      refreshHeaders = refreshRes.headers;
      const refreshedCookies = parseBackendCookies(refreshRes.headers);
      const nextAccess = refreshedCookies.find((c) => c.name === ACCESS_COOKIE_NAME)?.value;
      if (nextAccess) {
        backendRes = await makeRequest(nextAccess);
      }
    } else {
      const unauthRes = NextResponse.json(
        { message: 'Session expired' },
        { status: 401 },
      );
      clearSessionCookies(unauthRes);
      return unauthRes;
    }
  }

  if (!backendRes) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
  }

  const data = await backendRes.json().catch(() => ({}));
  const nextRes = NextResponse.json(data, { status: backendRes.status });

  if (refreshHeaders) {
    const reqHeaders = await headers().catch(() => undefined);
    applyBackendCookies(nextRes, refreshHeaders, {
      secure: isHttpsRequest(undefined, reqHeaders),
    });
  }

  return nextRes;
}

export async function proxyAuthenticatedGet(
  backendPath: string,
  extraHeaders?: Record<string, string>,
): Promise<NextResponse> {
  return proxyAuthenticatedRequest('GET', backendPath, { extraHeaders });
}

export async function proxyAuthenticatedMultipart(
  backendPath: string,
  formData: FormData,
  extraHeaders?: Record<string, string>,
): Promise<NextResponse> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
  const backendUrl = getCmsBackendUrl();

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
  }

  const makeRequest = (token?: string) =>
    fetch(`${backendUrl}${backendPath}`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(extraHeaders ?? {}),
      },
      body: formData,
      cache: 'no-store',
    });

  let backendRes = accessToken ? await makeRequest(accessToken) : null;
  let refreshHeaders: Headers | null = null;

  if ((!backendRes || backendRes.status === 401) && refreshToken) {
    const refreshRes = await fetch(`${backendUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `${REFRESH_COOKIE_NAME}=${refreshToken}`,
      },
      body: JSON.stringify({}),
      cache: 'no-store',
    });

    if (refreshRes.ok) {
      refreshHeaders = refreshRes.headers;
      const refreshedCookies = parseBackendCookies(refreshRes.headers);
      const nextAccess = refreshedCookies.find((c) => c.name === ACCESS_COOKIE_NAME)?.value;
      if (nextAccess) {
        backendRes = await makeRequest(nextAccess);
      }
    } else {
      const unauthRes = NextResponse.json(
        { message: 'Session expired' },
        { status: 401 },
      );
      clearSessionCookies(unauthRes);
      return unauthRes;
    }
  }

  if (!backendRes) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
  }

  const data = await backendRes.json().catch(() => ({}));
  const nextRes = NextResponse.json(data, { status: backendRes.status });

  if (refreshHeaders) {
    const reqHeaders = await headers().catch(() => undefined);
    applyBackendCookies(nextRes, refreshHeaders, {
      secure: isHttpsRequest(undefined, reqHeaders),
    });
  }

  return nextRes;
}

export async function getServerAdminSession(): Promise<AdminUserProfile | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  if (!accessToken) {
    return null;
  }

  try {
    const res = await fetch(`${getCmsBackendUrl()}/api/auth/me`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      return null;
    }

    return (await res.json()) as AdminUserProfile;
  } catch {
    return null;
  }
}

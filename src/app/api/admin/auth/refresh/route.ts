import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  applyBackendCookies,
  clearSessionCookies,
  getCmsBackendUrl,
  REFRESH_COOKIE_NAME,
} from '@/lib/admin/bff';

export async function POST(): Promise<NextResponse> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;

  if (!refreshToken) {
    const res = NextResponse.json({ message: 'Refresh token missing' }, { status: 401 });
    clearSessionCookies(res);
    return res;
  }

  try {
    const backendRes = await fetch(`${getCmsBackendUrl()}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `${REFRESH_COOKIE_NAME}=${refreshToken}`,
      },
      body: JSON.stringify({}),
      cache: 'no-store',
    });

    const data = await backendRes.json().catch(() => ({}));
    const response = NextResponse.json(data, { status: backendRes.status });

    if (backendRes.ok) {
      applyBackendCookies(response, backendRes.headers);
    } else {
      clearSessionCookies(response);
    }

    return response;
  } catch {
    return NextResponse.json(
      { message: 'Authentication service is unavailable' },
      { status: 503 },
    );
  }
}

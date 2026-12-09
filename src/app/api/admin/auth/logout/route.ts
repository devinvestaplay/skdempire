import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  clearSessionCookies,
  getCmsBackendUrl,
  REFRESH_COOKIE_NAME,
} from '@/lib/admin/bff';

export async function POST(): Promise<NextResponse> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;

  try {
    await fetch(`${getCmsBackendUrl()}/api/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(refreshToken ? { Cookie: `${REFRESH_COOKIE_NAME}=${refreshToken}` } : {}),
      },
      body: JSON.stringify({}),
      cache: 'no-store',
    });
  } catch {
    // Always clear browser session cookies even if backend is unreachable
  }

  const response = NextResponse.json({ success: true }, { status: 200 });
  clearSessionCookies(response);
  return response;
}

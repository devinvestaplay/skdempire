import { NextResponse } from 'next/server';
import { applyBackendCookies, getCmsBackendUrl, isHttpsRequest } from '@/lib/admin/bff';

export async function POST(request: Request): Promise<NextResponse> {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }

  try {
    const backendRes = await fetch(`${getCmsBackendUrl()}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': request.headers.get('user-agent') || 'skdempire-bff',
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });

    const data = await backendRes.json().catch(() => ({}));
    const response = NextResponse.json(data, { status: backendRes.status });

    if (backendRes.ok) {
      applyBackendCookies(response, backendRes.headers, {
        secure: isHttpsRequest(request),
      });
    }

    return response;
  } catch {
    return NextResponse.json(
      { message: 'Authentication service is unavailable' },
      { status: 503 },
    );
  }
}

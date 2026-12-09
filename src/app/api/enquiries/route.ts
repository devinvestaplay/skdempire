import { NextResponse } from 'next/server';

function getCmsBackendUrl(): string {
  return (process.env.CMS_BACKEND_URL || 'http://127.0.0.1:4000').replace(/\/+$/, '');
}

export async function POST(request: Request): Promise<NextResponse> {
  const payload = await request.json().catch(() => null);
  if (!payload || typeof payload !== 'object') {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }

  try {
    const backendRes = await fetch(
      `${getCmsBackendUrl()}/api/public/sites/skd-empire/enquiries`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        cache: 'no-store',
      },
    );

    const data = await backendRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: backendRes.status });
  } catch {
    return NextResponse.json(
      { message: 'Enquiry service is temporarily unavailable' },
      { status: 503 },
    );
  }
}

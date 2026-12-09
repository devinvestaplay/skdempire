import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ACCESS_COOKIE_NAME, getCmsBackendUrl } from '@/lib/admin/bff';

export async function GET(request: Request): Promise<NextResponse> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  if (!accessToken) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.toString();
  const path = query
    ? `/api/admin/enquiries/export?${query}`
    : '/api/admin/enquiries/export';

  const backendRes = await fetch(`${getCmsBackendUrl()}${path}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'X-Site-Key': 'skd-empire',
    },
    cache: 'no-store',
  });

  if (!backendRes.ok) {
    const err = await backendRes.json().catch(() => ({ message: 'Export failed' }));
    return NextResponse.json(err, { status: backendRes.status });
  }

  const csvText = await backendRes.text();
  return new NextResponse(csvText, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="skd-empire-enquiries.csv"',
    },
  });
}

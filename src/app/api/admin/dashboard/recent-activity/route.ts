import { NextResponse } from 'next/server';
import { proxyAuthenticatedGet } from '@/lib/admin/bff';

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const site = searchParams.get('site')?.trim();
  const limit = searchParams.get('limit')?.trim() || '15';

  if (!site) {
    return NextResponse.json({ message: 'Query parameter "site" is required' }, { status: 400 });
  }

  return proxyAuthenticatedGet(
    `/api/admin/dashboard/recent-activity?site=${encodeURIComponent(site)}&limit=${encodeURIComponent(limit)}`,
    { 'X-Site-Key': site },
  );
}

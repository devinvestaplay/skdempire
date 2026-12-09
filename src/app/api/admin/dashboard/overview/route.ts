import { NextResponse } from 'next/server';
import { proxyAuthenticatedGet } from '@/lib/admin/bff';

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const site = searchParams.get('site')?.trim();

  if (!site) {
    return NextResponse.json({ message: 'Query parameter "site" is required' }, { status: 400 });
  }

  return proxyAuthenticatedGet(
    `/api/admin/dashboard/overview?site=${encodeURIComponent(site)}`,
    { 'X-Site-Key': site },
  );
}

import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const query = searchParams.toString();
  const path = query ? `/api/admin/enquiries?${query}` : '/api/admin/enquiries';
  return proxyAuthenticatedRequest('GET', path, {
    extraHeaders: { 'X-Site-Key': 'skd-empire' },
  });
}

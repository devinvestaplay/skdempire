import type { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

export async function GET(request: Request): Promise<NextResponse> {
  const { search } = new URL(request.url);
  return proxyAuthenticatedRequest('GET', `/api/admin/media${search}`, {
    extraHeaders: { 'X-Site-Key': 'skd-empire' },
  });
}

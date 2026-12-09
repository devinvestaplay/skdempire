import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

export async function POST(request: Request): Promise<NextResponse> {
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }
  return proxyAuthenticatedRequest('POST', '/api/admin/projects/media/external-url', {
    body,
    extraHeaders: { 'X-Site-Key': 'skd-empire' },
  });
}

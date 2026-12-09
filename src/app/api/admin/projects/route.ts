import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

const SKD_EMPIRE_HEADER = { 'X-Site-Key': 'skd-empire' };

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const query = searchParams.toString();
  const path = query ? `/api/admin/projects?${query}` : '/api/admin/projects';
  return proxyAuthenticatedRequest('GET', path, { extraHeaders: SKD_EMPIRE_HEADER });
}

export async function POST(request: Request): Promise<NextResponse> {
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }
  return proxyAuthenticatedRequest('POST', '/api/admin/projects', {
    body,
    extraHeaders: SKD_EMPIRE_HEADER,
  });
}

import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

const SKD_EMPIRE_HEADER = { 'X-Site-Key': 'skd-empire' };

export async function GET(request: Request): Promise<NextResponse> {
  const { search } = new URL(request.url);
  return proxyAuthenticatedRequest('GET', `/api/admin/testimonials${search}`, {
    extraHeaders: SKD_EMPIRE_HEADER,
  });
}

export async function POST(request: Request): Promise<NextResponse> {
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }
  return proxyAuthenticatedRequest('POST', '/api/admin/testimonials', {
    body,
    extraHeaders: SKD_EMPIRE_HEADER,
  });
}

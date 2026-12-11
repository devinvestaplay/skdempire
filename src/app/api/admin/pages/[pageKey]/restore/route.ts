import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

export async function POST(
  request: Request,
  context: { params: Promise<{ pageKey: string }> },
): Promise<NextResponse> {
  const { pageKey } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }
  return proxyAuthenticatedRequest(
    'POST',
    `/api/admin/pages/${encodeURIComponent(pageKey)}/restore`,
    { body, extraHeaders: { 'X-Site-Key': 'skd-empire' } },
  );
}

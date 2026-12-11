import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ pageKey: string; sectionKey: string }> },
): Promise<NextResponse> {
  const { pageKey, sectionKey } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }
  return proxyAuthenticatedRequest(
    'PATCH',
    `/api/admin/pages/${encodeURIComponent(pageKey)}/sections/${encodeURIComponent(sectionKey)}`,
    { body, extraHeaders: { 'X-Site-Key': 'skd-empire' } },
  );
}

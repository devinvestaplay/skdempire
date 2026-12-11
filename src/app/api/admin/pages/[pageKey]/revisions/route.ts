import type { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

export async function GET(
  _request: Request,
  context: { params: Promise<{ pageKey: string }> },
): Promise<NextResponse> {
  const { pageKey } = await context.params;
  return proxyAuthenticatedRequest(
    'GET',
    `/api/admin/pages/${encodeURIComponent(pageKey)}/revisions`,
    { extraHeaders: { 'X-Site-Key': 'skd-empire' } },
  );
}

import type { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id } = await context.params;
  return proxyAuthenticatedRequest(
    'POST',
    `/api/admin/users/${encodeURIComponent(id)}/revoke-sessions`,
    { extraHeaders: { 'X-Site-Key': 'skd-empire' } },
  );
}

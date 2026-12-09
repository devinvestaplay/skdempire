import type { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id } = await context.params;
  return proxyAuthenticatedRequest(
    'GET',
    `/api/admin/projects/${encodeURIComponent(id)}/published`,
    { extraHeaders: { 'X-Site-Key': 'skd-empire' } },
  );
}

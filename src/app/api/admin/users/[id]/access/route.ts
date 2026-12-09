import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }
  return proxyAuthenticatedRequest(
    'PATCH',
    `/api/admin/users/${encodeURIComponent(id)}/access`,
    { body, extraHeaders: { 'X-Site-Key': 'skd-empire' } },
  );
}

import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }
  return proxyAuthenticatedRequest(
    'PUT',
    `/api/admin/projects/${encodeURIComponent(id)}/sector-details`,
    { body, extraHeaders: { 'X-Site-Key': 'skd-empire' } },
  );
}

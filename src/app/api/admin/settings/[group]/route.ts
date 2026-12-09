import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

const SKD_EMPIRE_HEADER = { 'X-Site-Key': 'skd-empire' };

export async function GET(
  _request: Request,
  context: { params: Promise<{ group: string }> },
): Promise<NextResponse> {
  const { group } = await context.params;
  return proxyAuthenticatedRequest(
    'GET',
    `/api/admin/settings/${encodeURIComponent(group)}`,
    { extraHeaders: SKD_EMPIRE_HEADER },
  );
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ group: string }> },
): Promise<NextResponse> {
  const { group } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }

  const response = await proxyAuthenticatedRequest(
    'PATCH',
    `/api/admin/settings/${encodeURIComponent(group)}`,
    { body, extraHeaders: SKD_EMPIRE_HEADER },
  );

  if (response.ok) {
    revalidateTag('skd-empire-settings', 'max');
    revalidatePath('/', 'layout');
  }

  return response;
}

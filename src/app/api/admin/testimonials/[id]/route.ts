import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

const SKD_EMPIRE_HEADER = { 'X-Site-Key': 'skd-empire' };

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id } = await context.params;
  return proxyAuthenticatedRequest(
    'GET',
    `/api/admin/testimonials/${encodeURIComponent(id)}`,
    { extraHeaders: SKD_EMPIRE_HEADER },
  );
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }
  const response = await proxyAuthenticatedRequest(
    'PATCH',
    `/api/admin/testimonials/${encodeURIComponent(id)}`,
    { body, extraHeaders: SKD_EMPIRE_HEADER },
  );
  if (response.ok) {
    revalidateTag('skd-empire-testimonials', 'max');
    revalidatePath('/');
  }
  return response;
}

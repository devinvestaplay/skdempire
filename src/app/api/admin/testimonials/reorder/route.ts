import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

const SKD_EMPIRE_HEADER = { 'X-Site-Key': 'skd-empire' };

export async function PUT(request: Request): Promise<NextResponse> {
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }
  const response = await proxyAuthenticatedRequest(
    'PUT',
    '/api/admin/testimonials/reorder',
    { body, extraHeaders: SKD_EMPIRE_HEADER },
  );
  if (response.ok) {
    revalidateTag('skd-empire-testimonials', 'max');
    revalidatePath('/');
  }
  return response;
}

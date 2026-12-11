import { revalidatePath, revalidateTag } from 'next/cache';
import type { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id } = await context.params;
  const response = await proxyAuthenticatedRequest(
    'POST',
    `/api/admin/testimonials/${encodeURIComponent(id)}/unpublish`,
    { extraHeaders: { 'X-Site-Key': 'skd-empire' } },
  );
  if (response.ok) {
    revalidateTag('skd-empire-testimonials', 'max');
    revalidatePath('/');
  }
  return response;
}

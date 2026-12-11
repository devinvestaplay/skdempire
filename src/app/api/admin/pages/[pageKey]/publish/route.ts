import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

export async function POST(
  request: Request,
  context: { params: Promise<{ pageKey: string }> },
): Promise<NextResponse> {
  const { pageKey } = await context.params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const response = await proxyAuthenticatedRequest(
    'POST',
    `/api/admin/pages/${encodeURIComponent(pageKey)}/publish`,
    { body, extraHeaders: { 'X-Site-Key': 'skd-empire' } },
  );

  if (response.ok) {
    const cloned = response.clone();
    const data = (await cloned.json().catch(() => ({}))) as { routePath?: string };
    revalidateTag(`skd-empire-page-${pageKey}`, 'max');
    if (data.routePath) {
      revalidatePath(data.routePath);
    }
  }

  return response;
}

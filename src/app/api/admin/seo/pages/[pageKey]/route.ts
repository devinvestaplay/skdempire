import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

const SKD_EMPIRE_HEADER = { 'X-Site-Key': 'skd-empire' };

export async function GET(
  _request: Request,
  context: { params: Promise<{ pageKey: string }> },
): Promise<NextResponse> {
  const { pageKey } = await context.params;
  return proxyAuthenticatedRequest(
    'GET',
    `/api/admin/seo/pages/${encodeURIComponent(pageKey)}`,
    { extraHeaders: SKD_EMPIRE_HEADER },
  );
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ pageKey: string }> },
): Promise<NextResponse> {
  const { pageKey } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }

  const response = await proxyAuthenticatedRequest(
    'PATCH',
    `/api/admin/seo/pages/${encodeURIComponent(pageKey)}`,
    { body, extraHeaders: SKD_EMPIRE_HEADER },
  );

  if (response.ok) {
    const cloned = response.clone();
    const data = (await cloned.json().catch(() => ({}))) as { routePath?: string };
    revalidateTag('skd-empire-seo', 'max');
    if (data.routePath) {
      revalidatePath(data.routePath);
    }
    revalidatePath('/sitemap.xml');
  }

  return response;
}

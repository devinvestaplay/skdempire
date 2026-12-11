import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

const SKD_EMPIRE_HEADER = { 'X-Site-Key': 'skd-empire' };

export async function GET(
  _request: Request,
  context: { params: Promise<{ projectId: string }> },
): Promise<NextResponse> {
  const { projectId } = await context.params;
  return proxyAuthenticatedRequest(
    'GET',
    `/api/admin/seo/projects/${encodeURIComponent(projectId)}`,
    { extraHeaders: SKD_EMPIRE_HEADER },
  );
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ projectId: string }> },
): Promise<NextResponse> {
  const { projectId } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }

  const response = await proxyAuthenticatedRequest(
    'PATCH',
    `/api/admin/seo/projects/${encodeURIComponent(projectId)}`,
    { body, extraHeaders: SKD_EMPIRE_HEADER },
  );

  if (response.ok) {
    const cloned = response.clone();
    const data = (await cloned.json().catch(() => ({}))) as { slug?: string };
    revalidateTag('skd-empire-seo', 'max');
    if (data.slug) {
      revalidatePath(`/projects/${data.slug}`);
    }
    revalidatePath('/sitemap.xml');
  }

  return response;
}

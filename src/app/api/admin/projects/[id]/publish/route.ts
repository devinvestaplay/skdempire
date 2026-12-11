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
    `/api/admin/projects/${encodeURIComponent(id)}/publish`,
    { extraHeaders: { 'X-Site-Key': 'skd-empire' } },
  );

  if (response.ok) {
    const cloned = response.clone();
    const data = (await cloned.json().catch(() => ({}))) as { slug?: string };
    revalidateTag('skd-empire-projects', 'max');
    revalidateTag('skd-empire-seo', 'max');
    revalidatePath('/');
    revalidatePath('/upcoming-projects');
    revalidatePath('/projects/skd-dholera-smart-enclave');
    revalidatePath('/sitemap.xml');
    if (data.slug) {
      revalidatePath(`/projects/${data.slug}`);
    }
  }

  return response;
}

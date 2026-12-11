import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

const SKD_EMPIRE_HEADER = { 'X-Site-Key': 'skd-empire' };

export async function GET(): Promise<NextResponse> {
  return proxyAuthenticatedRequest('GET', '/api/admin/seo/global', {
    extraHeaders: SKD_EMPIRE_HEADER,
  });
}

export async function PATCH(request: Request): Promise<NextResponse> {
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: 'Invalid JSON payload' }, { status: 400 });
  }

  const response = await proxyAuthenticatedRequest('PATCH', '/api/admin/seo/global', {
    body,
    extraHeaders: SKD_EMPIRE_HEADER,
  });

  if (response.ok) {
    revalidateTag('skd-empire-seo', 'max');
    revalidatePath('/', 'layout');
    revalidatePath('/sitemap.xml');
    revalidatePath('/robots.txt');
  }

  return response;
}

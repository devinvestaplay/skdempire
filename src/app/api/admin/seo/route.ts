import type { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

const SKD_EMPIRE_HEADER = { 'X-Site-Key': 'skd-empire' };

export async function GET(): Promise<NextResponse> {
  return proxyAuthenticatedRequest('GET', '/api/admin/seo', {
    extraHeaders: SKD_EMPIRE_HEADER,
  });
}

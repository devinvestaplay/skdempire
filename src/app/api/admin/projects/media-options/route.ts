import type { NextResponse } from 'next/server';
import { proxyAuthenticatedRequest } from '@/lib/admin/bff';

export async function GET(): Promise<NextResponse> {
  return proxyAuthenticatedRequest('GET', '/api/admin/projects/media-options', {
    extraHeaders: { 'X-Site-Key': 'skd-empire' },
  });
}

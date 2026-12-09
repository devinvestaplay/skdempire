import type { NextResponse } from 'next/server';
import { proxyAuthenticatedGet } from '@/lib/admin/bff';

export async function GET(): Promise<NextResponse> {
  return proxyAuthenticatedGet('/api/admin/sites');
}

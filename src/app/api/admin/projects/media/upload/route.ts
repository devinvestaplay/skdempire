import { NextResponse } from 'next/server';
import { proxyAuthenticatedMultipart } from '@/lib/admin/bff';

export async function POST(request: Request): Promise<NextResponse> {
  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ message: 'Invalid multipart payload' }, { status: 400 });
  }
  return proxyAuthenticatedMultipart('/api/admin/projects/media/upload', formData, {
    'X-Site-Key': 'skd-empire',
  });
}

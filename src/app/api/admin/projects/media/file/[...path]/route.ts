import { NextResponse } from 'next/server';
import { getCmsBackendUrl, getServerAdminSession } from '@/lib/admin/bff';

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
  }

  const { path } = await context.params;
  const safePath = path.map((seg) => encodeURIComponent(seg)).join('/');
  const upstream = await fetch(`${getCmsBackendUrl()}/uploads/${safePath}`, {
    cache: 'no-store',
  });

  if (!upstream.ok) {
    return NextResponse.json({ message: 'File not found' }, { status: upstream.status });
  }

  const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
  const buffer = await upstream.arrayBuffer();
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'private, max-age=300',
    },
  });
}

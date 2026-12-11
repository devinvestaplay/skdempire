import { NextResponse } from 'next/server';

const SAFE_SEGMENT_REGEX = /^[a-zA-Z0-9._-]+$/;
const ALLOWED_ROOT_PREFIXES = new Set(['skd-empire']);

function getCmsBackendUrl(): string {
  return (process.env.CMS_BACKEND_URL || 'http://127.0.0.1:4000').replace(/\/+$/, '');
}

export function validateMediaPathSegments(segments: string[]): string | null {
  if (!Array.isArray(segments) || segments.length < 2 || segments.length > 5) {
    return null;
  }

  if (!ALLOWED_ROOT_PREFIXES.has(segments[0])) {
    return null;
  }

  for (const segment of segments) {
    if (
      !segment ||
      segment === '.' ||
      segment === '..' ||
      segment.includes('..') ||
      segment.includes('\\') ||
      segment.includes('\0') ||
      !SAFE_SEGMENT_REGEX.test(segment)
    ) {
      return null;
    }
  }

  return segments.map((s) => encodeURIComponent(s)).join('/');
}

export async function GET(
  request: Request,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  const { path } = await context.params;
  const safeRelativePath = validateMediaPathSegments(path);

  if (!safeRelativePath) {
    return NextResponse.json({ message: 'Invalid media path' }, { status: 400 });
  }

  const upstreamHeaders: Record<string, string> = {};
  const rangeHeader = request.headers.get('range');
  if (rangeHeader) {
    upstreamHeaders['Range'] = rangeHeader;
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${getCmsBackendUrl()}/uploads/${safeRelativePath}`, {
      method: 'GET',
      headers: upstreamHeaders,
      cache: 'no-store',
    });
  } catch {
    return NextResponse.json({ message: 'Media upstream unavailable' }, { status: 502 });
  }

  if (!upstream.ok && upstream.status !== 206) {
    return NextResponse.json(
      { message: 'Media asset not found' },
      { status: upstream.status },
    );
  }

  const headers = new Headers();
  const passthroughHeaders = [
    'content-type',
    'content-length',
    'content-range',
    'accept-ranges',
    'etag',
    'last-modified',
  ];

  for (const name of passthroughHeaders) {
    const val = upstream.headers.get(name);
    if (val) {
      headers.set(name, val);
    }
  }

  if (!headers.has('content-type')) {
    headers.set('content-type', 'application/octet-stream');
  }
  headers.set('cache-control', 'public, max-age=300, stale-while-revalidate=60');
  headers.set('x-content-type-options', 'nosniff');
  if (headers.get('content-type')?.toLowerCase().includes('image/svg')) {
    headers.set('content-disposition', 'attachment');
    headers.set(
      'content-security-policy',
      "default-src 'none'; script-src 'none'; sandbox;",
    );
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers,
  });
}

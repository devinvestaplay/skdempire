import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET, validateMediaPathSegments } from '@/app/api/cms-media/[...path]/route';

describe('/api/cms-media/[...path]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects path traversal and unauthorized prefixes', async () => {
    expect(validateMediaPathSegments(['..', 'etc', 'passwd'])).toBeNull();
    expect(validateMediaPathSegments(['skd-empire', '..', 'secret.txt'])).toBeNull();
    expect(validateMediaPathSegments(['skd-india', 'file.png'])).toBeNull();
    expect(validateMediaPathSegments(['skd-empire'])).toBeNull();
    expect(validateMediaPathSegments(['skd-empire', 'bad\\path.png'])).toBeNull();

    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const res = await GET(new Request('http://localhost:3001/api/cms-media/skd-india/test.png'), {
      params: Promise.resolve({ path: ['skd-india', 'test.png'] }),
    });
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('proxies valid skd-empire media with Content-Type, Range, and Cache-Control', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(new Uint8Array([1, 2, 3]), {
        status: 206,
        headers: {
          'content-type': 'video/mp4',
          'content-range': 'bytes 0-2/100',
          'accept-ranges': 'bytes',
        },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const res = await GET(
      new Request('http://localhost:3001/api/cms-media/skd-empire/clip.mp4', {
        headers: { range: 'bytes=0-2' },
      }),
      { params: Promise.resolve({ path: ['skd-empire', 'clip.mp4'] }) },
    );

    expect(res.status).toBe(206);
    expect(res.headers.get('content-type')).toBe('video/mp4');
    expect(res.headers.get('content-range')).toBe('bytes 0-2/100');
    expect(res.headers.get('cache-control')).toContain('public');
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/uploads\/skd-empire\/clip\.mp4$/),
      expect.objectContaining({
        headers: { Range: 'bytes=0-2' },
      }),
    );
  });
});

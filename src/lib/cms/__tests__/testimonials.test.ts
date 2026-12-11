import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));

import { TESTIMONIALS } from '@/data/testimonials';
import { getMergedTestimonials } from '@/lib/cms/testimonials';

describe('Public Testimonials CMS Adapter', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('falls back to hardcoded testimonials when backend is unavailable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Backend down')),
    );
    const result = await getMergedTestimonials();
    expect(result).toEqual(TESTIMONIALS);
  });

  it('falls back to hardcoded testimonials when CMS has zero testimonial records', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ totalCount: 0, testimonials: [] }),
      }),
    );
    const result = await getMergedTestimonials();
    expect(result).toEqual(TESTIMONIALS);
  });

  it('returns empty array when CMS testimonials exist but all are unpublished or archived', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ totalCount: 2, testimonials: [] }),
      }),
    );
    const result = await getMergedTestimonials();
    expect(result).toEqual([]);
  });

  it('maps published CMS testimonials with fallback photo when none is attached', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          totalCount: 1,
          testimonials: [
            {
              id: 'cms-t1',
              customerName: 'R. Kapoor',
              designation: 'Homeowner',
              customerLocation: 'Greater Noida',
              projectName: 'YEIDA Sector 18',
              projectSlug: 'yeida-sector-18',
              quote: 'Excellent planning.',
              testimonialType: 'TEXT',
              photoUrl: null,
              youtubeVideoId: null,
              embedUrl: null,
              thumbnailUrl: null,
              isFeatured: true,
              sortOrder: 0,
              publishedAt: '2026-12-10T08:00:00.000Z',
            },
          ],
        }),
      }),
    );

    const result = await getMergedTestimonials();
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      id: 'cms-t1',
      customerName: 'R. Kapoor',
      designation: 'Homeowner · Greater Noida',
      projectName: 'YEIDA Sector 18',
      customerPhoto: '/images/testimonials/client-1.svg',
      testimonial: 'Excellent planning.',
    });
  });
});

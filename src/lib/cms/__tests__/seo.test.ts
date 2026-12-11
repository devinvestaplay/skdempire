import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));

import {
  buildPageMetadata,
  buildProjectMetadata,
  resolveProductionBaseUrl,
} from '@/lib/cms/seo';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';

describe('SEO Metadata, Sitemap & Robots Helpers', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input.toString();
        if (url.endsWith('/api/public/sites/skd-empire/seo')) {
          return {
            ok: true,
            json: async () => ({
              global: {
                siteName: 'SKD Empire',
                title: 'SKD Empire Default',
                description: 'Default description',
                canonicalUrl: 'https://skdempire.com',
                ogImageUrl: '/images/hero-landmark.jpg',
                noIndex: false,
                noFollow: false,
                twitterCard: 'summary_large_image',
                keywords: ['SKD Empire'],
              },
              pages: {
                'upcoming-projects': {
                  title: 'Custom Upcoming Title',
                  description: 'Custom Upcoming Desc',
                  canonicalUrl: null,
                  ogTitle: null,
                  ogDescription: null,
                  ogImageUrl: null,
                  twitterTitle: null,
                  twitterDescription: null,
                  twitterCard: 'summary_large_image',
                  noIndex: false,
                  noFollow: false,
                  keywords: [],
                  updatedAt: '2026-12-10T08:00:00.000Z',
                },
                terms: {
                  title: 'Terms',
                  description: 'Terms',
                  noIndex: true,
                  noFollow: false,
                  updatedAt: '2026-12-10T08:00:00.000Z',
                },
              },
              projects: {
                'yeida-sector-18-residential-plots': {
                  slug: 'yeida-sector-18-residential-plots',
                  updatedAt: '2026-12-10T08:00:00.000Z',
                  seo: {
                    title: 'YEIDA 18 Override',
                    description: 'Override desc',
                    noIndex: false,
                    noFollow: false,
                  },
                },
              },
            }),
          } as Response;
        }
        if (url.endsWith('/api/public/sites/skd-empire/projects')) {
          return {
            ok: true,
            json: async () => ({
              projects: [
                {
                  slug: 'published-cms-tower',
                  name: 'Published CMS Tower',
                  publishedAt: '2026-12-10T08:00:00.000Z',
                },
              ],
            }),
          } as Response;
        }
        return { ok: false } as Response;
      }),
    );
  });

  it('never emits localhost in production canonical URLs', () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect(resolveProductionBaseUrl('http://localhost:3001')).toBe(
      'https://skdempire.com',
    );
    expect(resolveProductionBaseUrl('https://www.skdempire.com/')).toBe(
      'https://www.skdempire.com',
    );
    vi.unstubAllEnvs();
  });

  it('applies metadata priority: page override > hardcoded fallback', async () => {
    const overridden = await buildPageMetadata('upcoming-projects', {
      routePath: '/upcoming-projects',
      title: 'Hardcoded Upcoming',
      description: 'Hardcoded desc',
    });
    expect(overridden.title).toBe('Custom Upcoming Title');
    expect(overridden.description).toBe('Custom Upcoming Desc');

    const fallback = await buildPageMetadata('privacy-policy', {
      routePath: '/privacy-policy',
      title: 'Privacy Policy',
      description: 'Hardcoded privacy desc',
    });
    expect(fallback.title).toBe('Privacy Policy');
    expect(fallback.description).toBe('Hardcoded privacy desc');
  });

  it('derives project metadata from project fields and applies overrides', async () => {
    const overridden = await buildProjectMetadata(
      'yeida-sector-18-residential-plots',
      {
        name: 'YEIDA Sector 18',
        description: 'Base desc',
        location: 'YEIDA',
        coverImage: '/images/p1.jpg',
      },
    );
    expect(overridden.title).toBe('YEIDA 18 Override');

    const derived = await buildProjectMetadata('new-cms-project', {
      name: 'New CMS Project',
      description: 'Project summary',
      location: 'Greater Noida',
      coverImage: '/api/cms-media/skd-empire/cover.jpg',
    });
    expect(derived.title).toBe('New CMS Project — Greater Noida');
    expect(derived.openGraph?.images).toEqual([
      { url: 'https://skdempire.com/api/cms-media/skd-empire/cover.jpg' },
    ]);
  });

  it('generates sitemap excluding noindex routes and including published CMS projects', async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toContain('https://skdempire.com');
    expect(urls).toContain('https://skdempire.com/upcoming-projects');
    expect(urls).toContain('https://skdempire.com/projects/published-cms-tower');
    expect(urls).not.toContain('https://skdempire.com/terms');
    expect(urls.some((u) => u.includes('/admin'))).toBe(false);
  });

  it('configures robots.txt disallowing admin routes and pointing to sitemap', async () => {
    const res = await robots();
    expect(res.sitemap).toBe('https://skdempire.com/sitemap.xml');
    expect(res.rules).toEqual({
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/admin/', '/api/enquiries/'],
    });
  });
});

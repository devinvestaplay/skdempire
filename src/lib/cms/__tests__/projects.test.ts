import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DELIVERED_PORTFOLIO_PROJECTS, FLAGSHIP_RESIDENCES } from '@/data/projects';
import {
  getMergedDeliveredPortfolioProjects,
  getMergedFlagshipResidences,
  getMergedProjectBySlug,
  getMergedRelatedProjects,
} from '@/lib/cms/projects';

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));

describe('Design-Locked CMS Project Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('falls back safely to existing hardcoded projects when backend is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));

    const flagship = await getMergedFlagshipResidences();
    const delivered = await getMergedDeliveredPortfolioProjects();

    expect(flagship).toHaveLength(FLAGSHIP_RESIDENCES.length);
    expect(delivered).toHaveLength(DELIVERED_PORTFOLIO_PROJECTS.length);
  });

  it('overlays published CMS content without duplicating slugs and adds new published projects', async () => {
    const existingSlug = DELIVERED_PORTFOLIO_PROJECTS[0].slug;

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          site: 'skd-empire',
          archivedSlugs: [],
          projects: [
            {
              slug: existingSlug,
              name: 'Updated Existing Project Name',
              location: 'YEIDA Sector 18',
              category: 'PLOTTED_DEVELOPMENT',
              lifecycleStatus: 'DELIVERED',
              statusLabel: 'Delivered',
              shortSummary: null,
              description: 'CMS updated description',
              overview: 'CMS updated overview',
              completionYear: null,
              isFeatured: false,
              isFlagship: false,
              sortOrder: 1,
              publishedAt: '2026-12-09T10:00:00.000Z',
              coverImage: null,
              coverImageAlt: null,
              gallery: [],
              highlights: [],
              sectorDetails: null,
              videos: [],
              documents: [],
            },
            {
              slug: 'new-cms-featured-enclave',
              name: 'New CMS Featured Enclave',
              location: 'Dholera SIR',
              category: 'TOWNSHIP',
              lifecycleStatus: 'LAUNCHED',
              statusLabel: null,
              shortSummary: null,
              description: 'New project description',
              overview: 'New project overview',
              completionYear: null,
              isFeatured: true,
              isFlagship: true,
              sortOrder: 2,
              publishedAt: '2026-12-09T10:00:00.000Z',
              coverImage: '/images/projects/flagship-aurelia.svg',
              coverImageAlt: 'New Enclave',
              gallery: [],
              highlights: ['Highlight 1'],
              sectorDetails: null,
              videos: [],
              documents: [],
            },
          ],
        }),
      }),
    );

    const delivered = await getMergedDeliveredPortfolioProjects();
    const updatedMatches = delivered.filter((p) => p.slug === existingSlug);
    expect(updatedMatches).toHaveLength(1);
    expect(updatedMatches[0].name).toBe('Updated Existing Project Name');

    const flagship = await getMergedFlagshipResidences();
    expect(flagship.some((p) => p.slug === 'new-cms-featured-enclave')).toBe(true);
  });

  it('excludes archived projects and does not fall back to stale hardcoded data', async () => {
    const archivedSlug = DELIVERED_PORTFOLIO_PROJECTS[0].slug;

    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input.toString();
        if (url.endsWith(`/projects/${archivedSlug}`)) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              site: 'skd-empire',
              status: 'ARCHIVED',
              project: null,
            }),
          });
        }
        return Promise.resolve({
          ok: true,
          json: async () => ({
            site: 'skd-empire',
            archivedSlugs: [archivedSlug],
            projects: [],
          }),
        });
      }),
    );

    const delivered = await getMergedDeliveredPortfolioProjects();
    expect(delivered.some((p) => p.slug === archivedSlug)).toBe(false);

    const detail = await getMergedProjectBySlug(archivedSlug);
    expect(detail.project).toBeNull();
  });

  it('includes published LAUNCHED projects in Flagship section even without isFeatured and resolves uploaded brochure URLs', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input.toString();
        if (url.endsWith('/projects/launched-cms-enclave')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              site: 'skd-empire',
              status: 'PUBLISHED',
              project: {
                slug: 'launched-cms-enclave',
                name: 'Launched CMS Enclave',
                location: 'YEIDA Sector 17',
                category: 'PLOTTED_DEVELOPMENT',
                lifecycleStatus: 'LAUNCHED',
                statusLabel: null,
                shortSummary: null,
                description: 'Launched description',
                overview: 'Launched overview',
                completionYear: null,
                isFeatured: false,
                isFlagship: false,
                sortOrder: 3,
                publishedAt: '2026-12-09T10:00:00.000Z',
                coverImage: null,
                coverImageAlt: null,
                gallery: [],
                highlights: [],
                sectorDetails: null,
                videos: [],
                documents: [
                  {
                    title: 'Official Brochure',
                    downloadLabel: 'Download PDF',
                    documentUrl: '/uploads/skd-empire/brochure.pdf',
                  },
                ],
              },
            }),
          });
        }
        return Promise.resolve({
          ok: true,
          json: async () => ({
            site: 'skd-empire',
            archivedSlugs: [],
            projects: [
              {
                slug: 'launched-cms-enclave',
                name: 'Launched CMS Enclave',
                location: 'YEIDA Sector 17',
                category: 'PLOTTED_DEVELOPMENT',
                lifecycleStatus: 'LAUNCHED',
                statusLabel: null,
                shortSummary: null,
                description: 'Launched description',
                overview: 'Launched overview',
                completionYear: null,
                isFeatured: false,
                isFlagship: false,
                sortOrder: 3,
                publishedAt: '2026-12-09T10:00:00.000Z',
                coverImage: null,
                coverImageAlt: null,
                gallery: [],
                highlights: [],
                sectorDetails: null,
                videos: [],
                documents: [],
              },
            ],
          }),
        });
      }),
    );

    const flagship = await getMergedFlagshipResidences();
    expect(flagship.some((p) => p.slug === 'launched-cms-enclave')).toBe(true);

    const detail = await getMergedProjectBySlug('launched-cms-enclave');
    expect(detail.cmsDocuments).toHaveLength(1);
    expect(detail.cmsDocuments[0].documentUrl).toBe(
      '/api/cms-media/skd-empire/brochure.pdf',
    );
  });

  it('excludes dummy projects from Related Developments and prioritizes Anandvan and upcoming CMS projects', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          site: 'skd-empire',
          archivedSlugs: [],
          projects: [
            {
              slug: 'anandvan',
              name: 'Anandvan',
              location: 'Anandpur, Dholera, Gujarat',
              category: 'PLOTTED_DEVELOPMENT',
              lifecycleStatus: 'LAUNCHED',
              statusLabel: 'Open for Enquiry',
              shortSummary: null,
              description: 'Anandvan township',
              overview: 'Anandvan overview',
              completionYear: '21.16 acres',
              isFeatured: true,
              isFlagship: true,
              sortOrder: 1,
              publishedAt: '2026-12-10T10:00:00.000Z',
              coverImage: null,
              coverImageAlt: null,
              gallery: [],
              highlights: [],
              sectorDetails: null,
              videos: [],
              documents: [],
            },
            {
              slug: 'upcoming-yeida-phase-2',
              name: 'Upcoming YEIDA Phase 2',
              location: 'Yamuna Expressway',
              category: 'PLOTTED_DEVELOPMENT',
              lifecycleStatus: 'UPCOMING',
              statusLabel: 'Upcoming Project',
              shortSummary: null,
              description: 'Upcoming phase 2',
              overview: 'Upcoming overview',
              completionYear: null,
              isFeatured: true,
              isFlagship: false,
              sortOrder: 2,
              publishedAt: '2026-12-10T10:00:00.000Z',
              coverImage: null,
              coverImageAlt: null,
              gallery: [],
              highlights: [],
              sectorDetails: null,
              videos: [],
              documents: [],
            },
          ],
        }),
      }),
    );

    const dholeraRelated = await getMergedRelatedProjects('skd-dholera-smart-enclave', 2);
    expect(dholeraRelated.map((p) => p.slug)).toEqual([
      'anandvan',
      'upcoming-yeida-phase-2',
    ]);
    expect(
      dholeraRelated.some(
        (p) =>
          p.slug === 'the-aurelia-residences' ||
          p.slug === 'skd-veranda-heights',
      ),
    ).toBe(false);

    const anandvanRelated = await getMergedRelatedProjects('anandvan', 2);
    expect(anandvanRelated.some((p) => p.slug === 'anandvan')).toBe(false);
    expect(anandvanRelated.map((p) => p.slug)).toEqual([
      'skd-dholera-smart-enclave',
      'upcoming-yeida-phase-2',
    ]);
  });
});

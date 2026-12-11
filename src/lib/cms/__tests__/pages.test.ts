import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));

import {
  DEFAULT_HERO_INTRO,
  getHomePageContent,
  getLegalPageContent,
} from '@/lib/cms/pages';

describe('Public Pages CMS Adapter', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('preserves exact default homepage copy when backend is unavailable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Backend unreachable')),
    );
    const home = await getHomePageContent();
    expect(home.heroIntro).toEqual(DEFAULT_HERO_INTRO);
  });

  it('applies published CMS section overrides when available', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          pageKey: 'home',
          routePath: '/',
          title: 'Homepage',
          sections: {
            hero_intro: {
              sectionKey: 'hero_intro',
              sectionType: 'HERO',
              title: 'Published Line 1',
              subtitle: 'CUSTOM EYEBROW',
              body: 'Published description.',
              ctaLabel: 'VIEW PROJECTS',
              ctaHref: '#projects',
              mediaId: null,
              mediaUrl: null,
              content: { headlineLine2: 'Published Line 2' },
              sortOrder: 0,
              isVisible: true,
            },
          },
        }),
      }),
    );

    const home = await getHomePageContent();
    expect(home.heroIntro.headlineLine1).toBe('Published Line 1');
    expect(home.heroIntro.headlineLine2).toBe('Published Line 2');
    expect(home.heroIntro.eyebrowText).toBe('CUSTOM EYEBROW');
  });

  it('maps legal page blocks safely', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          pageKey: 'privacy-policy',
          routePath: '/privacy-policy',
          title: 'Privacy Policy',
          sections: {
            legal_content: {
              sectionKey: 'legal_content',
              sectionType: 'LEGAL_DOCUMENT',
              title: 'Updated Privacy Policy',
              subtitle: 'Legal',
              body: 'Updated intro.',
              content: {
                blocks: [{ heading: 'Clause 1', body: 'Clause body.' }],
              },
            },
          },
        }),
      }),
    );

    const legal = await getLegalPageContent('privacy-policy', {
      eyebrowText: 'Legal',
      heading: 'Privacy Policy',
      introParagraph: 'Default intro',
      blocks: [],
    });
    expect(legal.heading).toBe('Updated Privacy Policy');
    expect(legal.blocks).toEqual([{ heading: 'Clause 1', body: 'Clause body.' }]);
  });
});

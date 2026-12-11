import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminProvider } from '@/components/admin/AdminContext';
import { SeoManager } from '@/components/admin/SeoManager';
import type { AdminUserProfile, SeoOverviewResponse } from '@/lib/admin/types';

const adminUser: AdminUserProfile = {
  id: 'admin-1',
  email: 'admin@skdgroup.in',
  fullName: 'SKD Admin',
  role: 'SUPER_ADMIN',
  isActive: true,
  lastLoginAt: null,
  sites: [{ siteId: 'site-1', key: 'skd-empire', name: 'SKD Empire', role: 'ADMIN' }],
};

const sampleOverview: SeoOverviewResponse = {
  global: {
    id: 'seo-global-1',
    siteName: 'SKD Empire',
    title: 'SKD Empire | Luxury Real Estate',
    description: 'Landmark developments across India.',
    keywords: ['SKD Empire'],
    ogTitle: 'SKD Empire',
    ogDescription: 'Landmark developments across India.',
    ogImageMediaId: null,
    ogImageUrl: '/images/hero-landmark.jpg',
    ogImageExternalUrl: '/images/hero-landmark.jpg',
    twitterTitle: null,
    twitterDescription: null,
    twitterCard: 'summary_large_image',
    canonicalUrl: 'https://skdempire.com',
    noIndex: false,
    noFollow: false,
    updatedAt: '2026-12-10T08:00:00.000Z',
  },
  pages: [
    {
      pageKey: 'home',
      pageName: 'Homepage',
      routePath: '/',
      defaultTitle: 'SKD Empire | Luxury Real Estate',
      defaultDescription: 'Landmark developments across India.',
      seo: null,
    },
    {
      pageKey: 'upcoming-projects',
      pageName: 'Upcoming Projects',
      routePath: '/upcoming-projects',
      defaultTitle: 'Upcoming Projects',
      defaultDescription: 'Explore upcoming SKD Empire projects.',
      seo: null,
    },
  ],
  projects: [
    {
      projectId: 'proj-1',
      slug: 'yeida-sector-18',
      name: 'YEIDA Sector 18',
      location: 'YEIDA',
      publishStatus: 'PUBLISHED',
      lifecycleStatus: 'LAUNCHED',
      isIndexEligible: true,
      defaultTitle: 'YEIDA Sector 18',
      defaultDescription: 'Residential plotted development.',
      defaultOgImageUrl: '/images/yeida-18.jpg',
      updatedAt: '2026-12-10T08:00:00.000Z',
      seo: null,
    },
  ],
  mediaOptions: [
    {
      id: 'media-1',
      fileName: 'og-cover.jpg',
      url: '/api/cms-media/skd-empire/og-cover.jpg',
      altText: 'Cover',
    },
  ],
  warnings: [
    {
      targetType: 'PAGE',
      targetKey: 'upcoming-projects',
      targetLabel: 'Upcoming Projects',
      severity: 'info',
      code: 'MISSING_OG_IMAGE',
      message: 'No Open Graph image configured for Upcoming Projects.',
    },
  ],
};

describe('SeoManager UI', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('loads SEO overview, updates live Google Search Preview, and saves global & page SEO', async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url === '/api/admin/seo' && !init?.method) {
        return Promise.resolve({
          ok: true,
          json: async () => sampleOverview,
        });
      }
      if (url === '/api/admin/seo/global' && init?.method === 'PATCH') {
        return Promise.resolve({
          ok: true,
          json: async () => sampleOverview.global,
        });
      }
      if (url === '/api/admin/seo/pages/upcoming-projects' && init?.method === 'PATCH') {
        return Promise.resolve({
          ok: true,
          json: async () => sampleOverview.pages[1],
        });
      }
      return Promise.resolve({ ok: false, json: async () => ({}) });
    });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <AdminProvider initialAdmin={adminUser}>
        <SeoManager />
      </AdminProvider>,
    );

    expect(await screen.findByText('SEO Management')).toBeInTheDocument();
    expect(screen.getByText(/SEO Validation Checks/i)).toBeInTheDocument();

    const titleInput = screen.getByLabelText(/Default SEO Title/i);
    fireEvent.change(titleInput, {
      target: { value: 'SKD Empire Updated Title For Preview' },
    });
    expect(
      screen.getAllByText('SKD Empire Updated Title For Preview').length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/Google may rewrite titles and descriptions/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Save SEO Changes/i }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/admin/seo/global',
        expect.objectContaining({ method: 'PATCH' }),
      );
    });

    // Switch to Page SEO tab and edit Upcoming Projects
    fireEvent.click(screen.getByRole('button', { name: /Page SEO/i }));
    expect(await screen.findByText('/upcoming-projects')).toBeInTheDocument();

    const editButtons = screen.getAllByRole('button', { name: /^Edit$/i });
    fireEvent.click(editButtons[1]);
    expect(
      await screen.findByText('Edit Page SEO: Upcoming Projects'),
    ).toBeInTheDocument();
  });
});

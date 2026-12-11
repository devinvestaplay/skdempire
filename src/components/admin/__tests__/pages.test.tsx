import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminProvider } from '@/components/admin/AdminContext';
import { PagesManager } from '@/components/admin/PagesManager';
import type { AdminPageDetail, AdminPageSummary, AdminUserProfile } from '@/lib/admin/types';

const adminUser: AdminUserProfile = {
  id: 'admin-1',
  email: 'admin@skdgroup.in',
  fullName: 'SKD Admin',
  role: 'SUPER_ADMIN',
  isActive: true,
  lastLoginAt: null,
  sites: [{ siteId: 'site-1', key: 'skd-empire', name: 'SKD Empire', role: 'ADMIN' }],
};

const sampleList: AdminPageSummary[] = [
  {
    id: 'page-1',
    pageKey: 'upcoming-projects',
    routePath: '/upcoming-projects',
    title: 'Upcoming Projects',
    pageType: 'UPCOMING_PROJECTS',
    publishStatus: 'PUBLISHED',
    hasDraftChanges: false,
    sectionCount: 1,
    publishedAt: '2026-12-10T08:00:00.000Z',
    updatedAt: '2026-12-10T08:00:00.000Z',
  },
];

const sampleDetail: AdminPageDetail = {
  id: 'page-1',
  pageKey: 'upcoming-projects',
  routePath: '/upcoming-projects',
  title: 'Upcoming Projects',
  pageType: 'UPCOMING_PROJECTS',
  publishStatus: 'PUBLISHED',
  hasDraftChanges: false,
  publishedAt: '2026-12-10T08:00:00.000Z',
  updatedAt: '2026-12-10T08:00:00.000Z',
  sections: [
    {
      sectionKey: 'header',
      label: 'Page Header',
      sectionType: 'CTA_BANNER',
      editableFields: ['subtitle', 'title', 'body'],
      lockedNotes: ['Upcoming & flagship project cards are managed by Projects module.'],
      data: {
        sectionKey: 'header',
        sectionType: 'CTA_BANNER',
        title: 'Upcoming Projects',
        subtitle: 'Featured Projects & Developments',
        body: 'Discover our featured developments.',
        ctaLabel: null,
        ctaHref: null,
        mediaId: null,
        mediaUrl: null,
        content: null,
        sortOrder: 0,
        isVisible: true,
      },
    },
  ],
};

describe('PagesManager UI', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('lists controlled pages, opens editor, saves draft, and publishes', async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url === '/api/admin/pages' && !init?.method) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ items: sampleList }),
        });
      }
      if (url === '/api/admin/pages/upcoming-projects' && !init?.method) {
        return Promise.resolve({
          ok: true,
          json: async () => sampleDetail,
        });
      }
      if (url === '/api/admin/pages/upcoming-projects/revisions') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ revisions: [] }),
        });
      }
      if (
        url === '/api/admin/pages/upcoming-projects/sections/header' &&
        init?.method === 'PATCH'
      ) {
        return Promise.resolve({
          ok: true,
          json: async () => sampleDetail.sections[0].data,
        });
      }
      if (
        url === '/api/admin/pages/upcoming-projects/publish' &&
        init?.method === 'POST'
      ) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ pageKey: 'upcoming-projects', version: 2 }),
        });
      }
      return Promise.resolve({ ok: false, json: async () => ({}) });
    });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <AdminProvider initialAdmin={adminUser}>
        <PagesManager />
      </AdminProvider>,
    );

    expect(await screen.findByText('/upcoming-projects')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Edit Page/i }));
    expect(await screen.findByText('Page Header')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Save Section Draft/i }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/admin/pages/upcoming-projects/sections/header',
        expect.objectContaining({ method: 'PATCH' }),
      );
    });

    fireEvent.click(screen.getByRole('button', { name: /Publish Page Changes/i }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/admin/pages/upcoming-projects/publish',
        expect.objectContaining({ method: 'POST' }),
      );
    });
  });
});

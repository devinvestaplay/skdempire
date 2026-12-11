import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminProvider } from '@/components/admin/AdminContext';
import { MediaLibraryManager } from '@/components/admin/MediaLibraryManager';
import type { AdminUserProfile, MediaListResponse } from '@/lib/admin/types';

const adminUser: AdminUserProfile = {
  id: 'admin-1',
  email: 'admin@skdgroup.in',
  fullName: 'SKD Admin',
  role: 'SUPER_ADMIN',
  isActive: true,
  lastLoginAt: null,
  sites: [{ siteId: 'site-1', key: 'skd-empire', name: 'SKD Empire', role: 'ADMIN' }],
};

const sampleMedia: MediaListResponse = {
  summary: { total: 2, images: 2, videos: 0, documents: 0, inUse: 1 },
  items: [
    {
      id: 'm-used',
      fileName: 'hero-cover.jpg',
      mimeType: 'image/jpeg',
      mediaType: 'IMAGE',
      sizeBytes: 204800,
      storageKey: 'skd-empire/hero-cover.jpg',
      publicUrl: '/uploads/skd-empire/hero-cover.jpg',
      previewUrl: '/api/cms-media/skd-empire/hero-cover.jpg',
      altText: 'Hero Cover',
      isShared: false,
      createdAt: '2026-12-10T08:00:00.000Z',
      usageCount: 2,
      references: [
        { type: 'PROJECT_COVER', id: 'p-1', label: 'Project Cover: Project A' },
        { type: 'SEO_OG_IMAGE', id: 's-1', label: 'SEO OG (home): SKD Empire' },
      ],
      canDelete: false,
    },
    {
      id: 'm-unused',
      fileName: 'unused-photo.png',
      mimeType: 'image/png',
      mediaType: 'IMAGE',
      sizeBytes: 102400,
      storageKey: 'skd-empire/unused-photo.png',
      publicUrl: '/uploads/skd-empire/unused-photo.png',
      previewUrl: '/api/cms-media/skd-empire/unused-photo.png',
      altText: null,
      isShared: false,
      createdAt: '2026-12-10T08:00:00.000Z',
      usageCount: 0,
      references: [],
      canDelete: true,
    },
  ],
  pagination: { total: 2, page: 1, pageSize: 24, totalPages: 1 },
};

describe('MediaLibraryManager UI', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('displays usage references, locks in-use assets, and deletes unused assets', async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.startsWith('/api/admin/media?') && !init?.method) {
        return Promise.resolve({
          ok: true,
          json: async () => sampleMedia,
        });
      }
      if (url === '/api/admin/media/m-unused' && init?.method === 'DELETE') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ deleted: true, id: 'm-unused' }),
        });
      }
      return Promise.resolve({ ok: false, json: async () => ({}) });
    });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <AdminProvider initialAdmin={adminUser}>
        <MediaLibraryManager />
      </AdminProvider>,
    );

    expect(await screen.findByText('hero-cover.jpg')).toBeInTheDocument();
    expect(screen.getByText('Referenced by 2 CMS record(s)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /In Use \(Locked\)/i })).toBeDisabled();

    const deleteBtn = screen.getByRole('button', { name: /^Delete$/i });
    expect(deleteBtn).toBeEnabled();
    fireEvent.click(deleteBtn);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/admin/media/m-unused',
        expect.objectContaining({ method: 'DELETE' }),
      );
    });
  });
});

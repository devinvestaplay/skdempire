import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminProvider } from '@/components/admin/AdminContext';
import { TestimonialsManager } from '@/components/admin/TestimonialsManager';
import type { AdminUserProfile, TestimonialsListResponse } from '@/lib/admin/types';

const adminUser: AdminUserProfile = {
  id: 'admin-1',
  email: 'admin@skdgroup.in',
  fullName: 'SKD Admin',
  role: 'SUPER_ADMIN',
  isActive: true,
  lastLoginAt: null,
  sites: [{ siteId: 'site-1', key: 'skd-empire', name: 'SKD Empire', role: 'ADMIN' }],
};

const sampleResponse: TestimonialsListResponse = {
  summary: { total: 1, published: 0, draft: 1, video: 0 },
  items: [
    {
      id: 't-1',
      customerName: 'Meera Nair',
      designation: 'Homeowner',
      customerLocation: 'Noida',
      projectId: 'proj-1',
      projectName: 'YEIDA Sector 18',
      project: {
        id: 'proj-1',
        name: 'YEIDA Sector 18',
        slug: 'yeida-sector-18',
        publishStatus: 'PUBLISHED',
      },
      quote: 'Seamless registration and clear communication.',
      testimonialType: 'TEXT',
      photoMediaId: null,
      photoUrl: null,
      videoSourceType: null,
      videoUrl: null,
      youtubeVideoId: null,
      embedUrl: null,
      videoThumbnailMediaId: null,
      videoThumbnailUrl: null,
      isFeatured: false,
      consentGiven: true,
      consentSource: 'Signed release',
      publishStatus: 'DRAFT',
      sortOrder: 0,
      publishedAt: null,
      createdAt: '2026-12-10T08:00:00.000Z',
      updatedAt: '2026-12-10T08:00:00.000Z',
    },
  ],
  pagination: { total: 1, page: 1, pageSize: 20, totalPages: 1 },
  projects: [
    {
      id: 'proj-1',
      name: 'YEIDA Sector 18',
      slug: 'yeida-sector-18',
      publishStatus: 'PUBLISHED',
    },
  ],
  mediaOptions: [],
};

describe('TestimonialsManager UI', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('lists testimonials, validates YouTube video preview, and creates a draft testimonial', async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.startsWith('/api/admin/testimonials?') && !init?.method) {
        return Promise.resolve({
          ok: true,
          json: async () => sampleResponse,
        });
      }
      if (url === '/api/admin/testimonials' && init?.method === 'POST') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ ...sampleResponse.items[0], id: 't-new' }),
        });
      }
      return Promise.resolve({ ok: false, json: async () => ({}) });
    });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <AdminProvider initialAdmin={adminUser}>
        <TestimonialsManager />
      </AdminProvider>,
    );

    expect(await screen.findByText('Meera Nair')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add Testimonial/i }));
    fireEvent.change(screen.getByLabelText(/Customer Name/i), {
      target: { value: 'Vikram Singh' },
    });
    fireEvent.change(screen.getByLabelText(/Testimonial Quote/i), {
      target: { value: 'Very smooth handover and transparent process.' },
    });
    fireEvent.change(screen.getByLabelText(/Testimonial Type/i), {
      target: { value: 'VIDEO' },
    });
    fireEvent.change(screen.getByLabelText(/YouTube URL/i), {
      target: { value: 'https://youtu.be/dQw4w9WgXcQ' },
    });

    expect(
      await screen.findByText(/Validated YouTube ID: dQw4w9WgXcQ/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Save Draft/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/admin/testimonials',
        expect.objectContaining({ method: 'POST' }),
      );
    });
  });
});

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminProvider } from '@/components/admin/AdminContext';
import { ProjectEditor } from '@/components/admin/ProjectEditor';
import type { AdminUserProfile } from '@/lib/admin/types';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => '/admin/projects/proj-1',
}));

const empireAdmin: AdminUserProfile = {
  id: 'admin-1',
  email: 'admin@skdgroup.in',
  fullName: 'SKD Admin',
  role: 'SUPER_ADMIN',
  isActive: true,
  lastLoginAt: null,
  sites: [
    { siteId: 'site-1', key: 'skd-empire', name: 'SKD Empire', role: 'ADMIN' },
  ],
};

describe('Project Media Manager UI', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('manages YouTube video defaults, gallery ordering, external image URL, and PDF documents', async () => {
    const baseProject = {
      id: 'proj-1',
      slug: 'skd-dholera-smart-enclave',
      name: 'SKD Dholera Smart Enclave',
      location: 'Dholera SIR',
      category: 'TOWNSHIP',
      lifecycleStatus: 'LAUNCHED',
      statusLabel: null,
      publishStatus: 'DRAFT',
      shortSummary: null,
      description: null,
      overview: null,
      completionYear: null,
      coverMediaId: null,
      isFeatured: true,
      isFlagship: true,
      sortOrder: 1,
      publishedAt: null,
      createdAt: '2026-12-09T08:00:00.000Z',
      updatedAt: '2026-12-09T08:00:00.000Z',
      coverMedia: null,
      highlights: [],
      sectorDetail: null,
      galleryItems: [
        {
          id: 'g-1',
          mediaId: 'm-1',
          altText: 'First Image',
          caption: 'First',
          sortOrder: 0,
        },
        {
          id: 'g-2',
          mediaId: 'm-2',
          altText: 'Second Image',
          caption: 'Second',
          sortOrder: 1,
        },
      ],
      videos: [],
      documents: [],
      hasPublishedSnapshot: false,
      publishedRevision: null,
      _count: { highlights: 0, galleryItems: 2, enquiries: 0 },
    };

    const mediaList = [
      {
        id: 'm-1',
        fileName: 'img-1.webp',
        mimeType: 'image/webp',
        mediaType: 'IMAGE',
        publicUrl: '/images/img-1.webp',
        altText: 'Img 1',
        width: null,
        height: null,
        isShared: false,
      },
      {
        id: 'm-2',
        fileName: 'img-2.webp',
        mimeType: 'image/webp',
        mediaType: 'IMAGE',
        publicUrl: '/images/img-2.webp',
        altText: 'Img 2',
        width: null,
        height: null,
        isShared: false,
      },
    ];

    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url === '/api/admin/projects/proj-1' && (!init || init.method === undefined)) {
        return Promise.resolve({ ok: true, json: async () => baseProject });
      }
      if (url === '/api/admin/projects/media-options') {
        return Promise.resolve({ ok: true, json: async () => ({ items: mediaList }) });
      }
      if (url === '/api/admin/projects/proj-1/gallery' && init?.method === 'PUT') {
        return Promise.resolve({ ok: true, json: async () => baseProject });
      }
      if (url === '/api/admin/projects/proj-1/videos' && init?.method === 'PUT') {
        return Promise.resolve({ ok: true, json: async () => baseProject });
      }
      if (url === '/api/admin/projects/proj-1/documents' && init?.method === 'PUT') {
        return Promise.resolve({ ok: true, json: async () => baseProject });
      }
      return Promise.resolve({ ok: false, json: async () => ({}) });
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <AdminProvider initialAdmin={empireAdmin}>
        <ProjectEditor projectId="proj-1" />
      </AdminProvider>,
    );

    // Switch to Project Media tab
    const mediaTab = await screen.findByRole('button', { name: /project media/i });
    fireEvent.click(mediaTab);

    // Reorder gallery item 1 down
    fireEvent.click(screen.getByRole('button', { name: /move gallery item 1 down/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /save cover & gallery draft/i }),
    );

    await waitFor(() => {
      const galleryCall = fetchMock.mock.calls.find(
        ([u]) => u === '/api/admin/projects/proj-1/gallery',
      );
      expect(galleryCall).toBeDefined();
      const body = JSON.parse((galleryCall?.[1]?.body as string) || '{}') as {
        galleryItems: Array<{ mediaId: string; sortOrder: number }>;
      };
      expect(body.galleryItems[0].mediaId).toBe('m-2');
      expect(body.galleryItems[1].mediaId).toBe('m-1');
    });

    // Add YouTube video and verify ID extraction + default 10s loop payload
    fireEvent.click(screen.getByRole('button', { name: /add youtube \/ url video/i }));
    const ytInput = screen.getByLabelText(/video 1 url/i);
    fireEvent.change(ytInput, {
      target: { value: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
    });
    expect(await screen.findByText(/youtube id: dQw4w9WgXcQ/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /save videos draft/i }));
    await waitFor(() => {
      const videoCall = fetchMock.mock.calls.find(
        ([u]) => u === '/api/admin/projects/proj-1/videos',
      );
      expect(videoCall).toBeDefined();
      const body = JSON.parse((videoCall?.[1]?.body as string) || '{}') as {
        videos: Array<{
          autoplay: boolean;
          muted: boolean;
          loop: boolean;
          startSeconds: number;
          durationSeconds: number;
        }>;
      };
      expect(body.videos[0]).toMatchObject({
        autoplay: true,
        muted: true,
        loop: true,
        startSeconds: 0,
        durationSeconds: 10,
      });
    });

    // Add & save PDF document
    fireEvent.click(screen.getByRole('button', { name: /add external pdf/i }));
    fireEvent.change(screen.getByPlaceholderText(/document title/i), {
      target: { value: 'Dholera Brochure' },
    });
    fireEvent.change(screen.getByPlaceholderText(/pdf url/i), {
      target: { value: 'https://cdn.example.com/dholera.pdf' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save documents draft/i }));

    await waitFor(() => {
      const docCall = fetchMock.mock.calls.find(
        ([u]) => u === '/api/admin/projects/proj-1/documents',
      );
      expect(docCall).toBeDefined();
    });
  });
});

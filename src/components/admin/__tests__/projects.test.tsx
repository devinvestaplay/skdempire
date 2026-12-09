import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminProvider } from '@/components/admin/AdminContext';
import { ProjectEditor } from '@/components/admin/ProjectEditor';
import { ProjectsManager } from '@/components/admin/ProjectsManager';
import type { AdminUserProfile } from '@/lib/admin/types';

const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => '/admin/projects',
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

describe('Projects Management UI', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
    mockPush.mockReset();
  });

  it('lists projects, validates Add Project modal, and creates a draft', async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.startsWith('/api/admin/projects') && (!init || init.method === undefined)) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            site: { id: 'site-1', key: 'skd-empire', name: 'SKD Empire' },
            items: [
              {
                id: 'proj-1',
                slug: 'skd-dholera-smart-enclave',
                name: 'SKD Dholera Smart Enclave',
                location: 'Dholera SIR',
                category: 'TOWNSHIP',
                lifecycleStatus: 'LAUNCHED',
                statusLabel: 'Launched',
                publishStatus: 'DRAFT',
                isFeatured: true,
                isFlagship: true,
                sortOrder: 1,
                publishedAt: null,
                createdAt: '2026-12-09T08:00:00.000Z',
                updatedAt: '2026-12-09T08:00:00.000Z',
                coverMedia: null,
                _count: { highlights: 0, galleryItems: 0, enquiries: 0 },
              },
            ],
            pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
          }),
        });
      }
      if (url === '/api/admin/projects' && init?.method === 'POST') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ id: 'proj-2' }),
        });
      }
      return Promise.resolve({ ok: false, json: async () => ({}) });
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <AdminProvider initialAdmin={empireAdmin}>
        <ProjectsManager />
      </AdminProvider>,
    );

    expect(await screen.findByText('SKD Dholera Smart Enclave')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /add project/i }));
    const submitBtn = screen.getByRole('button', { name: /create draft/i });
    fireEvent.click(submitBtn);
    expect(await screen.findByRole('alert')).toHaveTextContent(/at least 2 characters/i);

    fireEvent.change(screen.getByLabelText(/project name/i), {
      target: { value: 'YEIDA Sector 18' },
    });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/admin/projects/proj-2');
    });
  });

  it('edits project draft, switches tabs, previews draft, and publishes', async () => {
    const sampleProject = {
      id: 'proj-1',
      slug: 'yeida-sector-20',
      name: 'YEIDA Sector 20',
      location: 'Yamuna Expressway',
      category: 'PLOTTED_DEVELOPMENT',
      lifecycleStatus: 'OPEN_FOR_ENQUIRY',
      statusLabel: null,
      publishStatus: 'DRAFT',
      shortSummary: 'Summary',
      description: 'Description',
      overview: 'Overview',
      completionYear: null,
      coverMediaId: null,
      isFeatured: false,
      isFlagship: false,
      sortOrder: 0,
      publishedAt: null,
      createdAt: '2026-12-09T08:00:00.000Z',
      updatedAt: '2026-12-09T08:00:00.000Z',
      coverMedia: null,
      highlights: [{ id: 'h-1', text: 'Near Express Highway', sortOrder: 0 }],
      sectorDetail: null,
      galleryItems: [],
      hasPublishedSnapshot: false,
      publishedRevision: null,
      _count: { highlights: 1, galleryItems: 0, enquiries: 0 },
    };

    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url === '/api/admin/projects/proj-1' && (!init || init.method === undefined)) {
        return Promise.resolve({ ok: true, json: async () => sampleProject });
      }
      if (url === '/api/admin/projects/media-options') {
        return Promise.resolve({ ok: true, json: async () => ({ items: [] }) });
      }
      if (url === '/api/admin/projects/proj-1' && init?.method === 'PATCH') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ ...sampleProject, name: 'YEIDA Sector 20 Updated' }),
        });
      }
      if (url === '/api/admin/projects/proj-1/preview') {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            previewMode: 'DRAFT',
            project: { ...sampleProject, name: 'YEIDA Sector 20 Updated' },
          }),
        });
      }
      if (url === '/api/admin/projects/proj-1/publish') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ ...sampleProject, publishStatus: 'PUBLISHED' }),
        });
      }
      return Promise.resolve({ ok: false, json: async () => ({}) });
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <AdminProvider initialAdmin={empireAdmin}>
        <ProjectEditor projectId="proj-1" />
      </AdminProvider>,
    );

    expect(await screen.findByText('YEIDA Sector 20')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/project name/i), {
      target: { value: 'YEIDA Sector 20 Updated' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^save draft$/i }));
    expect(await screen.findByRole('status')).toHaveTextContent(/draft saved/i);

    fireEvent.click(screen.getByRole('button', { name: /preview draft/i }));
    expect(await screen.findByText(/draft preview/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /close preview/i }));

    fireEvent.click(screen.getByRole('button', { name: /^publish$/i }));
    expect(await screen.findByRole('status')).toHaveTextContent(/published successfully/i);
  });
});

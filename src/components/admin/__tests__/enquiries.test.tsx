import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminProvider } from '@/components/admin/AdminContext';
import { EnquiriesManager } from '@/components/admin/EnquiriesManager';
import type { AdminUserProfile, EnquiryDetail } from '@/lib/admin/types';

const adminUser: AdminUserProfile = {
  id: 'admin-1',
  email: 'admin@skdgroup.in',
  fullName: 'SKD Admin',
  role: 'SUPER_ADMIN',
  isActive: true,
  lastLoginAt: null,
  sites: [{ siteId: 'site-1', key: 'skd-empire', name: 'SKD Empire', role: 'ADMIN' }],
};

const sampleSummary = {
  total: 2,
  newCount: 1,
  contactedCount: 0,
  followUpDueCount: 1,
  convertedCount: 0,
  brochureRequestsCount: 1,
};

const sampleItem = {
  id: 'enq-1',
  fullName: 'Rohan Mehta',
  email: 'rohan@example.com',
  phone: '+919876543210',
  message: 'Interested in Sector 18 brochure.',
  projectId: 'proj-1',
  projectNameSnapshot: 'YEIDA Sector 18',
  projectSlugSnapshot: 'yeida-sector-18',
  brochureTitleSnapshot: 'Sector 18 Brochure',
  source: 'BROCHURE_DOWNLOAD' as const,
  status: 'NEW' as const,
  followUpAt: null,
  anonymizedAt: null,
  assignedTo: null,
  createdAt: '2026-12-09T09:00:00.000Z',
  updatedAt: '2026-12-09T09:00:00.000Z',
  _count: { notes: 0 },
};

const sampleDetail: EnquiryDetail = {
  ...sampleItem,
  mobile: '+919876543210',
  project: { id: 'proj-1', name: 'YEIDA Sector 18', slug: 'yeida-sector-18' },
  notes: [],
  statusHistory: [
    {
      id: 'hist-1',
      fromStatus: null,
      toStatus: 'NEW' as const,
      reason: 'Public enquiry submitted',
      changedBy: null,
      createdAt: '2026-12-09T09:00:00.000Z',
    },
  ],
};

describe('EnquiriesManager UI', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('loads summary and leads, opens detail drawer, updates status, and adds internal note', async () => {
    let currentDetail = { ...sampleDetail };
    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();

      if (url.startsWith('/api/admin/enquiries/summary')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ summary: sampleSummary }),
        });
      }
      if (url.startsWith('/api/admin/users')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ users: [adminUser] }),
        });
      }
      if (url.startsWith('/api/admin/enquiries/enq-1/notes') && init?.method === 'POST') {
        const body = JSON.parse(String(init.body)) as { note: string };
        const created = {
          id: 'note-1',
          note: body.note,
          isInternal: true,
          createdAt: '2026-12-09T10:00:00.000Z',
          author: { id: 'admin-1', fullName: 'SKD Admin', email: 'admin@skdgroup.in' },
        };
        currentDetail = { ...currentDetail, notes: [created] };
        return Promise.resolve({
          ok: true,
          json: async () => created,
        });
      }
      if (url.startsWith('/api/admin/enquiries/enq-1') && init?.method === 'PATCH') {
        currentDetail = { ...currentDetail, status: 'CONTACTED' };
        return Promise.resolve({
          ok: true,
          json: async () => currentDetail,
        });
      }
      if (url.startsWith('/api/admin/enquiries/enq-1')) {
        return Promise.resolve({
          ok: true,
          json: async () => currentDetail,
        });
      }
      if (url.startsWith('/api/admin/enquiries')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            items: [{ ...sampleItem, status: currentDetail.status }],
            pagination: {
              total: 1,
              page: 1,
              pageSize: 20,
              totalPages: 1,
            },
          }),
        });
      }
      return Promise.resolve({ ok: false, json: async () => ({}) });
    });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <AdminProvider initialAdmin={adminUser}>
        <EnquiriesManager />
      </AdminProvider>,
    );

    expect(await screen.findByText('Rohan Mehta')).toBeInTheDocument();
    expect(screen.getAllByText('Brochure Download').length).toBeGreaterThanOrEqual(2);

    fireEvent.click(screen.getByRole('button', { name: /view/i }));
    expect(await screen.findByText('Interested in Sector 18 brochure.')).toBeInTheDocument();

    const statusSelect = screen.getByLabelText('Status');
    fireEvent.change(statusSelect, { target: { value: 'CONTACTED' } });
    fireEvent.click(screen.getByRole('button', { name: /update lead/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/api/admin/enquiries/enq-1'),
        expect.objectContaining({ method: 'PATCH' }),
      );
    });

    const noteBox = screen.getByLabelText('Add internal note');
    fireEvent.change(noteBox, { target: { value: 'Scheduled site visit for Saturday.' } });
    fireEvent.click(screen.getByRole('button', { name: /add note/i }));

    expect(
      await screen.findByText('Scheduled site visit for Saturday.'),
    ).toBeInTheDocument();
  });
});

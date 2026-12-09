import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminProvider } from '@/components/admin/AdminContext';
import { AdminShell } from '@/components/admin/AdminShell';
import { DashboardView } from '@/components/admin/DashboardView';
import { LoginForm } from '@/components/admin/LoginForm';
import type { AdminUserProfile } from '@/lib/admin/types';

const mockReplace = vi.fn();
const mockRefresh = vi.fn();
let mockPathname = '/admin/dashboard';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mockReplace,
    refresh: mockRefresh,
  }),
  usePathname: () => mockPathname,
}));

const sampleAdmin: AdminUserProfile = {
  id: 'admin-1',
  email: 'admin@skdgroup.in',
  fullName: 'SKD Super Admin',
  role: 'SUPER_ADMIN',
  isActive: true,
  lastLoginAt: null,
  sites: [
    { siteId: 'site-1', key: 'skd-empire', name: 'SKD Empire', role: 'ADMIN' },
    { siteId: 'site-2', key: 'skd-india', name: 'SKD India', role: 'ADMIN' },
  ],
};

describe('Admin Dashboard UI & Auth Integration', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
    mockReplace.mockReset();
    mockRefresh.mockReset();
    mockPathname = '/admin/dashboard';
  });

  it('validates login form inputs and submits credentials', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ user: sampleAdmin, expiresIn: 900 }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<LoginForm />);

    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitBtn = screen.getByRole('button', { name: /sign in to skd cms/i });

    // Invalid email
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    fireEvent.change(passwordInput, { target: { value: 'SecretPass123!' } });
    fireEvent.click(submitBtn);
    expect(await screen.findByRole('alert')).toHaveTextContent(/valid email/i);
    expect(fetchMock).not.toHaveBeenCalled();

    // Short password
    fireEvent.change(emailInput, { target: { value: 'admin@skdgroup.in' } });
    fireEvent.change(passwordInput, { target: { value: 'short' } });
    fireEvent.click(submitBtn);
    expect(await screen.findByRole('alert')).toHaveTextContent(/at least 8 characters/i);
    expect(fetchMock).not.toHaveBeenCalled();

    // Valid submission
    fireEvent.change(passwordInput, { target: { value: 'SecretPass123!' } });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'admin@skdgroup.in',
          password: 'SecretPass123!',
        }),
      });
      expect(mockReplace).toHaveBeenCalledWith('/admin/dashboard');
    });
  });

  it('loads dashboard metrics, enforces site switcher permissions, and logs out', async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.startsWith('/api/admin/dashboard/overview')) {
        const isIndia = url.includes('site=skd-india');
        return Promise.resolve({
          ok: true,
          json: async () => ({
            site: {
              id: isIndia ? 'site-2' : 'site-1',
              key: isIndia ? 'skd-india' : 'skd-empire',
              name: isIndia ? 'SKD India' : 'SKD Empire',
            },
            counts: {
              totalProjects: isIndia ? 1 : 7,
              publishedProjects: isIndia ? 0 : 5,
              draftProjects: isIndia ? 1 : 2,
              newEnquiries: isIndia ? 0 : 3,
              totalEnquiries: isIndia ? 0 : 12,
              publishedPages: isIndia ? 0 : 6,
              mediaAssets: isIndia ? 2 : 18,
            },
          }),
        });
      }
      if (url.startsWith('/api/admin/dashboard/recent-activity')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            site: { id: 'site-1', key: 'skd-empire', name: 'SKD Empire' },
            items: [
              {
                id: 'act-1',
                action: 'LOGIN',
                entityType: 'AdminUser',
                entityId: 'admin-1',
                createdAt: '2026-12-09T08:00:00.000Z',
                actor: {
                  id: 'admin-1',
                  fullName: 'SKD Super Admin',
                  email: 'admin@skdgroup.in',
                },
              },
            ],
          }),
        });
      }
      if (url === '/api/admin/auth/logout') {
        return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
      }
      return Promise.resolve({ ok: false, json: async () => ({}) });
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <AdminProvider initialAdmin={sampleAdmin}>
        <AdminShell>
          <DashboardView />
        </AdminShell>
      </AdminProvider>,
    );

    // Dashboard metrics loaded for SKD Empire
    expect(await screen.findByText('SKD Empire Dashboard')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('LOGIN')).toBeInTheDocument();

    // Switch site to SKD India
    const switcher = screen.getByLabelText(/active website/i);
    fireEvent.change(switcher, { target: { value: 'skd-india' } });
    expect(await screen.findByText('SKD India Dashboard')).toBeInTheDocument();

    // Mobile navigation open/close
    expect(
      screen.getAllByRole('button', { name: /close navigation menu/i }),
    ).toHaveLength(1);
    const openMenuBtn = screen.getByRole('button', { name: /open navigation menu/i });
    fireEvent.click(openMenuBtn);
    expect(
      screen.getAllByRole('button', { name: /close navigation menu/i }),
    ).toHaveLength(2);

    // Logout
    const signOutButtons = screen.getAllByRole('button', { name: /sign out/i });
    fireEvent.click(signOutButtons[0]);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/api/admin/auth/logout', {
        method: 'POST',
      });
      expect(mockReplace).toHaveBeenCalledWith('/admin/login');
    });
  });

  it('restricts site switcher options to sites authorized for the admin', () => {
    const singleSiteAdmin: AdminUserProfile = {
      ...sampleAdmin,
      role: 'EDITOR',
      sites: [
        { siteId: 'site-1', key: 'skd-empire', name: 'SKD Empire', role: 'EDITOR' },
      ],
    };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          site: { id: 'site-1', key: 'skd-empire', name: 'SKD Empire' },
          counts: {
            totalProjects: 0,
            publishedProjects: 0,
            draftProjects: 0,
            newEnquiries: 0,
            totalEnquiries: 0,
            publishedPages: 0,
            mediaAssets: 0,
          },
          items: [],
        }),
      }),
    );

    render(
      <AdminProvider initialAdmin={singleSiteAdmin}>
        <AdminShell>
          <DashboardView />
        </AdminShell>
      </AdminProvider>,
    );

    const switcher = screen.getByLabelText(/active website/i) as HTMLSelectElement;
    expect(switcher.options).toHaveLength(1);
    expect(switcher.options[0].value).toBe('skd-empire');
  });
});

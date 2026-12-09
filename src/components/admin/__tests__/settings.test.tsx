import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminProvider } from '@/components/admin/AdminContext';
import { SettingsManager } from '@/components/admin/SettingsManager';
import type { AdminUserProfile } from '@/lib/admin/types';

const adminUser: AdminUserProfile = {
  id: 'admin-1',
  email: 'admin@skdgroup.in',
  fullName: 'SKD Admin',
  role: 'SUPER_ADMIN',
  isActive: true,
  lastLoginAt: null,
  sites: [{ siteId: 'site-1', key: 'skd-empire', name: 'SKD Empire', role: 'ADMIN' }],
};

const sampleSettings = {
  company: {
    companyName: 'SKD Empire',
    businessEmail: 'info@skdempire.example',
    salesPhone: '+91 98765 43210',
    secondaryPhone: '',
    registeredAddress: 'Ahmedabad',
    officeAddress: 'SG Highway, Ahmedabad',
    officeHours: '10 AM - 7 PM',
    googleMapsUrl: 'https://maps.google.com/?q=Ahmedabad',
  },
  contact: {
    defaultSalesEmail: 'sales@skdempire.example',
    enquiryNotificationRecipients: ['leads@skdempire.example'],
    whatsappNumber: '+919876543210',
    defaultEnquirySubject: 'Project Enquiry',
    notificationsEnabled: true,
    defaultLeadAssignee: 'Sales Desk',
    autoResponseEnabled: false,
  },
  social: {
    facebookUrl: '',
    instagramUrl: 'https://instagram.com/skdempire',
    linkedinUrl: '',
    youtubeUrl: '',
    twitterUrl: '',
  },
  cookies: {
    gaMeasurementId: 'G-TEST123456',
    googleAdsId: '',
    googleAdsConversionLabel: '',
    analyticsEnabled: true,
    marketingEnabled: false,
    cookieConsentText: 'Privacy notice text',
    cookiePolicyUrl: '/cookie-policy',
  },
  preferences: {
    defaultContactEmail: 'info@skdempire.example',
    maintenanceNotice: '',
    announcementText: '',
    defaultBusinessTagline: 'Building landmarks.',
  },
};

describe('Settings Management UI', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('loads settings, edits Company Info, warns on unsaved changes, and saves', async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url === '/api/admin/settings' && !init?.method) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ settings: sampleSettings }),
        });
      }
      if (url === '/api/admin/users') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ users: [] }),
        });
      }
      if (url === '/api/admin/settings/company' && init?.method === 'PATCH') {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            data: { ...sampleSettings.company, companyName: 'SKD Empire Updated' },
          }),
        });
      }
      return Promise.resolve({ ok: false, json: async () => ({}) });
    });
    vi.stubGlobal('fetch', fetchMock);
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    render(
      <AdminProvider initialAdmin={adminUser}>
        <SettingsManager />
      </AdminProvider>,
    );

    const companyNameInput = await screen.findByLabelText(/company name/i);
    expect(companyNameInput).toHaveValue('SKD Empire');

    fireEvent.change(companyNameInput, { target: { value: 'SKD Empire Updated' } });
    expect(screen.getByText(/unsaved changes/i)).toBeInTheDocument();

    // Switching tabs prompts when dirty
    fireEvent.click(screen.getByRole('button', { name: /social media/i }));
    expect(confirmSpy).toHaveBeenCalled();

    // Save Company Information
    fireEvent.click(
      screen.getByRole('button', { name: /save company information/i }),
    );
    expect(await screen.findByRole('status')).toHaveTextContent(
      /settings saved/i,
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/admin/settings/company',
        expect.objectContaining({ method: 'PATCH' }),
      );
    });
  });
});

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EnquiryModal } from '@/components/enquiry/EnquiryModal';
import { PublicConfigProvider } from '@/components/layout/PublicConfigContext';
import * as submitEnquiryModule from '@/lib/submitEnquiry';

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}));

describe('Duplicate Enquiry Popup & WhatsApp Integration', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_WHATSAPP_NUMBER', '');
  });

  it('displays duplicate enquiry popup on PROJECT_ENQUIRY_ALREADY_SUBMITTED with Explore & WhatsApp CTAs', async () => {
    vi.spyOn(submitEnquiryModule, 'submitEnquiry').mockResolvedValue({
      status: 'duplicate',
      code: 'PROJECT_ENQUIRY_ALREADY_SUBMITTED',
      message: 'You have already submitted an enquiry for this project today.',
      eligibleAgainAt: '2026-12-10T18:30:00.000Z',
    });

    const onClose = vi.fn();

    render(
      <PublicConfigProvider whatsappNumber="+91 98765 43210">
        <EnquiryModal
          isOpen
          onClose={onClose}
          defaultProject="SKD Dholera Smart Enclave"
          projectSlug="skd-dholera-smart-enclave"
        />
      </PublicConfigProvider>,
    );

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: 'Aarav Sharma' },
    });
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'aarav@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/mobile/i), {
      target: { value: '9876543210' },
    });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /submit enquiry/i }));

    expect(
      await screen.findByRole('heading', {
        name: /You've Already Sent an Enquiry/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Enquiry Received/i)).not.toBeInTheDocument();

    const exploreLink = screen.getByRole('link', {
      name: /Explore Other Projects/i,
    });
    expect(exploreLink).toHaveAttribute('href', '/upcoming-projects');

    const waLink = screen.getByRole('link', { name: /Chat on WhatsApp/i });
    const waUrl = new URL(waLink.getAttribute('href') ?? '');
    expect(waUrl.origin + waUrl.pathname).toBe('https://wa.me/919876543210');
    expect(waUrl.searchParams.get('text')).toContain('SKD Dholera Smart Enclave');

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it('hides Chat on WhatsApp safely when WhatsApp number is not configured', async () => {
    vi.spyOn(submitEnquiryModule, 'submitEnquiry').mockResolvedValue({
      status: 'duplicate',
      code: 'PROJECT_ENQUIRY_ALREADY_SUBMITTED',
      message: 'You have already submitted an enquiry for this project today.',
    });

    render(
      <PublicConfigProvider whatsappNumber="">
        <EnquiryModal
          isOpen
          onClose={vi.fn()}
          defaultProject="YEIDA Sector 18"
          projectSlug="yeida-sector-18"
        />
      </PublicConfigProvider>,
    );

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: 'Aarav Sharma' },
    });
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'aarav@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/mobile/i), {
      target: { value: '9876543210' },
    });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /submit enquiry/i }));

    expect(
      await screen.findByRole('heading', {
        name: /You've Already Sent an Enquiry/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /Chat on WhatsApp/i }),
    ).not.toBeInTheDocument();
  });
});

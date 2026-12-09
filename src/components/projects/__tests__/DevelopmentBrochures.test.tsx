import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DevelopmentBrochures } from '@/components/projects/DevelopmentBrochures';
import * as submitEnquiryModule from '@/lib/submitEnquiry';

vi.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}));

describe('DevelopmentBrochures', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders nothing when no visible published documents exist', () => {
    const { container } = render(<DevelopmentBrochures documents={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('opens the enquiry modal on brochure click and unlocks download after successful submission', async () => {
    vi.spyOn(submitEnquiryModule, 'submitEnquiry').mockResolvedValue({
      status: 'success',
      message: 'Thank you for your enquiry.',
    });

    render(
      <DevelopmentBrochures
        projectName="YEIDA Sector 18"
        documents={[
          {
            title: 'Masterplan Brochure',
            downloadLabel: 'Download PDF (4.2 MB)',
            documentUrl: 'http://127.0.0.1:4000/uploads/skd-empire/masterplan.pdf',
          },
          {
            title: 'Floor Plan Dossier',
            downloadLabel: 'View External PDF',
            documentUrl: 'https://cdn.example.com/floorplan.pdf',
          },
        ]}
      />,
    );

    expect(screen.getByText('Download Brochure')).toBeInTheDocument();
    expect(screen.queryAllByRole('link')).toHaveLength(0);

    // Click brochure button -> opens EnquiryModal
    fireEvent.click(
      screen.getByRole('button', { name: /masterplan brochure/i }),
    );
    expect(
      await screen.findByRole('heading', { name: /enquire with skd empire/i }),
    ).toBeInTheDocument();

    // Fill out and submit the enquiry form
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

    // Success view exposes Download Brochure link & unlocks card links
    await waitFor(() => {
      const downloadLinks = screen.getAllByRole('link', {
        name: /download brochure|masterplan brochure|floor plan dossier/i,
      });
      expect(downloadLinks.length).toBeGreaterThanOrEqual(2);
      expect(downloadLinks[0]).toHaveAttribute(
        'href',
        'http://127.0.0.1:4000/uploads/skd-empire/masterplan.pdf',
      );
      expect(downloadLinks[0]).toHaveAttribute('target', '_blank');
      expect(downloadLinks[0]).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  it('does not unlock brochure downloads when enquiry submission fails', async () => {
    vi.spyOn(submitEnquiryModule, 'submitEnquiry').mockResolvedValue({
      status: 'error',
      message: 'Submission failed. Please try again.',
    });

    render(
      <DevelopmentBrochures
        projectName="YEIDA Sector 18"
        projectSlug="yeida-sector-18"
        documents={[
          {
            title: 'Masterplan Brochure',
            downloadLabel: 'Download PDF (4.2 MB)',
            documentUrl: '/api/cms-media/skd-empire/masterplan.pdf',
          },
        ]}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: /masterplan brochure/i }),
    );
    expect(
      await screen.findByRole('heading', { name: /enquire with skd empire/i }),
    ).toBeInTheDocument();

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
      await screen.findByText('Submission failed. Please try again.'),
    ).toBeInTheDocument();
    expect(
      screen.queryAllByRole('link', {
        name: /download brochure|masterplan brochure/i,
      }),
    ).toHaveLength(0);
  });
});

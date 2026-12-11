export function normalizeWhatsAppNumber(raw?: string | null): string {
  if (!raw) return '';
  const digits = raw.trim().replace(/\D/g, '');
  return /^\d{7,15}$/.test(digits) ? digits : '';
}

export function buildWhatsAppUrl(
  rawNumber: string | undefined | null,
  message: string,
): string | null {
  const digits = normalizeWhatsAppNumber(rawNumber);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatProjectNameFromSlug(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function buildHomepageWhatsAppMessage(): string {
  return 'Hello SKD Empire, I would like to know more about your real estate projects. Please assist me.';
}

export function buildProjectWhatsAppMessage(
  projectName: string,
  canonicalUrl: string,
): string {
  return `Hello SKD Empire, I am interested in ${projectName}. Please share project details, pricing and site visit information. Project URL: ${canonicalUrl}`;
}

export function buildDuplicateEnquiryWhatsAppMessage(
  projectName: string,
): string {
  return `Hello SKD Empire, I have already submitted an enquiry for ${projectName} today. I would like to speak with your team.`;
}

export function buildGeneralWhatsAppMessage(): string {
  return 'Hello SKD Empire, I need assistance regarding your projects and services.';
}

export function trackPublicEvent(
  eventName: 'whatsapp_assistance_clicked' | 'project_enquiry_duplicate_blocked',
  params: { page?: string; project?: string; source?: string },
) {
  if (typeof window === 'undefined') return;
  const w = window as unknown as {
    gtag?: (cmd: string, name: string, p: Record<string, string | undefined>) => void;
  };
  if (typeof w.gtag === 'function') {
    w.gtag('event', eventName, {
      page: params.page,
      project: params.project,
      source: params.source,
    });
  }
}

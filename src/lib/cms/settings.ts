import { cacheLife, cacheTag } from 'next/cache';
import { SITE_CONTACT } from '@/data/navigation';

export interface PublicSiteSettings {
  site: string;
  company: {
    companyName: string;
    businessEmail: string;
    salesPhone: string;
    secondaryPhone: string;
    registeredAddress: string;
    officeAddress: string;
    officeHours: string;
    googleMapsUrl: string;
  };
  contact: {
    defaultSalesEmail: string;
    whatsappNumber: string;
    defaultEnquirySubject: string;
  };
  social: {
    facebookUrl: string;
    instagramUrl: string;
    linkedinUrl: string;
    youtubeUrl: string;
    twitterUrl: string;
  };
  cookies: {
    gaMeasurementId: string;
    googleAdsId: string;
    googleAdsConversionLabel: string;
    analyticsEnabled: boolean;
    marketingEnabled: boolean;
    cookieConsentText: string;
    cookiePolicyUrl: string;
  };
  preferences: {
    defaultContactEmail: string;
    defaultBusinessTagline: string;
  };
}

const FALLBACK_PUBLIC_SETTINGS: PublicSiteSettings = {
  site: 'skd-empire',
  company: {
    companyName: SITE_CONTACT.companyName,
    businessEmail: SITE_CONTACT.email,
    salesPhone: SITE_CONTACT.phone,
    secondaryPhone: '',
    registeredAddress: SITE_CONTACT.address,
    officeAddress: SITE_CONTACT.address,
    officeHours: '',
    googleMapsUrl: '',
  },
  contact: {
    defaultSalesEmail: SITE_CONTACT.email,
    whatsappNumber: '',
    defaultEnquirySubject: 'Project Enquiry — SKD Empire',
  },
  social: {
    facebookUrl: '',
    instagramUrl: '',
    linkedinUrl: '',
    youtubeUrl: '',
    twitterUrl: '',
  },
  cookies: {
    gaMeasurementId: '',
    googleAdsId: '',
    googleAdsConversionLabel: '',
    analyticsEnabled: false,
    marketingEnabled: false,
    cookieConsentText:
      'We use essential cookies to keep this site reliable and optional analytics cookies, with your consent, to understand how visitors engage with our developments.',
    cookiePolicyUrl: '/cookie-policy',
  },
  preferences: {
    defaultContactEmail: SITE_CONTACT.email,
    defaultBusinessTagline: SITE_CONTACT.tagline,
  },
};

function getBackendUrl(): string {
  return (process.env.CMS_BACKEND_URL || 'http://127.0.0.1:4000').replace(/\/+$/, '');
}

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  'use cache';
  cacheTag('skd-empire-settings');
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });

  try {
    const res = await fetch(
      `${getBackendUrl()}/api/public/sites/skd-empire/settings`,
    );
    if (!res.ok) {
      return FALLBACK_PUBLIC_SETTINGS;
    }
    return (await res.json()) as PublicSiteSettings;
  } catch {
    return FALLBACK_PUBLIC_SETTINGS;
  }
}

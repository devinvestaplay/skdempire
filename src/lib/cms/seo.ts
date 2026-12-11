import type { Metadata } from 'next';
import { cacheLife, cacheTag } from 'next/cache';

export interface PublicSeoRecord {
  id: string | null;
  siteName: string | null;
  title: string;
  description: string | null;
  keywords: string[];
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl: string | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  twitterCard: 'summary' | 'summary_large_image';
  canonicalUrl: string | null;
  noIndex: boolean;
  noFollow: boolean;
  updatedAt: string | null;
}

export interface PublicSeoPayload {
  global: PublicSeoRecord;
  pages: Record<string, PublicSeoRecord | null>;
  projects: Record<
    string,
    {
      slug: string;
      updatedAt: string;
      seo: PublicSeoRecord | null;
    }
  >;
}

const BACKEND_BASE_URL = (
  process.env.CMS_BACKEND_URL ||
  process.env.NEXT_PUBLIC_CMS_BACKEND_URL ||
  'http://127.0.0.1:4000'
).replace(/\/+$/, '');

const FALLBACK_GLOBAL_SEO: PublicSeoRecord = {
  id: null,
  siteName: 'SKD Empire',
  title: 'SKD Empire | Luxury Real Estate & Architectural Developments',
  description:
    'SKD Empire is an Indian real estate development company creating remarkable architectural spaces, landmark residential developments, and visionary urban communities.',
  keywords: [
    'SKD Empire',
    'luxury real estate India',
    'Dholera development',
    'architectural developments',
    'real estate developer',
  ],
  ogTitle: 'SKD Empire | Luxury Real Estate & Architectural Developments',
  ogDescription:
    'SKD Empire creates landmark residential developments, plotted townships, and visionary urban communities across India.',
  ogImageUrl: '/images/hero-poster.webp',
  twitterTitle: null,
  twitterDescription: null,
  twitterCard: 'summary_large_image',
  canonicalUrl: 'https://skdempire.com',
  noIndex: false,
  noFollow: false,
  updatedAt: null,
};

export async function fetchPublicSeo(): Promise<PublicSeoPayload> {
  'use cache';
  cacheLife('minutes');
  cacheTag('skd-empire-seo');

  try {
    const res = await fetch(
      `${BACKEND_BASE_URL}/api/public/sites/skd-empire/seo`,
      {
        headers: { Accept: 'application/json' },
      },
    );
    if (!res.ok) {
      return { global: FALLBACK_GLOBAL_SEO, pages: {}, projects: {} };
    }
    const data = (await res.json()) as Partial<PublicSeoPayload>;
    return {
      global: { ...FALLBACK_GLOBAL_SEO, ...(data.global ?? {}) },
      pages: data.pages ?? {},
      projects: data.projects ?? {},
    };
  } catch {
    return { global: FALLBACK_GLOBAL_SEO, pages: {}, projects: {} };
  }
}

export function resolveProductionBaseUrl(
  globalCanonical?: string | null,
): string {
  const candidates = [
    globalCanonical,
    process.env.NEXT_PUBLIC_SITE_URL,
    'https://skdempire.com',
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    const trimmed = candidate.trim().replace(/\/+$/, '');
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue;
      const isLocal =
        parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
      if (process.env.NODE_ENV === 'production' && isLocal) continue;
      return trimmed;
    } catch {
      continue;
    }
  }
  return 'https://skdempire.com';
}

function resolveAbsoluteUrl(baseUrl: string, pathOrUrl: string): string {
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${baseUrl}${normalizedPath}`;
}

export async function buildPageMetadata(
  pageKey: string,
  fallback: {
    routePath: string;
    title: string;
    description: string;
    absoluteTitle?: boolean;
  },
): Promise<Metadata> {
  const seo = await fetchPublicSeo();
  const pageOverride = seo.pages[pageKey] ?? null;
  const globalSeo = seo.global;
  const baseUrl = resolveProductionBaseUrl(globalSeo.canonicalUrl);
  const siteName = globalSeo.siteName || 'SKD Empire';

  const title =
    pageOverride?.title?.trim() ||
    fallback.title ||
    globalSeo.title ||
    siteName;
  const description =
    pageOverride?.description?.trim() ||
    fallback.description ||
    globalSeo.description ||
    undefined;

  const canonical = pageOverride?.canonicalUrl?.trim()
    ? resolveAbsoluteUrl(baseUrl, pageOverride.canonicalUrl.trim())
    : resolveAbsoluteUrl(baseUrl, fallback.routePath);

  const ogImage = pageOverride?.ogImageUrl?.trim() || globalSeo.ogImageUrl?.trim();
  const ogImageAbs = ogImage ? resolveAbsoluteUrl(baseUrl, ogImage) : undefined;
  const ogTitle = pageOverride?.ogTitle?.trim() || title;
  const ogDescription = pageOverride?.ogDescription?.trim() || description;
  const twitterTitle = pageOverride?.twitterTitle?.trim() || ogTitle;
  const twitterDescription = pageOverride?.twitterDescription?.trim() || ogDescription;
  const twitterCard =
    pageOverride?.twitterCard || globalSeo.twitterCard || 'summary_large_image';

  const noIndex = pageOverride?.noIndex ?? globalSeo.noIndex;
  const noFollow = pageOverride?.noFollow ?? globalSeo.noFollow;

  return {
    metadataBase: new URL(baseUrl),
    title: fallback.absoluteTitle && !pageOverride?.title ? { absolute: title } : title,
    description,
    keywords:
      pageOverride?.keywords && pageOverride.keywords.length > 0
        ? pageOverride.keywords
        : globalSeo.keywords,
    alternates: {
      canonical,
    },
    openGraph: {
      type: 'website',
      siteName,
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      ...(ogImageAbs ? { images: [{ url: ogImageAbs }] } : {}),
    },
    twitter: {
      card: twitterCard,
      title: twitterTitle,
      description: twitterDescription,
      ...(ogImageAbs ? { images: [ogImageAbs] } : {}),
    },
    robots: {
      index: !noIndex,
      follow: !noFollow,
    },
  };
}

export async function buildProjectMetadata(
  slug: string,
  projectFallback: {
    name: string;
    description: string;
    location?: string | null;
    coverImage?: string | null;
  },
): Promise<Metadata> {
  const seo = await fetchPublicSeo();
  const projectSeo = seo.projects[slug]?.seo ?? null;
  const globalSeo = seo.global;
  const baseUrl = resolveProductionBaseUrl(globalSeo.canonicalUrl);
  const siteName = globalSeo.siteName || 'SKD Empire';

  const derivedTitle = projectFallback.location
    ? `${projectFallback.name} — ${projectFallback.location}`
    : projectFallback.name;
  const title = projectSeo?.title?.trim() || derivedTitle;
  const description =
    projectSeo?.description?.trim() ||
    projectFallback.description ||
    globalSeo.description ||
    undefined;

  const routePath = `/projects/${slug}`;
  const canonical = projectSeo?.canonicalUrl?.trim()
    ? resolveAbsoluteUrl(baseUrl, projectSeo.canonicalUrl.trim())
    : resolveAbsoluteUrl(baseUrl, routePath);

  const ogImage =
    projectSeo?.ogImageUrl?.trim() ||
    projectFallback.coverImage?.trim() ||
    globalSeo.ogImageUrl?.trim();
  const ogImageAbs = ogImage ? resolveAbsoluteUrl(baseUrl, ogImage) : undefined;
  const ogTitle = projectSeo?.ogTitle?.trim() || title;
  const ogDescription = projectSeo?.ogDescription?.trim() || description;
  const twitterTitle = projectSeo?.twitterTitle?.trim() || ogTitle;
  const twitterDescription = projectSeo?.twitterDescription?.trim() || ogDescription;
  const twitterCard =
    projectSeo?.twitterCard || globalSeo.twitterCard || 'summary_large_image';

  const noIndex = projectSeo?.noIndex ?? globalSeo.noIndex;
  const noFollow = projectSeo?.noFollow ?? globalSeo.noFollow;

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: 'article',
      siteName,
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      ...(ogImageAbs ? { images: [{ url: ogImageAbs }] } : {}),
    },
    twitter: {
      card: twitterCard,
      title: twitterTitle,
      description: twitterDescription,
      ...(ogImageAbs ? { images: [ogImageAbs] } : {}),
    },
    robots: {
      index: !noIndex,
      follow: !noFollow,
    },
  };
}

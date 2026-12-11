import { cacheLife, cacheTag } from 'next/cache';
import { TESTIMONIALS } from '@/data/testimonials';
import type { Testimonial } from '@/types';

const BACKEND_BASE_URL = (
  process.env.CMS_BACKEND_URL ||
  process.env.NEXT_PUBLIC_CMS_BACKEND_URL ||
  'http://127.0.0.1:4000'
).replace(/\/+$/, '');

const FALLBACK_PHOTOS = [
  '/images/testimonials/client-1.svg',
  '/images/testimonials/client-2.svg',
  '/images/testimonials/client-3.svg',
];

export interface PublicCmsTestimonial {
  id: string;
  customerName: string;
  designation: string | null;
  customerLocation: string | null;
  projectName: string;
  projectSlug: string | null;
  quote: string;
  testimonialType: 'TEXT' | 'IMAGE' | 'VIDEO';
  photoUrl: string | null;
  youtubeVideoId: string | null;
  embedUrl: string | null;
  thumbnailUrl: string | null;
  isFeatured: boolean;
  sortOrder: number;
  publishedAt: string | null;
}

interface PublicTestimonialsApiResponse {
  totalCount: number;
  testimonials: PublicCmsTestimonial[];
}

export async function fetchPublicCmsTestimonials(): Promise<PublicTestimonialsApiResponse | null> {
  'use cache';
  cacheLife('minutes');
  cacheTag('skd-empire-testimonials');

  try {
    const res = await fetch(
      `${BACKEND_BASE_URL}/api/public/sites/skd-empire/testimonials`,
      {
        headers: { Accept: 'application/json' },
      },
    );
    if (!res.ok) return null;
    return (await res.json()) as PublicTestimonialsApiResponse;
  } catch {
    return null;
  }
}

export async function getMergedTestimonials(): Promise<Testimonial[]> {
  const response = await fetchPublicCmsTestimonials();

  // Backend unavailable or fresh DB with 0 CMS testimonials -> preserve existing fallback
  if (!response || response.totalCount === 0) {
    return TESTIMONIALS;
  }

  // Explicitly unpublished or archived all CMS testimonials -> do not fall back to stale data
  if (response.testimonials.length === 0) {
    return [];
  }

  return response.testimonials.map((item, idx) => ({
    id: item.id,
    customerName: item.customerName,
    designation:
      [item.designation, item.customerLocation].filter(Boolean).join(' · ') ||
      undefined,
    projectName: item.projectName || 'SKD Empire',
    customerPhoto:
      item.photoUrl ||
      item.thumbnailUrl ||
      FALLBACK_PHOTOS[idx % FALLBACK_PHOTOS.length],
    testimonial: item.quote,
  }));
}

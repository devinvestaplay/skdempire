import { cacheLife, cacheTag } from 'next/cache';
import {
  ALL_PROJECT_ROUTES,
  DELIVERED_PORTFOLIO_PROJECTS,
  DHOLERA_PROJECT,
  FLAGSHIP_RESIDENCES,
} from '@/data/projects';
import type {
  Project,
  ProjectCategory,
  ProjectSectorDetails,
  ProjectSectorInfoCard,
  ProjectStatus,
} from '@/types';

export interface PublicCmsVideo {
  sourceType: string;
  title: string | null;
  videoUrl: string;
  youtubeVideoId: string | null;
  autoplay: boolean;
  muted: boolean;
  loop: boolean;
  startSeconds: number;
  durationSeconds: number | null;
  showControls: boolean;
}

export interface PublicCmsDocument {
  title: string;
  downloadLabel: string;
  documentUrl: string;
}

export interface PublicCmsProject {
  slug: string;
  name: string;
  location: string;
  category: string;
  lifecycleStatus: string;
  statusLabel: string | null;
  shortSummary: string | null;
  description: string;
  overview: string;
  completionYear: string | null;
  isFeatured: boolean;
  isFlagship: boolean;
  sortOrder: number;
  publishedAt: string;
  coverImage: string | null;
  coverImageAlt: string | null;
  gallery: Array<{ src: string; alt: string; caption?: string | null }>;
  highlights: string[];
  sectorDetails: {
    eyebrow: string;
    heading: string;
    description: string;
    verificationNote: string | null;
    infoCards: Array<{ label: string; value: string; detail: string | null }>;
    keyHighlights: Array<{ text: string }>;
  } | null;
  videos: PublicCmsVideo[];
  documents: PublicCmsDocument[];
}

interface PublicProjectsApiResponse {
  site: string;
  projects: PublicCmsProject[];
  archivedSlugs: string[];
}

interface PublicProjectDetailApiResponse {
  site: string;
  status: 'PUBLISHED' | 'ARCHIVED' | 'DRAFT_ONLY' | 'NOT_FOUND';
  project: PublicCmsProject | null;
}

function getBackendUrl(): string {
  return (process.env.CMS_BACKEND_URL || 'http://127.0.0.1:4000').replace(/\/+$/, '');
}

function resolvePublicMediaSrc(src: string): string {
  if (src.startsWith('/uploads/')) {
    return `/api/cms-media/${src.slice('/uploads/'.length)}`;
  }
  return src;
}

function mapCategory(raw: string): ProjectCategory {
  switch (raw) {
    case 'RESIDENTIAL':
      return 'Residential';
    case 'COMMERCIAL':
      return 'Commercial';
    case 'MIXED_USE':
      return 'Mixed-Use';
    case 'TOWNSHIP':
      return 'Township';
    case 'PLOTTED_DEVELOPMENT':
      return 'Plotted Development';
    default:
      return 'Residential';
  }
}

function mapStatus(lifecycleStatus: string, statusLabel: string | null): ProjectStatus {
  const validStatuses: ProjectStatus[] = [
    'Delivered',
    'Ongoing',
    'Open for Enquiry',
    'Launched — SKD Top Pick',
    'Upcoming Project',
  ];
  if (statusLabel && validStatuses.includes(statusLabel as ProjectStatus)) {
    return statusLabel as ProjectStatus;
  }
  switch (lifecycleStatus) {
    case 'DELIVERED':
    case 'SOLD_OUT':
      return 'Delivered';
    case 'ONGOING':
      return 'Ongoing';
    case 'OPEN_FOR_ENQUIRY':
      return 'Open for Enquiry';
    case 'LAUNCHED':
      return 'Launched — SKD Top Pick';
    case 'UPCOMING':
    default:
      return 'Upcoming Project';
  }
}

function mergeCmsIntoProject(
  cms: PublicCmsProject,
  fallback?: Project,
): Project {
  const mappedSectorDetails: ProjectSectorDetails | undefined = cms.sectorDetails
    ? {
        eyebrow: cms.sectorDetails.eyebrow || fallback?.sectorDetails?.eyebrow || '',
        heading: cms.sectorDetails.heading || fallback?.sectorDetails?.heading || '',
        description:
          cms.sectorDetails.description || fallback?.sectorDetails?.description || '',
        infoCards:
          cms.sectorDetails.infoCards.length > 0
            ? cms.sectorDetails.infoCards.map((card, idx) => ({
                label: card.label,
                value: card.value,
                icon:
                  fallback?.sectorDetails?.infoCards[idx]?.icon ??
                  ('building2' as ProjectSectorInfoCard['icon']),
              }))
            : (fallback?.sectorDetails?.infoCards ?? []),
        keyHighlightsHeading:
          fallback?.sectorDetails?.keyHighlightsHeading ?? 'Key Highlights',
        keyHighlights:
          cms.sectorDetails.keyHighlights.length > 0
            ? cms.sectorDetails.keyHighlights.map((k) => ({ text: k.text }))
            : (fallback?.sectorDetails?.keyHighlights ?? []),
        verificationNote:
          cms.sectorDetails.verificationNote ??
          fallback?.sectorDetails?.verificationNote,
      }
    : fallback?.sectorDetails;

  const cmsGallery =
    cms.gallery.length > 0
      ? cms.gallery.map((g) => ({
          src: resolvePublicMediaSrc(g.src),
          alt: g.alt,
        }))
      : (fallback?.gallery ?? []);

  return {
    id: fallback?.id ?? `cms-${cms.slug}`,
    slug: cms.slug,
    name: cms.name || fallback?.name || cms.slug,
    location: cms.location || fallback?.location || '',
    category: mapCategory(cms.category),
    status: mapStatus(cms.lifecycleStatus, cms.statusLabel),
    description: cms.description || fallback?.description || '',
    overview: cms.overview || fallback?.overview || cms.description || '',
    coverImage: cms.coverImage
      ? resolvePublicMediaSrc(cms.coverImage)
      : (fallback?.coverImage ?? '/images/projects/flagship-aurelia.svg'),
    gallery: cmsGallery,
    completionYear: cms.completionYear ?? fallback?.completionYear,
    highlights:
      cms.highlights.length > 0 ? cms.highlights : (fallback?.highlights ?? []),
    sectorDetails: mappedSectorDetails,
    featured: cms.isFeatured,
    flagship: cms.isFlagship,
    isHeroAlias: fallback?.isHeroAlias,
    hasDetailPage: true,
    aspectRatio: fallback?.aspectRatio ?? 'landscape',
  };
}

export async function fetchPublicCmsProjects(): Promise<PublicProjectsApiResponse> {
  'use cache';
  cacheTag('skd-empire-projects');
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });

  try {
    const res = await fetch(
      `${getBackendUrl()}/api/public/sites/skd-empire/projects`,
    );
    if (!res.ok) {
      return { site: 'skd-empire', projects: [], archivedSlugs: [] };
    }
    return (await res.json()) as PublicProjectsApiResponse;
  } catch {
    return { site: 'skd-empire', projects: [], archivedSlugs: [] };
  }
}

export async function fetchPublicCmsProjectBySlug(
  slug: string,
): Promise<PublicProjectDetailApiResponse | null> {
  'use cache';
  cacheTag('skd-empire-projects');
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });

  try {
    const res = await fetch(
      `${getBackendUrl()}/api/public/sites/skd-empire/projects/${encodeURIComponent(slug)}`,
    );
    if (!res.ok) {
      return null;
    }
    return (await res.json()) as PublicProjectDetailApiResponse;
  } catch {
    return null;
  }
}

export async function getMergedFlagshipResidences(): Promise<Project[]> {
  const { projects: cmsProjects, archivedSlugs } = await fetchPublicCmsProjects();
  const archivedSet = new Set(archivedSlugs);
  const cmsBySlug = new Map(cmsProjects.map((p) => [p.slug, p]));

  const mergedExisting = FLAGSHIP_RESIDENCES.filter(
    (p) => !archivedSet.has(p.slug),
  ).map((p) => {
    const cms = cmsBySlug.get(p.slug);
    return cms ? mergeCmsIntoProject(cms, p) : p;
  });

  const existingSlugs = new Set(ALL_PROJECT_ROUTES.map((p) => p.slug));
  const newFlagshipOrLaunched = cmsProjects
    .filter(
      (p) =>
        !existingSlugs.has(p.slug) &&
        (p.isFeatured || p.isFlagship || p.lifecycleStatus === 'LAUNCHED'),
    )
    .map((p) => mergeCmsIntoProject(p));

  return [...mergedExisting, ...newFlagshipOrLaunched];
}

export async function getMergedDeliveredPortfolioProjects(): Promise<Project[]> {
  const { projects: cmsProjects, archivedSlugs } = await fetchPublicCmsProjects();
  const archivedSet = new Set(archivedSlugs);
  const cmsBySlug = new Map(cmsProjects.map((p) => [p.slug, p]));

  const mergedExisting = DELIVERED_PORTFOLIO_PROJECTS.filter(
    (p) => !archivedSet.has(p.slug),
  ).map((p) => {
    const cms = cmsBySlug.get(p.slug);
    return cms ? mergeCmsIntoProject(cms, p) : p;
  });

  const existingSlugs = new Set(ALL_PROJECT_ROUTES.map((p) => p.slug));
  const newDelivered = cmsProjects
    .filter(
      (p) =>
        !existingSlugs.has(p.slug) &&
        (p.lifecycleStatus === 'DELIVERED' || p.lifecycleStatus === 'SOLD_OUT'),
    )
    .map((p) => mergeCmsIntoProject(p));

  return [...mergedExisting, ...newDelivered];
}

export async function getMergedDholeraProject(): Promise<{
  project: Project;
  cmsDocuments: PublicCmsDocument[];
}> {
  const res = await fetchPublicCmsProjectBySlug(DHOLERA_PROJECT.slug);
  if (res?.status === 'PUBLISHED' && res.project) {
    return {
      project: mergeCmsIntoProject(res.project, DHOLERA_PROJECT),
      cmsDocuments: res.project.documents.map((d) => ({
        ...d,
        documentUrl: resolvePublicMediaSrc(d.documentUrl),
      })),
    };
  }
  return { project: DHOLERA_PROJECT, cmsDocuments: [] };
}

export async function getMergedProjectBySlug(slug: string): Promise<{
  project: Project | null;
  cmsVideos: PublicCmsVideo[];
  cmsDocuments: PublicCmsDocument[];
}> {
  const canonicalSlug = slug === 'skd-anandvan' ? 'anandvan' : slug;
  const fallback = ALL_PROJECT_ROUTES.find((p) => p.slug === canonicalSlug);
  const cmsRes = await fetchPublicCmsProjectBySlug(canonicalSlug);

  if (cmsRes?.status === 'ARCHIVED') {
    return { project: null, cmsVideos: [], cmsDocuments: [] };
  }

  if (cmsRes?.status === 'PUBLISHED' && cmsRes.project) {
    return {
      project: mergeCmsIntoProject(cmsRes.project, fallback),
      cmsVideos: cmsRes.project.videos,
      cmsDocuments: cmsRes.project.documents.map((d) => ({
        ...d,
        documentUrl: resolvePublicMediaSrc(d.documentUrl),
      })),
    };
  }

  return {
    project: fallback ?? null,
    cmsVideos: [],
    cmsDocuments: [],
  };
}

const DUMMY_PROJECT_SLUGS = new Set([
  'the-aurelia-residences',
  'skd-veranda-heights',
  'empire-courtyard-villas',
  'project-one',
  'project-two',
  'project-three',
]);

export async function getMergedRelatedProjects(
  currentSlug: string,
  limit = 2,
): Promise<Project[]> {
  const canonicalCurrentSlug =
    currentSlug === 'skd-anandvan' ? 'anandvan' : currentSlug;
  const { projects: cmsProjects, archivedSlugs } = await fetchPublicCmsProjects();
  const archivedSet = new Set(archivedSlugs);
  const cmsBySlug = new Map(cmsProjects.map((p) => [p.slug, p]));
  const fallbackBySlug = new Map(
    [DHOLERA_PROJECT, ...FLAGSHIP_RESIDENCES, ...DELIVERED_PORTFOLIO_PROJECTS].map(
      (p) => [p.slug, p],
    ),
  );

  const isEligibleSlug = (slug: string, isHeroAlias?: boolean) =>
    slug !== canonicalCurrentSlug &&
    !isHeroAlias &&
    !DUMMY_PROJECT_SLUGS.has(slug) &&
    !archivedSet.has(slug);

  const candidates: Project[] = [];
  const seenSlugs = new Set<string>();

  const pushUnique = (project: Project) => {
    if (seenSlugs.has(project.slug)) return;
    seenSlugs.add(project.slug);
    candidates.push(project);
  };

  // 1. Prioritize Anandvan and published upcoming CMS projects
  const prioritizedCms = [...cmsProjects].sort((a, b) => {
    const rank = (p: PublicCmsProject) => {
      if (p.slug === 'anandvan') return 0;
      if (p.lifecycleStatus === 'UPCOMING') return 1;
      if (p.isFlagship || p.isFeatured) return 2;
      if (p.lifecycleStatus === 'LAUNCHED') return 3;
      return 4;
    };
    const rDiff = rank(a) - rank(b);
    if (rDiff !== 0) return rDiff;
    return a.sortOrder - b.sortOrder;
  });

  // On Anandvan's page, ensure Dholera is included alongside upcoming CMS projects
  if (
    canonicalCurrentSlug === 'anandvan' &&
    isEligibleSlug(DHOLERA_PROJECT.slug, DHOLERA_PROJECT.isHeroAlias)
  ) {
    const dholeraCms = cmsBySlug.get(DHOLERA_PROJECT.slug);
    pushUnique(
      dholeraCms
        ? mergeCmsIntoProject(dholeraCms, DHOLERA_PROJECT)
        : DHOLERA_PROJECT,
    );
  }

  for (const cms of prioritizedCms) {
    if (!isEligibleSlug(cms.slug)) continue;
    pushUnique(mergeCmsIntoProject(cms, fallbackBySlug.get(cms.slug)));
  }

  // 2. Include approved non-dummy fallback projects (excluding dummy PROJECTS)
  const isDeliveredPortfolio = DELIVERED_PORTFOLIO_PROJECTS.some(
    (p) => p.slug === canonicalCurrentSlug,
  );
  const approvedFallbacks = isDeliveredPortfolio
    ? [
        ...DELIVERED_PORTFOLIO_PROJECTS,
        ...FLAGSHIP_RESIDENCES,
        DHOLERA_PROJECT,
      ]
    : [...FLAGSHIP_RESIDENCES, DHOLERA_PROJECT, ...DELIVERED_PORTFOLIO_PROJECTS];

  for (const fallback of approvedFallbacks) {
    if (!isEligibleSlug(fallback.slug, fallback.isHeroAlias)) continue;
    const cms = cmsBySlug.get(fallback.slug);
    pushUnique(cms ? mergeCmsIntoProject(cms, fallback) : fallback);
  }

  return candidates.slice(0, limit);
}

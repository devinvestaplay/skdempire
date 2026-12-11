import { cacheLife, cacheTag } from 'next/cache';
import { DHOLERA_PROJECT } from '@/data/projects';
import { TEAM_MEMBERS } from '@/data/team';
import type { TeamMember } from '@/types';

const BACKEND_BASE_URL = (
  process.env.CMS_BACKEND_URL ||
  process.env.NEXT_PUBLIC_CMS_BACKEND_URL ||
  'http://127.0.0.1:4000'
).replace(/\/+$/, '');

export interface PublicPageSection {
  sectionKey: string;
  sectionType: string;
  title: string | null;
  subtitle: string | null;
  body: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  mediaId: string | null;
  mediaUrl: string | null;
  content: Record<string, unknown> | null;
  sortOrder: number;
  isVisible: boolean;
}

export interface PublicCmsPageResponse {
  pageKey: string;
  routePath: string;
  title: string;
  sections: Record<string, PublicPageSection>;
}

export interface HeroIntroContent {
  eyebrowText: string;
  headlineLine1: string;
  headlineLine2: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface DholeraSectionContent {
  eyebrowText: string;
  heading: string;
  description: string;
}

export interface TeamSectionContent {
  eyebrowText: string;
  heading: string;
  description: string;
  members: TeamMember[];
}

export interface LegalPageContent {
  eyebrowText: string;
  heading: string;
  introParagraph: string;
  blocks: Array<{ heading: string; body: string }>;
}

export const DEFAULT_HERO_INTRO: HeroIntroContent = {
  eyebrowText: 'SKD EMPIRE — ARCHITECTURAL DEVELOPMENTS',
  headlineLine1: 'Building Today.',
  headlineLine2: 'Shaping Tomorrow.',
  description:
    'Creating remarkable spaces and meaningful developments for generations to come.',
  ctaLabel: 'EXPLORE PROJECTS',
  ctaHref: '#projects',
};

export const DEFAULT_DHOLERA_SECTION: DholeraSectionContent = {
  eyebrowText: 'SKD EMPIRE · FLAGSHIP ONGOING DEVELOPMENT',
  heading: 'Discover the Dholera Vision',
  description: DHOLERA_PROJECT.description,
};

export const DEFAULT_TEAM_SECTION: TeamSectionContent = {
  eyebrowText: 'Leadership',
  heading: 'Our Team',
  description:
    'Guided by experienced leadership dedicated to architectural discipline, execution clarity, and long-term trust.',
  members: TEAM_MEMBERS,
};

export async function fetchPublicCmsPage(
  pageKey: string,
): Promise<PublicCmsPageResponse | null> {
  'use cache';
  cacheLife('minutes');
  cacheTag(`skd-empire-page-${pageKey}`);

  try {
    const res = await fetch(
      `${BACKEND_BASE_URL}/api/public/sites/skd-empire/pages/${encodeURIComponent(pageKey)}`,
      {
        headers: { Accept: 'application/json' },
      },
    );
    if (!res.ok) return null;
    return (await res.json()) as PublicCmsPageResponse;
  } catch {
    return null;
  }
}

export function mapHomeSections(
  sections?: Record<string, PublicPageSection> | null,
): {
  heroIntro: HeroIntroContent;
  dholeraSection: DholeraSectionContent;
  teamSection: TeamSectionContent;
} {
  const hero = sections?.hero_intro;
  const heroContent = hero?.content as { headlineLine2?: string } | null | undefined;
  const heroIntro: HeroIntroContent = {
    eyebrowText: hero?.subtitle ?? DEFAULT_HERO_INTRO.eyebrowText,
    headlineLine1: hero?.title ?? DEFAULT_HERO_INTRO.headlineLine1,
    headlineLine2:
      heroContent?.headlineLine2 ?? DEFAULT_HERO_INTRO.headlineLine2,
    description: hero?.body ?? DEFAULT_HERO_INTRO.description,
    ctaLabel: hero?.ctaLabel ?? DEFAULT_HERO_INTRO.ctaLabel,
    ctaHref: hero?.ctaHref ?? DEFAULT_HERO_INTRO.ctaHref,
  };

  const dholera = sections?.dholera_vision;
  const dholeraSection: DholeraSectionContent = {
    eyebrowText: dholera?.subtitle ?? DEFAULT_DHOLERA_SECTION.eyebrowText,
    heading: dholera?.title ?? DEFAULT_DHOLERA_SECTION.heading,
    description: dholera?.body ?? DEFAULT_DHOLERA_SECTION.description,
  };

  const team = sections?.leadership;
  const rawMembers = (team?.content as { members?: TeamMember[] } | null | undefined)
    ?.members;
  const teamSection: TeamSectionContent = {
    eyebrowText: team?.subtitle ?? DEFAULT_TEAM_SECTION.eyebrowText,
    heading: team?.title ?? DEFAULT_TEAM_SECTION.heading,
    description: team?.body ?? DEFAULT_TEAM_SECTION.description,
    members:
      Array.isArray(rawMembers) && rawMembers.length > 0
        ? rawMembers
        : DEFAULT_TEAM_SECTION.members,
  };

  return { heroIntro, dholeraSection, teamSection };
}

export async function getHomePageContent() {
  const page = await fetchPublicCmsPage('home');
  return mapHomeSections(page?.sections);
}

export async function getUpcomingProjectsHeaderContent() {
  const page = await fetchPublicCmsPage('upcoming-projects');
  const header = page?.sections?.header;
  return {
    eyebrowText: header?.subtitle ?? 'Featured Projects & Developments',
    heading: header?.title ?? 'Upcoming Projects',
    description:
      header?.body ??
      'Discover our featured residential, plotted and commercial developments.',
  };
}

export async function getLegalPageContent(
  pageKey: 'privacy-policy' | 'cookie-policy' | 'terms',
  fallback: LegalPageContent,
): Promise<LegalPageContent> {
  const page = await fetchPublicCmsPage(pageKey);
  const sec = page?.sections?.legal_content;
  if (!sec) return fallback;

  const rawBlocks = (
    sec.content as { blocks?: Array<{ heading: string; body: string }> } | null
  )?.blocks;

  return {
    eyebrowText: sec.subtitle ?? fallback.eyebrowText,
    heading: sec.title ?? fallback.heading,
    introParagraph: sec.body ?? fallback.introParagraph,
    blocks: Array.isArray(rawBlocks) ? rawBlocks : fallback.blocks,
  };
}

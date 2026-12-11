import type { MetadataRoute } from 'next';
import { ALL_PROJECT_ROUTES } from '@/data/projects';
import { fetchPublicCmsProjects } from '@/lib/cms/projects';
import { fetchPublicSeo, resolveProductionBaseUrl } from '@/lib/cms/seo';

const STATIC_PUBLIC_PAGES = [
  { pageKey: 'home', path: '/', priority: 1.0, changeFrequency: 'weekly' as const },
  {
    pageKey: 'upcoming-projects',
    path: '/upcoming-projects',
    priority: 0.9,
    changeFrequency: 'weekly' as const,
  },
  {
    pageKey: 'skd-dholera-smart-enclave',
    path: '/projects/skd-dholera-smart-enclave',
    priority: 0.9,
    changeFrequency: 'weekly' as const,
  },
  {
    pageKey: 'privacy-policy',
    path: '/privacy-policy',
    priority: 0.3,
    changeFrequency: 'yearly' as const,
  },
  {
    pageKey: 'cookie-policy',
    path: '/cookie-policy',
    priority: 0.3,
    changeFrequency: 'yearly' as const,
  },
  {
    pageKey: 'terms',
    path: '/terms',
    priority: 0.3,
    changeFrequency: 'yearly' as const,
  },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [seo, cmsResponse] = await Promise.all([
    fetchPublicSeo(),
    fetchPublicCmsProjects().catch(() => ({ projects: [], archivedSlugs: [] })),
  ]);
  const cmsProjects = cmsResponse.projects ?? [];
  const archivedSlugs = new Set(cmsResponse.archivedSlugs ?? []);

  const baseUrl = resolveProductionBaseUrl(seo.global.canonicalUrl);
  const entries: MetadataRoute.Sitemap = [];
  const seenUrls = new Set<string>();

  if (seo.global.noIndex) {
    return entries;
  }

  for (const page of STATIC_PUBLIC_PAGES) {
    const pageSeo = seo.pages[page.pageKey];
    if (pageSeo?.noIndex) continue;
    const url = `${baseUrl}${page.path === '/' ? '' : page.path}`;
    seenUrls.add(url);
    entries.push({
      url,
      lastModified: pageSeo?.updatedAt ? new Date(pageSeo.updatedAt) : new Date(),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    });
  }

  // Published, non-archived CMS projects
  const cmsBySlug = new Map(cmsProjects.map((p) => [p.slug, p]));
  for (const proj of cmsProjects) {
    const projSeo = seo.projects[proj.slug]?.seo;
    if (projSeo?.noIndex) continue;
    const url = `${baseUrl}/projects/${proj.slug}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    entries.push({
      url,
      lastModified: projSeo?.updatedAt
        ? new Date(projSeo.updatedAt)
        : proj.publishedAt
          ? new Date(proj.publishedAt)
          : new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }

  // Remaining hardcoded public project routes not already overridden/archived
  for (const hardcoded of ALL_PROJECT_ROUTES) {
    if (hardcoded.slug === 'skd-dholera-smart-enclave') continue;
    if (cmsBySlug.has(hardcoded.slug)) continue;
    if (archivedSlugs.has(hardcoded.slug)) continue;
    const projSeo = seo.projects[hardcoded.slug]?.seo;
    if (projSeo?.noIndex) continue;
    const url = `${baseUrl}/projects/${hardcoded.slug}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    entries.push({
      url,
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  return entries;
}

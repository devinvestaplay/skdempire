import type { MetadataRoute } from 'next';
import { fetchPublicSeo, resolveProductionBaseUrl } from '@/lib/cms/seo';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await fetchPublicSeo();
  const baseUrl = resolveProductionBaseUrl(seo.global.canonicalUrl);

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/admin/', '/api/enquiries/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

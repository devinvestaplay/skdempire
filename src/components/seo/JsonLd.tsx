export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const safeJson = JSON.stringify(data).replace(/</g, '\\u003c');
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}

export function buildOrganizationAndWebsiteJsonLd(options: {
  baseUrl: string;
  siteName: string;
  description: string;
  logoUrl?: string;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: options.siteName,
        url: options.baseUrl,
        description: options.description,
        ...(options.logoUrl ? { logo: options.logoUrl } : {}),
      },
      {
        '@type': 'WebSite',
        name: options.siteName,
        url: options.baseUrl,
      },
    ],
  };
}

export function buildProjectStructuredData(options: {
  baseUrl: string;
  name: string;
  slug: string;
  description: string;
  location?: string | null;
  imageUrl?: string | null;
}): Record<string, unknown> {
  const projectUrl = `${options.baseUrl}/projects/${options.slug}`;
  const absoluteImage =
    options.imageUrl &&
    (options.imageUrl.startsWith('http://') ||
      options.imageUrl.startsWith('https://'))
      ? options.imageUrl
      : options.imageUrl
        ? `${options.baseUrl}${options.imageUrl.startsWith('/') ? '' : '/'}${options.imageUrl}`
        : undefined;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: options.baseUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: options.name,
            item: projectUrl,
          },
        ],
      },
      {
        '@type': 'RealEstateListing',
        name: options.name,
        description: options.description,
        url: projectUrl,
        ...(absoluteImage ? { image: absoluteImage } : {}),
        ...(options.location
          ? {
              address: {
                '@type': 'PostalAddress',
                addressLocality: options.location,
                addressCountry: 'IN',
              },
            }
          : {}),
      },
    ],
  };
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { Container } from '@/components/ui/Container';
import { HeroSection } from '@/components/sections/HeroSection';
import { DholeraProjectSection } from '@/components/sections/DholeraProjectSection';
import { TeamSection } from '@/components/sections/TeamSection';
import {
  mapHomeSections,
  type PublicPageSection,
} from '@/lib/cms/pages';

export const metadata: Metadata = {
  title: 'Admin Draft Preview',
  robots: { index: false, follow: false },
};

const BACKEND_BASE_URL = (
  process.env.CMS_BACKEND_URL ||
  process.env.NEXT_PUBLIC_CMS_BACKEND_URL ||
  'http://127.0.0.1:4000'
).replace(/\/+$/, '');

interface PreviewPayload {
  pageKey: string;
  routePath: string;
  title: string;
  isPreview: boolean;
  sections: Record<string, PublicPageSection>;
}

export default async function AdminPageDraftPreview({
  params,
}: {
  params: Promise<{ pageKey: string }>;
}) {
  const { pageKey } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get('skd_access_token')?.value;

  const res = await fetch(
    `${BACKEND_BASE_URL}/api/admin/pages/${encodeURIComponent(pageKey)}/preview`,
    {
      headers: {
        'X-Site-Key': 'skd-empire',
        ...(token ? { Cookie: `skd_access_token=${token}` } : {}),
      },
      cache: 'no-store',
    },
  );

  if (!res.ok) {
    notFound();
  }

  const preview = (await res.json()) as PreviewPayload;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5C996] bg-[#FDF7EC] px-4 py-3 text-xs text-[#8A6E42]">
        <span>
          <strong>Admin Draft Preview:</strong> {preview.title} ({preview.routePath}) — Draft content is never exposed to public caches.
        </span>
        <Link
          href="/admin/pages"
          className="font-semibold text-[#0D1F38] underline"
        >
          Back to Pages Management
        </Link>
      </div>

      {preview.pageKey === 'home' ? (
        (() => {
          const { heroIntro, dholeraSection, teamSection } = mapHomeSections(
            preview.sections,
          );
          return (
            <div className="overflow-hidden rounded-2xl border border-[#E5DED2]">
              <HeroSection heroIntro={heroIntro} />
              <DholeraProjectSection content={dholeraSection} />
              <TeamSection content={teamSection} />
            </div>
          );
        })()
      ) : preview.pageKey === 'upcoming-projects' ? (
        <section className="rounded-2xl border border-[#E5DED2] bg-[#FAF8F3] p-8">
          <Container>
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#B79A6B]">
              {preview.sections.header?.subtitle}
            </p>
            <h1 className="mt-3 font-editorial text-4xl text-[#102A4C]">
              {preview.sections.header?.title}
            </h1>
            <p className="mt-4 max-w-2xl text-sm text-[#777168]">
              {preview.sections.header?.body}
            </p>
          </Container>
        </section>
      ) : (
        <section className="rounded-2xl border border-[#E5DED2] bg-bg-primary p-8">
          <Container className="max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-gold">
              {preview.sections.legal_content?.subtitle || 'Legal'}
            </p>
            <h1 className="mt-3 font-editorial text-4xl text-text-primary">
              {preview.sections.legal_content?.title || preview.title}
            </h1>
            <p className="mt-6 text-base leading-relaxed text-text-secondary">
              {preview.sections.legal_content?.body}
            </p>
            <div className="mt-8 space-y-6 text-base leading-relaxed text-text-secondary">
              {(
                (
                  preview.sections.legal_content?.content as
                    | { blocks?: Array<{ heading: string; body: string }> }
                    | null
                )?.blocks ?? []
              ).map((b, idx) => (
                <section key={`${b.heading}-${idx}`}>
                  <h2 className="font-serif text-2xl text-text-primary">
                    {b.heading}
                  </h2>
                  <p className="mt-2">{b.body}</p>
                </section>
              ))}
            </div>
          </Container>
        </section>
      )}
    </div>
  );
}

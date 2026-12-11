import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { DevelopmentBrochures } from "@/components/projects/DevelopmentBrochures";
import { ProjectSectorDetails } from "@/components/projects/ProjectSectorDetails";
import { ALL_PROJECT_ROUTES } from "@/data/projects";
import {
  getMergedProjectBySlug,
  getMergedRelatedProjects,
} from "@/lib/cms/projects";
import {
  JsonLd,
  buildProjectStructuredData,
} from "@/components/seo/JsonLd";
import {
  buildProjectMetadata,
  fetchPublicSeo,
  resolveProductionBaseUrl,
} from "@/lib/cms/seo";

export function generateStaticParams() {
  return ALL_PROJECT_ROUTES.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { project } = await getMergedProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  return buildProjectMetadata(slug, {
    name: project.name,
    description: project.description,
    location: project.location,
    coverImage: project.coverImage,
  });
}

function ProjectDetailFallback() {
  return (
    <article className="bg-bg-primary pt-24 pb-16 md:pt-36 md:pb-32">
      <Container>
        <div className="h-6 w-36 bg-bg-warm" />
        <div className="mt-8 border-b border-border-subtle pb-10">
          <div className="h-10 w-2/3 bg-bg-warm" />
        </div>
        <div className="mt-10 aspect-[16/9] w-full bg-bg-warm" />
      </Container>
    </article>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProjectDetailFallback />}>
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { project, cmsDocuments } = await getMergedProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const relatedProjects = await getMergedRelatedProjects(project.slug, 2);
  const seo = await fetchPublicSeo();
  const baseUrl = resolveProductionBaseUrl(seo.global.canonicalUrl);

  return (
    <article className="bg-bg-primary pt-24 pb-16 md:pt-36 md:pb-32">
      <JsonLd
        data={buildProjectStructuredData({
          baseUrl,
          name: project.name,
          slug: project.slug,
          description: project.description,
          location: project.location,
          imageUrl: project.coverImage,
        })}
      />
      <Container>
        {/* Back Link */}
        <Link
          href="/#projects"
          className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-text-secondary transition-colors hover:text-text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Projects</span>
        </Link>

        {/* Header: Name, Location, Status */}
        <header className="mt-6 border-b border-border-subtle pb-8 md:mt-8 md:pb-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="border border-border-subtle bg-bg-secondary px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-text-primary">
              {project.status}
            </span>
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
              {project.category}
            </span>
          </div>

          <h1 className="mt-4 font-editorial text-[length:var(--font-h1)] font-normal leading-[1.08] tracking-[-0.015em] text-text-primary break-words">
            {project.name}
          </h1>

          <p className="mt-4 inline-flex items-center gap-2 text-sm uppercase tracking-[0.16em] text-text-secondary">
            <MapPin className="h-4 w-4 text-accent-gold" />
            <span>{project.location}</span>
          </p>
        </header>

        {/* 1. Project Hero Image */}
        <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden bg-bg-warm">
          <Image
            src={project.coverImage}
            alt={`${project.name} — ${project.location}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 90vw"
            className="object-cover"
          />
        </div>

        {/* 3, 4, 6, 7, 8: Overview, Highlights, Development Details & Enquiry CTA */}
        <section className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Overview & Highlights */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-gold">
              Project Overview
            </p>
            <p className="mt-4 font-editorial text-2xl leading-relaxed text-text-primary sm:text-3xl">
              {project.description}
            </p>
            <p className="mt-6 text-base leading-relaxed text-text-secondary">
              {project.overview}
            </p>

            <div className="mt-12 border-t border-border-subtle pt-10">
              <h2 className="text-xs font-medium uppercase tracking-[0.22em] text-accent-gold">
                Key Highlights
              </h2>
              <ul className="mt-6 space-y-4">
                {project.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-3 text-base text-text-primary"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-accent-gold"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Development Details Sidebar */}
          <aside className="lg:col-span-5">
            <div className="border border-border-subtle bg-bg-secondary p-8 sm:p-10">
              <h2 className="text-xs font-medium uppercase tracking-[0.22em] text-accent-gold">
                Development Details
              </h2>

              <dl className="mt-6 divide-y divide-border-subtle text-sm">
                <div className="flex justify-between gap-4 py-4">
                  <dt className="text-text-secondary">Project Status</dt>
                  <dd className="font-medium text-text-primary">
                    {project.status}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-4">
                  <dt className="text-text-secondary">Development Type</dt>
                  <dd className="font-medium text-text-primary">
                    {project.category}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-4">
                  <dt className="text-text-secondary">Location</dt>
                  <dd className="text-right font-medium text-text-primary">
                    {project.location}
                  </dd>
                </div>
                {project.completionYear && (
                  <div className="flex justify-between gap-4 py-4">
                    <dt className="text-text-secondary">Timeline</dt>
                    <dd className="font-medium text-text-primary">
                      {project.completionYear}
                    </dd>
                  </div>
                )}
              </dl>

              <p className="mt-6 text-xs leading-relaxed text-text-secondary">
                Placeholder note: Detailed architectural dossiers and
                availability inquiries are shared upon direct consultation.
              </p>

              <DevelopmentBrochures
                documents={cmsDocuments}
                projectName={project.name}
                projectSlug={project.slug}
              />

              <div className="mt-8">
                <Button
                  href="/#footer"
                  variant="primary"
                  size="lg"
                  className="w-full"
                >
                  <span>Enquire About This Project</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </aside>
        </section>

        {project.sectorDetails && (
          <ProjectSectorDetails details={project.sectorDetails} />
        )}

        {/* 5. Image Gallery */}
        {project.gallery.length > 0 && (
          <section
            className={
              project.sectorDetails
                ? "mt-10 border-t border-border-subtle pt-8 md:mt-14 md:pt-12"
                : "mt-20 border-t border-border-subtle pt-14"
            }
          >
            <h2 className="text-xs font-medium uppercase tracking-[0.22em] text-accent-gold">
              Architectural Gallery
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
              {project.gallery.map((item, idx) => (
                <div
                  key={`${item.src}-${idx}`}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-bg-warm"
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 48vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 9. Related Projects */}
        {relatedProjects.length > 0 && (
          <section className="mt-24 border-t border-border-subtle pt-16">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-gold">
                  Continue Exploring
                </p>
                <h2 className="mt-2 font-editorial text-3xl font-normal text-text-primary sm:text-4xl">
                  Related Developments
                </h2>
              </div>
              <Link
                href="/#projects"
                className="text-xs font-medium uppercase tracking-[0.18em] text-text-primary transition-colors hover:text-accent-gold"
              >
                View All Projects
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2">
              {relatedProjects.map((related) => (
                <ProjectCard key={related.id} project={related} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </article>
  );
}

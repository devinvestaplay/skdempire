import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { DevelopmentBrochures } from "@/components/projects/DevelopmentBrochures";
import { DholeraDetailHero } from "@/components/projects/DholeraDetailHero";
import { GrowthDriversSection } from "@/components/projects/GrowthDriversSection";
import { DholeraTimelineSection } from "@/components/projects/DholeraTimelineSection";
import { InteractiveActivationArea } from "@/components/projects/activation-area/InteractiveActivationArea";
import {
  getMergedDholeraProject,
  getMergedRelatedProjects,
} from "@/lib/cms/projects";
import {
  JsonLd,
  buildProjectStructuredData,
} from "@/components/seo/JsonLd";
import {
  buildPageMetadata,
  fetchPublicSeo,
  resolveProductionBaseUrl,
} from "@/lib/cms/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("skd-dholera-smart-enclave", {
    routePath: "/projects/skd-dholera-smart-enclave",
    title: "SKD Dholera Smart Enclave | SKD Empire",
    description:
      "Explore SKD Dholera Smart Enclave and discover Dholera SIR planning, infrastructure, connectivity, and regional development highlights.",
    absoluteTitle: true,
  });
}

export default async function DholeraSmartEnclavePage() {
  const [{ project, cmsDocuments }, seo] = await Promise.all([
    getMergedDholeraProject(),
    fetchPublicSeo(),
  ]);
  const relatedProjects = await getMergedRelatedProjects(project.slug, 2);
  const baseUrl = resolveProductionBaseUrl(seo.global.canonicalUrl);

  return (
    <article className="bg-bg-primary">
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
      {/* Redesigned Panoramic Hero Section */}
      <DholeraDetailHero />

      {/* Activation Area Masterplan & Development Overview */}
      <div
        id="activation-area-masterplan"
        className="relative z-30 scroll-mt-28 bg-[#FAF8F3] pt-8 pb-16 shadow-[0_-8px_28px_rgba(41,43,41,0.08)] md:pt-12 md:pb-24"
      >
        <Container>
          <section className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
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
        </Container>
      </div>

      {/* NEW — Growth Drivers: Why Dholera, and Why Now? */}
      <GrowthDriversSection />

      {/* NEW — Dholera SIR Timeline */}
      <DholeraTimelineSection />

      {/* NEW — Interactive Dholera SIR Activation Area */}
      <InteractiveActivationArea />

      {/* Remaining Sections: Architectural Gallery & Related Developments */}
      <div className="py-12 md:py-16">
        <Container>
          {/* Architectural Gallery */}
          {project.gallery.length > 0 && (
            <section>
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

          {/* Related Projects */}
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
      </div>

    </article>
  );
}

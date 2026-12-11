import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { getMergedFlagshipResidences } from "@/lib/cms/projects";
import { getUpcomingProjectsHeaderContent } from "@/lib/cms/pages";
import { buildPageMetadata } from "@/lib/cms/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("upcoming-projects", {
    routePath: "/upcoming-projects",
    title: "Upcoming Projects",
    description:
      "Explore SKD Empire projects, including SKD Anandvan, YEIDA plots and the Noida Commercial Tower design proposal.",
  });
}

export default async function UpcomingProjectsPage() {
  const [residences, headerContent] = await Promise.all([
    getMergedFlagshipResidences(),
    getUpcomingProjectsHeaderContent(),
  ]);
  const [anandvan, ...moreProjects] = residences;

  if (!anandvan) {
    return null;
  }
  return (
    <div className="bg-[#FAF8F3] pb-20 pt-32 md:pb-28 md:pt-40">
      <Container>
        <header className="mb-10 border-b border-[#E5DED2] pb-7 md:mb-14 md:pb-10">
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#B79A6B]">
            {headerContent.eyebrowText}
          </p>
          <h1 className="mt-3 font-editorial text-4xl font-normal tracking-[-0.02em] text-[#102A4C] sm:text-5xl lg:text-6xl">
            {headerContent.heading}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#777168] sm:text-base">
            {headerContent.description}
          </p>
        </header>

        <article className="overflow-hidden rounded-[12px] border border-[#E5DED2] bg-white shadow-[0_16px_46px_-18px_rgba(16,42,76,0.18)]">
          <Link
            href={`/projects/${anandvan.slug}`}
            aria-label={`View ${anandvan.name} project details`}
            className="group relative block aspect-[16/9] overflow-hidden bg-[#F1ECE3] lg:aspect-[2/1]"
          >
            <Image
              src={anandvan.coverImage}
              alt={`${anandvan.name}, a premium plotted township in ${anandvan.location}`}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 90vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
            />
            <span className="absolute left-4 top-4 rounded-full border border-[#E5DED2] bg-[#FAF8F3]/95 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#102A4C] sm:left-7 sm:top-7">
              {anandvan.status}
            </span>
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-[#102A4C] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors duration-300 group-hover:bg-[#B79A6B] group-hover:text-[#102A4C] sm:bottom-7 sm:right-7">
              Explore Project
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </span>
          </Link>

          <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:p-10">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#B79A6B]">
                SKD Empire · Premium Residential Plotted Township
              </p>
              <h2 className="mt-3 font-editorial text-3xl font-normal text-[#102A4C] sm:text-4xl">
                {anandvan.name}
              </h2>
              <p className="mt-3 inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#777168] sm:text-sm">
                <MapPin aria-hidden="true" className="h-4 w-4 text-[#B79A6B]" />
                {anandvan.location}
              </p>
              <p className="mt-6 text-sm leading-relaxed text-[#55524D] sm:text-base">
                {anandvan.overview}
              </p>

              <h3 className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-[#102A4C]">
                Township Amenities
              </h3>
              <ul className="mt-4 grid grid-cols-1 gap-2 text-sm text-[#55524D] sm:grid-cols-2">
                {[
                  "Clubhouse",
                  "Swimming pool",
                  "Gymnasium",
                  "Temple",
                  "Children's play area",
                  "Central park",
                  "Yoga and meditation",
                  "Gated entrance",
                  "24/7 security",
                ].map((amenity) => (
                  <li key={amenity} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B79A6B]"
                    />
                    {amenity}
                  </li>
                ))}
              </ul>
            </div>

            <dl className="grid grid-cols-2 content-start gap-3 sm:gap-4">
              {[
                ["Land Area", "21.16 acres"],
                ["Plot Sizes", "150 / 200 / 250 sq. yd."],
                ["Expressway", "0.9 km away"],
                ["Road Features", "60 ft entry · 40 ft avenue"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-[8px] border border-[#E5DED2] bg-[#FAF8F3] p-4 sm:p-5"
                >
                  <dt className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#777168]">
                    {label}
                  </dt>
                  <dd className="mt-2 font-editorial text-lg leading-snug text-[#102A4C] sm:text-xl">
                    {value}
                  </dd>
                </div>
              ))}
              <div className="col-span-2 mt-2">
                <Link
                  href={`/projects/${anandvan.slug}`}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#102A4C] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#B79A6B] hover:text-[#102A4C] sm:w-auto"
                >
                  View SKD Anandvan Details
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </dl>
          </div>
        </article>

        <section
          aria-labelledby="more-projects-heading"
          className="mt-16 border-t border-[#E5DED2] pt-10 md:mt-20 md:pt-14"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#B79A6B]">
                Explore More
              </p>
              <h2
                id="more-projects-heading"
                className="mt-2 font-editorial text-3xl font-normal text-[#102A4C] sm:text-4xl"
              >
                More Featured Projects
              </h2>
            </div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#777168]">
              {moreProjects.length} more developments
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
            {moreProjects.map((project) => (
              <article
                key={project.id}
                className="group overflow-hidden rounded-[10px] border border-[#E5DED2] bg-white shadow-[0_12px_34px_-18px_rgba(16,42,76,0.2)]"
              >
                <Link
                  href={`/projects/${project.slug}`}
                  className="relative block aspect-[16/10] overflow-hidden bg-[#F1ECE3]"
                >
                  <Image
                    src={project.coverImage}
                    alt={`${project.name} — ${project.location}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-4 top-4 rounded-full border border-[#E5DED2] bg-[#FAF8F3]/95 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#102A4C]">
                    {project.status}
                  </span>
                </Link>
                <div className="p-5 sm:p-7">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#B79A6B]">
                    {project.id === "yeida-authority-residential-plots"
                      ? "SKD Propworld · Plotted Development"
                      : "SKD Propworld · Commercial · Façade Design"}
                  </p>
                  <h3 className="mt-2 font-editorial text-2xl font-normal text-[#102A4C] sm:text-3xl">
                    {project.name}
                  </h3>
                  <p className="mt-2 inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-[#777168]">
                    <MapPin
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-[#B79A6B]"
                    />
                    {project.location}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#55524D]">
                    {project.description}
                  </p>
                  {project.id === "yeida-authority-residential-plots" && (
                    <p className="mt-3 font-editorial text-xl text-[#102A4C]">
                      Starting ₹1.9 crore*
                    </p>
                  )}
                  {project.id === "noida-commercial-tower-design" && (
                    <p className="mt-3 text-xs uppercase tracking-[0.12em] text-[#777168]">
                      Chhabra Architects · Proposal dated 4 November 2026
                    </p>
                  )}
                  <Link
                    href={`/projects/${project.slug}`}
                    className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#102A4C] px-5 py-3 text-xs font-medium uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#B79A6B] hover:text-[#102A4C]"
                  >
                    Explore Project
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </Container>
    </div>
  );
}

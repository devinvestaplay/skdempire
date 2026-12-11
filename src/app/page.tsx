import type { Metadata } from "next";
import { Suspense } from "react";
import { HeroSection } from "@/components/sections/HeroSection";
import { DholeraProjectSection } from "@/components/sections/DholeraProjectSection";
import { FlagshipProjectSection } from "@/components/sections/FlagshipProjectSection";
import { DeliveredProjectsSection } from "@/components/sections/DeliveredProjectsSection";
import { TeamSection } from "@/components/sections/TeamSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import {
  JsonLd,
  buildOrganizationAndWebsiteJsonLd,
} from "@/components/seo/JsonLd";
import {
  buildPageMetadata,
  fetchPublicSeo,
  resolveProductionBaseUrl,
} from "@/lib/cms/seo";
import { getHomePageContent } from "@/lib/cms/pages";
import { getMergedFlagshipResidences } from "@/lib/cms/projects";
import type { HeroProject } from "@/data/heroProjects";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("home", {
    routePath: "/",
    title: "SKD Empire | Luxury Real Estate & Architectural Developments",
    description:
      "SKD Empire is an Indian real estate development company creating remarkable architectural spaces, landmark residential developments, and visionary urban communities.",
    absoluteTitle: true,
  });
}

async function HomeStructuredData() {
  const seo = await fetchPublicSeo();
  const baseUrl = resolveProductionBaseUrl(seo.global.canonicalUrl);
  return (
    <JsonLd
      data={buildOrganizationAndWebsiteJsonLd({
        baseUrl,
        siteName: seo.global.siteName || "SKD Empire",
        description:
          seo.global.description ||
          "SKD Empire is an Indian real estate development company creating remarkable architectural spaces, landmark residential developments, and visionary urban communities.",
      })}
    />
  );
}

const HERO_POSITIONS: HeroProject["position"][] = ["left", "center", "right"];

export default async function HomePage() {
  const [{ heroIntro, dholeraSection, teamSection }, flagshipResidences] =
    await Promise.all([getHomePageContent(), getMergedFlagshipResidences()]);

  const heroProjects: HeroProject[] = flagshipResidences
    .slice(0, 3)
    .map((project, index, arr) => ({
      id: project.id,
      indexLabel: `${String(index + 1).padStart(2, "0")} / ${String(arr.length).padStart(2, "0")}`,
      eyebrow: project.status || project.category,
      name: project.name,
      location: project.location,
      description: project.description,
      status: project.status,
      slug: project.slug,
      position: HERO_POSITIONS[index] ?? "right",
    }));

  return (
    <>
      <Suspense fallback={null}>
        <HomeStructuredData />
      </Suspense>
      <HeroSection heroIntro={heroIntro} projects={heroProjects} />
      <DholeraProjectSection content={dholeraSection} />
      <Suspense fallback={null}>
        <FlagshipProjectSection />
      </Suspense>
      <Suspense fallback={null}>
        <DeliveredProjectsSection />
      </Suspense>
      <TeamSection content={teamSection} />
      <Suspense fallback={null}>
        <TestimonialsSection />
      </Suspense>
    </>
  );
}

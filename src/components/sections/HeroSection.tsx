"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { HERO_PROJECTS, type HeroProject } from "@/data/heroProjects";
import { useHeroScrollAnimation } from "@/hooks/useHeroScrollAnimation";
import { HeroBackgroundVideo } from "@/components/hero/HeroBackgroundVideo";
import { HeroIntro } from "@/components/hero/HeroIntro";
import { HeroProjectCard } from "@/components/hero/HeroProjectCard";
import { HeroProgressIndicator } from "@/components/hero/HeroProgressIndicator";
import { Container } from "@/components/ui/Container";
import type { HeroIntroContent } from "@/components/hero/HeroIntro";

export function HeroSection({
  heroIntro,
  projects = HERO_PROJECTS,
}: {
  heroIntro?: HeroIntroContent;
  projects?: HeroProject[];
} = {}) {
  const heroProjects = projects.slice(0, 3);
  const heroRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const { activeIndex, prefersReducedMotion } = useHeroScrollAnimation({
    heroRef,
    introRef,
    progressRef,
    cardRefs,
  });

  if (prefersReducedMotion) {
    return (
      <section
        id="hero"
        aria-label="SKD Empire Hero"
        className="relative min-h-[100svh] w-full overflow-hidden bg-bg-dark text-text-on-dark"
      >
        <HeroBackgroundVideo />
        <div className="relative z-30 pt-32 pb-20">
          <HeroIntro content={heroIntro} />
          <Container className="mt-12">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {heroProjects.map((project) => (
                <div
                  key={project.id}
                  className="relative rounded-[8px] border border-[#E5DED2] bg-[#FAF8F3] p-7 text-[#292B29] shadow-[0_20px_50px_-12px_rgba(41,43,41,0.18)]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] bg-[#B79A6B]"
                  />
                  <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em]">
                    <span className="text-[#B79A6B]">{project.eyebrow}</span>
                    <span className="text-[#292B29]">
                      {project.indexLabel}
                    </span>
                  </div>
                  <h2 className="mt-4 font-editorial text-2xl text-[#292B29]">
                    {project.name}
                  </h2>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#777168]">
                    <MapPin className="h-3.5 w-3.5 text-[#B79A6B]" />
                    <span>{project.location}</span>
                  </p>
                  <p className="mt-3 line-clamp-2 text-sm text-[#777168]">
                    {project.description}
                  </p>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="mt-5 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#292B29] hover:text-[#B79A6B]"
                  >
                    <span>Explore Project</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#B79A6B]" />
                  </Link>
                </div>
              ))}
            </div>
          </Container>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="SKD Empire Hero"
      className="relative h-[540vh] w-full bg-bg-dark text-text-on-dark"
    >
      {/* Sticky Full-Viewport Stage (no GSAP DOM pin-spacer reparenting) */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Layer 1 & 2: Stationary Continuous Background Video + Lightweight Contrast Gradient */}
        <HeroBackgroundVideo />

        {/* Layer 4: Initial Hero Introduction */}
        <HeroIntro introRef={introRef} content={heroIntro} />

        {/* Layer 5: Sequential Delivered Project Panels */}
        {heroProjects.map((project, index) => (
          <HeroProjectCard
            key={project.id}
            project={project}
            isActive={activeIndex === index}
            cardRef={(el) => {
              cardRefs.current[index] = el;
            }}
          />
        ))}

        {/* Layer 6: Minimal Scroll Progress Indicator */}
        <HeroProgressIndicator
          activeIndex={activeIndex}
          total={heroProjects.length}
          progressRef={progressRef}
        />
      </div>
    </section>
  );
}

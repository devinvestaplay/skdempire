"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Project } from "@/types";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface DeliveredProjectsGridProps {
  projects: Project[];
}

const ALL_CATEGORY = "All Projects";
const FILTER_CATEGORIES = [
  ALL_CATEGORY,
  "Residential",
  "Plotted Development",
  "Commercial",
] as const;

export function DeliveredProjectsGrid({ projects }: DeliveredProjectsGridProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<string>(ALL_CATEGORY);
  const gridRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  const categories = useMemo(() => {
    const projectCategories = projects.map((p) => p.category);
    return Array.from(new Set([...FILTER_CATEGORIES, ...projectCategories]));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === ALL_CATEGORY) return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  // Initial scroll-triggered stagger entrance (runs once)
  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl || prefersReducedMotion) return;

    const cards = gridEl.querySelectorAll("[data-portfolio-card]");
    if (cards.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 35 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: gridEl,
            start: "top 82%",
            once: true,
            onEnter: () => {
              hasAnimatedRef.current = true;
            },
          },
        }
      );
    }, gridRef);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  // Smooth transition when switching filter tabs after initial entrance
  useEffect(() => {
    if (!hasAnimatedRef.current || prefersReducedMotion) return;
    const gridEl = gridRef.current;
    if (!gridEl) return;

    const cards = gridEl.querySelectorAll("[data-portfolio-card]");
    if (cards.length === 0) return;

    gsap.fromTo(
      cards,
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform",
        overwrite: "auto",
      }
    );
  }, [activeCategory, prefersReducedMotion]);

  return (
    <>
      {/* Centered Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter delivered projects by category"
        className="mt-8 flex flex-wrap items-center justify-center gap-3"
      >
        {categories.map((category) => {
          const isSelected = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveCategory(category)}
              className={cn(
                "min-h-[44px] rounded-full border px-4 py-2 font-sans text-[clamp(0.6875rem,0.85vw,0.75rem)] font-medium uppercase tracking-[0.14em] transition-colors duration-300 cursor-pointer sm:px-5 sm:py-2.5 sm:tracking-[0.16em]",
                isSelected
                  ? "border-[#292B29] bg-[#292B29] text-[#FFFFFF]"
                  : "border-[#E5DED2] bg-[#FFFFFF] text-[#292B29] hover:border-[#B79A6B] hover:text-[#B79A6B]"
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Responsive Three-Column Project Grid */}
      <div
        ref={gridRef}
        className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
      >
        {filteredProjects.length > 0 ? (
          filteredProjects.map((project) => (
            <div key={project.id} data-portfolio-card className="h-full">
              <ProjectCard project={project} />
            </div>
          ))
        ) : (
          <div className="col-span-full rounded-[12px] border border-[#E5DED2] bg-[#FFFFFF] px-6 py-12 text-center shadow-[0_10px_30px_-12px_rgba(41,43,41,0.08)]">
            <p className="font-editorial text-2xl font-normal text-[#292B29]">
              No delivered {activeCategory.toLowerCase()} developments listed
            </p>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#777168]">
              Our current completed portfolio features residential and plotted developments across the YEIDA region. Select All Projects to view all six developments.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

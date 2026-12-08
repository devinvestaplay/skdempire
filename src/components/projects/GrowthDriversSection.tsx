"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GROWTH_DRIVERS } from "@/data/growthDriversData";
import { GrowthDriverCard } from "@/components/projects/GrowthDriverCard";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function GrowthDriversSection() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const sectionEl = sectionRef.current;
    const headerEl = headerRef.current;
    const gridEl = gridRef.current;

    if (!sectionEl || !headerEl || !gridEl) return;

    const cards = gridEl.querySelectorAll("[data-growth-card]");
    const illustrations = gridEl.querySelectorAll("[data-growth-illustration]");

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerEl,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionEl,
            start: "top 80%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        cards,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.12,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: gridEl,
            start: "top 82%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        illustrations,
        { scale: 0.94 },
        {
          scale: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: gridEl,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="growth-drivers"
      aria-labelledby="growth-drivers-heading"
      className="border-t border-[#E5DED2] bg-[#FAF8F3] px-5 py-[40px] sm:px-6 md:px-10 md:py-[64px]"
    >
      <div className="mx-auto w-full max-w-[1280px]">
        {/* Section Header */}
        <div ref={headerRef} className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#B79A6B] sm:text-xs">
            DHOLERA DEVELOPMENT VISION
          </p>
          <h2
            id="growth-drivers-heading"
            className="mt-2.5 font-editorial text-[32px] font-normal leading-[1.1] tracking-[-0.015em] text-[#203756] sm:text-[38px] md:text-[48px]"
          >
            Growth Drivers: Why Dholera, and Why Now?
          </h2>
          <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#B79A6B] sm:text-xs">
            ROADS, AIRPORT, INDUSTRY &amp; JOBS ARE ALL ARRIVING TOGETHER
          </p>
        </div>

        {/* 9-Card Grid (3 cols desktop, 2 cols tablet, 1 col mobile) */}
        <div
          ref={gridRef}
          className="mt-[24px] grid grid-cols-1 gap-[20px] md:mt-[36px] md:grid-cols-2 lg:grid-cols-3 lg:gap-[24px]"
        >
          {GROWTH_DRIVERS.map((item) => (
            <GrowthDriverCard key={item.id} item={item} />
          ))}
        </div>

        {/* Reference Disclaimer */}
        <p className="mt-6 text-center text-[11px] leading-relaxed text-[#777168]">
          Note: Regional infrastructure details reflect Dholera SIR reference
          announcements and planned public developments, and should be verified
          against current official sources.
        </p>
      </div>
    </section>
  );
}

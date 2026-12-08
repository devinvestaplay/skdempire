"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Building2,
  CheckCircle2,
  IndianRupee,
  Plane,
  Route,
  Ruler,
  Zap,
} from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ProjectSectorDetails as ProjectSectorDetailsData, SectorInfoIcon } from "@/types";

gsap.registerPlugin(ScrollTrigger);

const ICON_MAP: Record<SectorInfoIcon, typeof Ruler> = {
  ruler: Ruler,
  rupee: IndianRupee,
  plane: Plane,
  route: Route,
  zap: Zap,
  building2: Building2,
};

interface ProjectSectorDetailsProps {
  details: ProjectSectorDetailsData;
}

export function ProjectSectorDetails({ details }: ProjectSectorDetailsProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const headingEl = sectionEl.querySelector("[data-sector-heading]");
      const cards = sectionEl.querySelectorAll("[data-sector-card]");
      const highlightsPanel = sectionEl.querySelector("[data-sector-highlights]");
      const highlightItems = sectionEl.querySelectorAll("[data-sector-highlight-item]");

      if (headingEl) {
        gsap.fromTo(
          headingEl,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: headingEl,
              start: "top 86%",
              once: true,
            },
          }
        );
      }

      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: cards[0],
              start: "top 86%",
              once: true,
            },
          }
        );
      }

      if (highlightsPanel) {
        gsap.fromTo(
          highlightsPanel,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: highlightsPanel,
              start: "top 86%",
              once: true,
            },
          }
        );
      }

      if (highlightItems.length > 0) {
        gsap.fromTo(
          highlightItems,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: highlightsPanel ?? highlightItems[0],
              start: "top 85%",
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="sector-details-heading"
      data-sector-details
      className="mt-10 rounded-[12px] border border-[#E5DED2] bg-[#F8F6F1] px-5 py-8 sm:px-8 sm:py-10 md:mt-14 lg:px-10 lg:py-12"
    >
      {/* 1. Section Heading */}
      <div data-sector-heading className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#B79A6B]">
          {details.eyebrow}
        </p>
        <h2
          id="sector-details-heading"
          className="mt-3 font-editorial text-3xl font-normal leading-[1.15] text-[#102A4C] sm:text-4xl"
        >
          {details.heading}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-[#292D32]">
          {details.description}
        </p>
      </div>

      {/* 2. Six Information Cards */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {details.infoCards.map((card) => {
          const IconComponent = ICON_MAP[card.icon];
          return (
            <div
              key={card.label}
              data-sector-card
              className="flex h-full flex-col rounded-[12px] border border-[#C6A46A]/45 bg-[#FFFFFF] p-6 shadow-[0_10px_30px_-12px_rgba(16,42,76,0.08)] transition-all duration-300 hover:-translate-y-[3px] hover:border-[#C6A46A] hover:shadow-[0_18px_36px_-12px_rgba(16,42,76,0.14)]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C6A46A]/40 bg-[#FAF8F3] text-[#B79A6B]">
                  <IconComponent className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#777168]">
                  {card.label}
                </p>
              </div>
              <p className="mt-4 font-editorial text-xl font-normal leading-snug text-[#102A4C]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* 3. Key Highlights Panel */}
      <div
        data-sector-highlights
        className="mt-8 rounded-[12px] border border-[#C6A46A]/45 bg-[#FFFFFF] p-6 shadow-[0_10px_30px_-12px_rgba(16,42,76,0.08)] sm:p-8 md:mt-10"
      >
        <h3 className="font-editorial text-2xl font-normal text-[#102A4C] sm:text-3xl">
          {details.keyHighlightsHeading}
        </h3>

        <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {details.keyHighlights.map((item) => (
            <li
              key={item.text}
              data-sector-highlight-item
              className="flex items-start gap-3 text-base text-[#102A4C]"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#B79A6B]"
                aria-hidden="true"
              />
              <div>
                <span className="font-medium text-[#102A4C]">{item.text}</span>
                {item.note && (
                  <span className="mt-1 block text-xs leading-relaxed text-[#777168]">
                    {item.note}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>

        {details.verificationNote && (
          <p className="mt-6 border-t border-[#E5DED2] pt-4 text-xs leading-relaxed text-[#777168]">
            {details.verificationNote}
          </p>
        )}
      </div>
    </section>
  );
}

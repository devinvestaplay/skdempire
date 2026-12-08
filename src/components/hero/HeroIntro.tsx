"use client";

import { MouseEvent, RefObject } from "react";
import { ArrowUpRight } from "lucide-react";
import { ScrollIndicator } from "@/components/ui/ScrollIndicator";

interface HeroIntroProps {
  introRef?: RefObject<HTMLDivElement | null>;
}

export function HeroIntro({ introRef }: HeroIntroProps) {
  const handleExploreClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("projects");
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div
      ref={introRef}
      className="relative z-30 flex h-full w-full flex-col justify-center pt-20 pb-8 sm:pt-24 md:pt-28 md:pb-10"
    >
      <div className="w-full md:pl-[5vw]">
        <div
          data-hero-glass-panel
          className="hero-glass-content mx-auto w-[calc(100%-32px)] max-w-[90vw] p-6 md:mx-0 md:w-[700px] md:p-10 lg:w-[780px] lg:p-12 xl:w-[860px]"
        >
          <p
            data-hero-eyebrow
            className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#102B4C] min-[375px]:text-[11px] sm:mb-4 sm:text-xs sm:tracking-[0.22em]"
          >
            SKD EMPIRE &mdash; ARCHITECTURAL DEVELOPMENTS
          </p>

          <h1 className="font-editorial text-[length:var(--font-hero)] font-bold leading-[1.06] tracking-[-0.015em]">
            <span data-hero-line-1 className="block text-[#102B4C]">
              <span className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
                <span data-hero-word className="inline-block">
                  Building
                </span>
              </span>{" "}
              <span className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
                <span data-hero-word className="inline-block">
                  Today.
                </span>
              </span>
            </span>
            <span data-hero-line-2 className="mt-1 block text-[#A47420]">
              <span className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
                <span
                  data-hero-word
                  data-hero-gold-word
                  className="inline-block"
                >
                  Shaping
                </span>
              </span>{" "}
              <span className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
                <span
                  data-hero-word
                  data-hero-gold-word
                  className="inline-block"
                >
                  Tomorrow.
                </span>
              </span>
            </span>
          </h1>

          <p
            data-hero-desc
            className="mt-5 max-w-xl text-base font-semibold leading-relaxed text-[#303A43] sm:text-lg"
          >
            Creating remarkable spaces and meaningful developments for
            generations to come.
          </p>

          <div data-hero-cta className="mt-6 sm:mt-7">
            <a
              href="#projects"
              onClick={handleExploreClick}
              className="group inline-flex min-h-[44px] max-w-full items-center justify-center gap-2 rounded-full border border-[#C6A46A]/80 bg-[#102B4C] px-5 py-3 text-[clamp(0.7rem,0.9vw,0.75rem)] font-semibold uppercase tracking-[0.16em] text-[#F8F6F1] shadow-[0_10px_24px_-8px_rgba(16,43,76,0.35)] transition-all duration-300 hover:-translate-y-[2px] hover:border-[#B79A6B] hover:bg-[#B79A6B] hover:text-[#102A4C] hover:shadow-[0_14px_28px_-8px_rgba(16,43,76,0.28)] sm:gap-2.5 sm:px-6 sm:py-3.5 sm:tracking-[0.18em]"
            >
              <span>EXPLORE PROJECTS</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </div>

      <div
        data-hero-scroll-indicator
        className="pointer-events-auto absolute bottom-10 right-6 hidden md:right-10 lg:block lg:right-16"
      >
        <ScrollIndicator />
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Project } from "@/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DholeraMasterplanSlide } from "./DholeraMasterplanSlide";
import { DholeraConnectivitySlide } from "./DholeraConnectivitySlide";
import { DholeraValueSlide } from "./DholeraValueSlide";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface DholeraVisionCarouselProps {
  project: Project;
}

const SLIDE_LABELS = [
  "Masterplan",
  "Location & Connectivity",
  "Value Proposition",
];

const DESKTOP_QUERY = "(min-width: 1024px)";
const subscribeDesktop = (cb: () => void) => {
  const mq = window.matchMedia(DESKTOP_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getDesktopSnapshot = () => window.matchMedia(DESKTOP_QUERY).matches;
const getDesktopServerSnapshot = () => true;

export function DholeraVisionCarousel({ project }: DholeraVisionCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot
  );
  const [activeSlide, setActiveSlide] = useState(0);

  const pinRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const pinEl = pinRef.current;
    const slides = slideRefs.current;

    if (!pinEl || slides.some((s) => !s)) return;
    if (prefersReducedMotion) return;

    const [slide1, slide2, slide3] = slides as HTMLDivElement[];

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        gsap.set(slide1, { x: 0, autoAlpha: 1 });
        gsap.set([slide2, slide3], { x: 60, autoAlpha: 0 });

        const getCenteredTop = () => {
          const navClearance = 104; // 20px top + 76px navbar + 8px breathing room
          const availableH = window.innerHeight - navClearance;
          const cardH = pinEl.offsetHeight;
          return Math.round(
            navClearance + Math.max(0, (availableH - cardH) / 2)
          );
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinEl,
            start: () => `top ${getCenteredTop()}px`,
            end: () => `+=${Math.round(window.innerHeight * 2.0)}`,
            pin: true,
            scrub: 0.25,
            snap: {
              snapTo: [0, 0.5, 1],
              duration: { min: 0.25, max: 0.45 },
              delay: 0.08,
              ease: "power2.inOut",
            },
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              const next = p < 0.25 ? 0 : p < 0.75 ? 1 : 2;
              setActiveSlide((prev) => (prev === next ? prev : next));
            },
          },
        });

        // Hold Slide 01
        tl.to({}, { duration: 0.6 });

        // Slide 01 -> Slide 02 (crisp, non-overlapping)
        tl.to(slide1, {
          x: -48,
          autoAlpha: 0,
          duration: 0.4,
          ease: "power2.inOut",
        }).to(
          slide2,
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.4,
            ease: "power2.inOut",
          },
          "<0.2"
        );

        // Hold Slide 02 (centered at progress = 0.5)
        tl.to({}, { duration: 1.0 });

        // Slide 02 -> Slide 03 (crisp, non-overlapping)
        tl.to(slide2, {
          x: -48,
          autoAlpha: 0,
          duration: 0.4,
          ease: "power2.inOut",
        }).to(
          slide3,
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.4,
            ease: "power2.inOut",
          },
          "<0.2"
        );

        // Hold Slide 03 before releasing pin
        tl.to({}, { duration: 0.6 });

        return () => {
          gsap.set([slide1, slide2, slide3], { clearProps: "all" });
        };
      });

      ScrollTrigger.refresh();
    }, pinRef);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <div className="space-y-8">
        <div className="overflow-hidden rounded-[12px] border border-[#E5DED2] bg-[#FAF8F3] shadow-[0_20px_60px_-20px_rgba(41,43,41,0.12)]">
          <DholeraMasterplanSlide project={project} isActive />
        </div>
        <div className="overflow-hidden rounded-[12px] border border-[#E5DED2] bg-[#FAF8F3] shadow-[0_20px_60px_-20px_rgba(41,43,41,0.12)]">
          <DholeraConnectivitySlide project={project} isActive />
        </div>
        <div className="overflow-hidden rounded-[12px] border border-[#E5DED2] bg-[#FAF8F3] shadow-[0_20px_60px_-20px_rgba(41,43,41,0.12)]">
          <DholeraValueSlide project={project} isActive />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={pinRef}
      role="region"
      aria-label="Dholera Vision Showcase"
      className="relative w-full"
    >
      {/* Screen Reader Slide Status */}
      <div className="sr-only" aria-live="polite">
        Slide {activeSlide + 1} of {SLIDE_LABELS.length}:{" "}
        {SLIDE_LABELS[activeSlide]}
      </div>

      {/* Desktop Pinned Stage / Mobile Natural Stacked Layout */}
      <div className="space-y-6 lg:space-y-0 lg:overflow-hidden lg:rounded-[12px] lg:border lg:border-[#DCD3C4] lg:bg-[#EFE9DE] lg:shadow-[0_20px_60px_-20px_rgba(41,43,41,0.14)]">
        <div className="relative w-full space-y-6 lg:h-[min(600px,calc(100svh-180px))] lg:space-y-0">
          {/* Slide 1 — Immersive Masterplan */}
          <div
            ref={(el) => {
              slideRefs.current[0] = el;
            }}
            className="overflow-hidden rounded-[12px] border border-[#DCD3C4] bg-[#EFE9DE] shadow-[0_12px_32px_-16px_rgba(41,43,41,0.12)] lg:absolute lg:inset-0 lg:h-full lg:rounded-none lg:border-0 lg:shadow-none"
          >
            <DholeraMasterplanSlide
              project={project}
              isActive={!isDesktop || activeSlide === 0}
            />
          </div>

          {/* Slide 2 — Location & Connectivity */}
          <div
            ref={(el) => {
              slideRefs.current[1] = el;
            }}
            className="overflow-hidden rounded-[12px] border border-[#DCD3C4] bg-[#EFE9DE] shadow-[0_12px_32px_-16px_rgba(41,43,41,0.12)] lg:absolute lg:inset-0 lg:h-full lg:rounded-none lg:border-0 lg:shadow-none"
          >
            <DholeraConnectivitySlide
              project={project}
              isActive={!isDesktop || activeSlide === 1}
            />
          </div>

          {/* Slide 3 — Value Proposition Cards */}
          <div
            ref={(el) => {
              slideRefs.current[2] = el;
            }}
            className="overflow-hidden rounded-[12px] border border-[#DCD3C4] bg-[#EFE9DE] shadow-[0_12px_32px_-16px_rgba(41,43,41,0.12)] lg:absolute lg:inset-0 lg:h-full lg:rounded-none lg:border-0 lg:shadow-none"
          >
            <DholeraValueSlide
              project={project}
              isActive={!isDesktop || activeSlide === 2}
            />
          </div>
        </div>

        {/* Desktop Scroll Progress Bar */}
        <div className="hidden items-center justify-between border-t border-[#DCD3C4] bg-[#E6DEC9] px-10 py-3.5 lg:flex lg:px-16">
          <div className="flex items-center gap-3">
            {SLIDE_LABELS.map((label, index) => {
              const isSelected = activeSlide === index;
              return (
                <span
                  key={label}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-300",
                    isSelected
                      ? "border-[#292B29] bg-[#292B29] text-[#FAF8F3]"
                      : "border-[#E5DED2] bg-[#FFFFFF] text-[#777168]"
                  )}
                >
                  <span className="text-[#B79A6B]">0{index + 1}</span>
                  <span>{label}</span>
                </span>
              );
            })}
          </div>

          <span className="text-xs font-medium tracking-[0.18em] text-[#777168]">
            0{activeSlide + 1} / 0{SLIDE_LABELS.length}
          </span>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  DHOLERA_TIMELINE_MILESTONES,
  TimelineMilestone,
} from "@/data/dholeraTimelineData";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const STEP_X = 260;
const START_X = 180;
const CREST_Y = 195;
const TROUGH_Y = 285;
const STAGE_HEIGHT = 480;
const TRACK_WIDTH =
  START_X + (DHOLERA_TIMELINE_MILESTONES.length - 1) * STEP_X + 220;

function buildHorizontalWavePath(count: number): string {
  const points = Array.from({ length: count }, (_, i) => ({
    x: START_X + i * STEP_X,
    y: i % 2 === 0 ? CREST_Y : TROUGH_Y,
  }));

  if (points.length === 0) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = (prev.x + curr.x) / 2;
    d += ` C ${midX} ${prev.y}, ${midX} ${curr.y}, ${curr.x} ${curr.y}`;
  }
  return d;
}

export function DholeraTimelineSection() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [reachedIndex, setReachedIndex] = useState(
    DHOLERA_TIMELINE_MILESTONES.length - 1
  );

  const sectionRef = useRef<HTMLElement>(null);
  const desktopPinRef = useRef<HTMLDivElement>(null);
  const desktopViewportRef = useRef<HTMLDivElement>(null);
  const desktopTrackRef = useRef<HTMLDivElement>(null);
  const desktopMaskPathRef = useRef<SVGPathElement>(null);
  const pinRefs = useRef<Array<HTMLDivElement | null>>([]);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const mobileListRef = useRef<HTMLOListElement>(null);
  const mobileMaskLineRef = useRef<SVGLineElement>(null);

  const horizontalPath = useMemo(
    () => buildHorizontalWavePath(DHOLERA_TIMELINE_MILESTONES.length),
    []
  );

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop & Tablet (>= 768px): Pinned horizontal winding roadmap
      mm.add("(min-width: 768px)", () => {
        const pinEl = desktopPinRef.current;
        const viewportEl = desktopViewportRef.current;
        const trackEl = desktopTrackRef.current;
        const maskPath = desktopMaskPathRef.current;
        const pins = pinRefs.current;
        const cards = cardRefs.current;

        if (!pinEl || !viewportEl || !trackEl || !maskPath) return;

        const totalLen = maskPath.getTotalLength();
        gsap.set(maskPath, {
          strokeDasharray: totalLen,
          strokeDashoffset: totalLen,
        });

        // Set initial subtle hidden states for pins & cards (except milestone 0)
        pins.forEach((pin, idx) => {
          if (!pin) return;
          gsap.set(pin, {
            scale: idx === 0 ? 1 : 0.7,
            opacity: idx === 0 ? 1 : 0,
          });
        });
        cards.forEach((card, idx) => {
          if (!card) return;
          gsap.set(card, {
            y: idx === 0 ? 0 : 20,
            opacity: idx === 0 ? 1 : 0,
          });
        });

        let lastReached = 0;

        const getTravel = () =>
          Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinEl,
            start: "top 108px",
            end: () =>
              `+=${Math.max(Math.round(getTravel() * 1.5), Math.round(window.innerHeight * 3.4))}`,
            pin: true,
            scrub: 1.2,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              const total = DHOLERA_TIMELINE_MILESTONES.length;
              const nextActive = Math.min(total - 1, Math.floor(p * total));
              const nextReached = Math.min(
                total - 1,
                Math.floor(p * (total - 0.5))
              );

              setActiveIndex((prev) => (prev === nextActive ? prev : nextActive));
              setReachedIndex((prev) =>
                prev === nextReached ? prev : nextReached
              );

              if (nextReached !== lastReached) {
                pins.forEach((pin, idx) => {
                  if (!pin) return;
                  const visible = idx <= nextReached;
                  gsap.to(pin, {
                    scale: visible ? 1 : 0.7,
                    opacity: visible ? 1 : 0,
                    duration: 0.45,
                    ease: "power2.out",
                    overwrite: "auto",
                  });
                });
                cards.forEach((card, idx) => {
                  if (!card) return;
                  const visible = idx <= nextReached;
                  gsap.to(card, {
                    y: visible ? 0 : 20,
                    opacity: visible ? 1 : 0,
                    duration: 0.6,
                    ease: "power2.out",
                    overwrite: "auto",
                  });
                });
                lastReached = nextReached;
              }
            },
          },
        });

        tl.to(
          trackEl,
          {
            x: () => -getTravel(),
            ease: "none",
            duration: 0.75,
          },
          0
        )
          .to(
            maskPath,
            {
              strokeDashoffset: 0,
              ease: "none",
              duration: 0.75,
            },
            0
          )
          .to({}, { duration: 0.25 });

        return () => {
          gsap.set(trackEl, { clearProps: "x,transform" });
          gsap.set(maskPath, { clearProps: "strokeDasharray,strokeDashoffset" });
          pins.forEach((p) => p && gsap.set(p, { clearProps: "all" }));
          cards.forEach((c) => c && gsap.set(c, { clearProps: "all" }));
        };
      });

      // Mobile (< 768px): Vertical winding dotted roadmap
      mm.add("(max-width: 767px)", () => {
        const listEl = mobileListRef.current;
        const maskLine = mobileMaskLineRef.current;
        if (!listEl || !maskLine) return;

        gsap.set(maskLine, {
          strokeDasharray: 1000,
          strokeDashoffset: 1000,
        });

        gsap.to(maskLine, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: listEl,
            start: "top 75%",
            end: "bottom 75%",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });

        const mobileItems = listEl.querySelectorAll("[data-mobile-milestone]");
        mobileItems.forEach((item) => {
          gsap.fromTo(
            item,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: item,
                start: "top 85%",
                once: true,
              },
            }
          );
        });
      });

      ScrollTrigger.refresh();
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="dholera-timeline"
      aria-labelledby="dholera-timeline-heading"
      className="border-t border-[#E5DED2] bg-[#FAF8F3] py-[40px] md:py-[64px]"
    >
      {/* Centered Section Header */}
      <div className="mx-auto max-w-3xl px-5 text-center sm:px-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#B79A6B] sm:text-xs">
          THE JOURNEY OF DHOLERA
        </p>
        <h2
          id="dholera-timeline-heading"
          className="mt-2.5 font-editorial text-[32px] font-normal leading-[1.1] tracking-[-0.015em] text-[#203756] sm:text-[38px] md:text-[48px]"
        >
          Dholera SIR Timeline
        </h2>
        <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#B79A6B] sm:text-xs">
          CHRONOLOGY OF KEY REGULATORY &amp; INFRASTRUCTURE MILESTONES
        </p>
      </div>

      {/* DESKTOP & TABLET (>= 768px): Horizontal Winding Dotted Roadmap */}
      <div
        ref={desktopPinRef}
        className="mt-[28px] hidden md:mt-[40px] md:block"
      >
        <div
          ref={desktopViewportRef}
          className="relative mx-auto w-full max-w-[1440px] overflow-hidden"
        >
          <div
            ref={desktopTrackRef}
            style={{ width: `${TRACK_WIDTH}px`, height: `${STAGE_HEIGHT}px` }}
            className="relative"
          >
            {/* Winding Dotted SVG Route */}
            <svg
              aria-hidden="true"
              width={TRACK_WIDTH}
              height={STAGE_HEIGHT}
              viewBox={`0 0 ${TRACK_WIDTH} ${STAGE_HEIGHT}`}
              className="pointer-events-none absolute inset-0"
            >
              <defs>
                <mask id="dholera-route-mask">
                  <path
                    ref={desktopMaskPathRef}
                    d={horizontalPath}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </mask>
              </defs>

              {/* Muted Dotted Base Route */}
              <path
                d={horizontalPath}
                fill="none"
                stroke="#DFCFB2"
                strokeWidth="2.5"
                strokeDasharray="6 8"
                strokeLinecap="round"
              />

              {/* Animated Champagne-Gold Progress Route */}
              <path
                d={horizontalPath}
                fill="none"
                stroke="#B79A6B"
                strokeWidth="3"
                strokeDasharray="6 8"
                strokeLinecap="round"
                mask="url(#dholera-route-mask)"
              />
            </svg>

            {/* Semantic Chronological Ordered List */}
            <ol className="relative h-full w-full list-none">
              {DHOLERA_TIMELINE_MILESTONES.map((item: TimelineMilestone, i) => {
                const x = START_X + i * STEP_X;
                const isUpper = i % 2 === 0;
                const y = isUpper ? CREST_Y : TROUGH_Y;
                const isActive = activeIndex === i;
                const isReached = reachedIndex >= i;

                return (
                  <li
                    key={item.id}
                    style={{ left: `${x}px`, top: `${y}px` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                  >
                    {/* Navy Map Pin with Champagne-Gold Center */}
                    <div
                      ref={(el) => {
                        pinRefs.current[i] = el;
                      }}
                      aria-hidden="true"
                      className={cn(
                        "relative z-20 flex h-7 w-7 items-center justify-center rounded-full border-2 bg-[#203756] shadow-md transition-colors duration-300",
                        isActive ? "border-[#B79A6B] ring-4 ring-[#B79A6B]/20" : "border-[#FAF8F3]"
                      )}
                    >
                      <span className="h-2 w-2 rounded-full bg-[#B79A6B]" />
                    </div>

                    {/* Vertical Connector Line */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute left-1/2 w-px -translate-x-1/2 bg-[#DFCFB2]",
                        isUpper ? "bottom-7 h-5" : "top-7 h-5"
                      )}
                    />

                    {/* Milestone Card (Above for Even, Below for Odd) */}
                    <div
                      ref={(el) => {
                        cardRefs.current[i] = el;
                      }}
                      className={cn(
                        "absolute left-1/2 w-[232px] -translate-x-1/2 rounded-[10px] border bg-[#FFFCF6] p-4 transition-colors duration-300",
                        isUpper ? "bottom-12" : "top-12",
                        isActive
                          ? "border-[#B79A6B] shadow-[0_14px_32px_-12px_rgba(32,55,86,0.2)]"
                          : isReached
                          ? "border-[#DFCFB2] shadow-[0_8px_22px_-12px_rgba(32,55,86,0.1)]"
                          : "border-[#DFCFB2]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B79A6B]">
                          {item.date}
                        </span>
                        <span className="text-[10px] font-medium tracking-[0.14em] text-[#777168]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <h3 className="mt-1.5 font-sans text-sm font-semibold leading-snug text-[#203756]">
                        {item.title}
                      </h3>

                      {item.description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-[#292B29]">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Progress Counter */}
        <div className="mx-auto mt-2 flex max-w-[1440px] items-center justify-between px-10 text-xs uppercase tracking-[0.18em] text-[#777168] lg:px-16">
          <span>Scroll to explore milestones</span>
          <span>
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {DHOLERA_TIMELINE_MILESTONES.length}
          </span>
        </div>
      </div>

      {/* MOBILE (< 768px): Vertical Winding Dotted Roadmap */}
      <div className="mt-[28px] px-5 sm:px-6 md:hidden">
        <div className="relative mx-auto max-w-md pl-10">
          {/* Vertical Dotted SVG Rail */}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 1000"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-4 left-2 top-4 h-[calc(100%-2rem)] w-6"
          >
            <defs>
              <mask id="dholera-mobile-mask">
                <line
                  ref={mobileMaskLineRef}
                  x1="12"
                  y1="0"
                  x2="12"
                  y2="1000"
                  stroke="#FFFFFF"
                  strokeWidth="8"
                />
              </mask>
            </defs>
            <line
              x1="12"
              y1="0"
              x2="12"
              y2="1000"
              stroke="#DFCFB2"
              strokeWidth="2.5"
              strokeDasharray="6 8"
            />
            <line
              x1="12"
              y1="0"
              x2="12"
              y2="1000"
              stroke="#B79A6B"
              strokeWidth="3"
              strokeDasharray="6 8"
              mask="url(#dholera-mobile-mask)"
            />
          </svg>

          <ol ref={mobileListRef} className="space-y-4 list-none">
            {DHOLERA_TIMELINE_MILESTONES.map((item, i) => (
              <li
                key={item.id}
                data-mobile-milestone
                className="relative"
              >
                {/* Pin Marker */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] top-5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#FAF8F3] bg-[#203756] shadow-sm"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B79A6B]" />
                </span>

                <div className="rounded-[10px] border border-[#DFCFB2] bg-[#FFFCF6] p-4 shadow-[0_8px_22px_-12px_rgba(32,55,86,0.1)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B79A6B]">
                      {item.date}
                    </span>
                    <span className="text-[10px] font-medium tracking-[0.14em] text-[#777168]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-1 font-sans text-sm font-semibold leading-snug text-[#203756]">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#292B29]">
                      {item.description}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Reference Verification Disclaimer */}
      <p className="mx-auto mt-8 max-w-3xl px-5 text-center text-[11px] leading-relaxed text-[#777168]">
        Reference chronology: Dates and regulatory milestones reflect Dholera
        SIR reference records and should be verified against current official
        sources before publication.
      </p>
    </section>
  );
}

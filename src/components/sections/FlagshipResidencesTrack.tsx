"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Project } from "@/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface FlagshipResidencesTrackProps {
  residences: Project[];
}

export function FlagshipResidencesTrack({
  residences,
}: FlagshipResidencesTrackProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(0);
  const isAnimatingScrollRef = useRef(false);
  const animResetTimerRef = useRef<number | null>(null);

  const scrollToProject = useCallback(
    (idx: number) => {
      const viewportEl = viewportRef.current;
      const trackEl = trackRef.current;
      if (!viewportEl || !trackEl || residences.length <= 1) return;

      const cardEl = trackEl.children[idx] as HTMLElement | undefined;
      const maxScroll = Math.max(
        0,
        trackEl.scrollWidth - viewportEl.clientWidth
      );
      const targetLeft = cardEl
        ? Math.min(maxScroll, Math.max(0, cardEl.offsetLeft))
        : (maxScroll * idx) / (residences.length - 1);

      isAnimatingScrollRef.current = true;
      if (animResetTimerRef.current) {
        window.clearTimeout(animResetTimerRef.current);
      }
      animResetTimerRef.current = window.setTimeout(() => {
        isAnimatingScrollRef.current = false;
      }, 800);

      activeIndexRef.current = idx;
      setActiveIndex(idx);
      viewportEl.scrollTo({ left: targetLeft, behavior: "smooth" });
    },
    [residences.length]
  );

  useEffect(() => {
    const viewportEl = viewportRef.current;
    const trackEl = trackRef.current;
    if (!viewportEl || !trackEl || residences.length <= 1) return;

    const handleScroll = () => {
      if (isAnimatingScrollRef.current) return;
      const cards = Array.from(trackEl.children) as HTMLElement[];
      const maxScroll = Math.max(
        0,
        trackEl.scrollWidth - viewportEl.clientWidth
      );
      let closestIdx = 0;
      let closestDist = Infinity;

      cards.forEach((card, idx) => {
        const cardTarget = Math.min(maxScroll, card.offsetLeft);
        const dist = Math.abs(viewportEl.scrollLeft - cardTarget);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
      });

      activeIndexRef.current = closestIdx;
      setActiveIndex((prev) => (prev === closestIdx ? prev : closestIdx));
    };

    viewportEl.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      viewportEl.removeEventListener("scroll", handleScroll);
      if (animResetTimerRef.current) {
        window.clearTimeout(animResetTimerRef.current);
      }
    };
  }, [residences.length]);

  useEffect(() => {
    if (prefersReducedMotion || isPaused || residences.length <= 2) return;

    const timer = window.setInterval(() => {
      if (window.innerWidth < 1024) return;
      const maxStartIdx = Math.max(0, residences.length - 2);
      const nextIdx =
        activeIndexRef.current >= maxStartIdx ? 0 : activeIndexRef.current + 1;
      scrollToProject(nextIdx);
    }, 3000);

    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isPaused, residences.length, scrollToProject]);

  return (
    <div className="mt-8 w-full">
      {/* Horizontal Auto-Scrolling Viewport on Desktop, Clean Vertical Stack on Mobile/Tablet */}
      <div
        ref={viewportRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
        className="w-full lg:overflow-x-auto lg:[scrollbar-width:none] lg:[&::-webkit-scrollbar]:hidden"
      >
        <div
          ref={trackRef}
          className="relative grid grid-cols-1 gap-8 md:grid-cols-2 lg:flex lg:w-full lg:flex-row lg:gap-6"
        >
          {residences.map((project, index) => (
            <article
              key={project.id}
              className="group flex flex-col overflow-hidden rounded-[12px] border border-[#E5DED2] bg-[#FFFFFF] shadow-[0_12px_36px_-14px_rgba(41,43,41,0.1)] lg:w-[calc((100%-1.5rem)/2)] lg:shrink-0"
            >
              {/* Architectural Image */}
              <Link
                href={`/projects/${project.slug}`}
                className="relative block aspect-[16/10] w-full overflow-hidden bg-[#F1ECE3] lg:aspect-[16/10] lg:h-auto"
              >
                <Image
                  src={project.coverImage}
                  alt={`${project.name} — ${project.location}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute left-4 top-4 rounded-full border border-[#E5DED2] bg-[#FAF8F3]/95 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#292B29]">
                  0{index + 1} / 0{residences.length} &middot; {project.status}
                </span>
              </Link>

              {/* Panel Info */}
              <div className="flex flex-1 flex-col justify-between gap-5 p-6 sm:p-7">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.16em] text-[#777168]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#B79A6B]" />
                      {project.location}
                    </span>
                    {project.completionYear && (
                      <>
                        <span aria-hidden="true">&middot;</span>
                        <span>{project.completionYear}</span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-2 font-editorial text-2xl font-normal text-[#292B29] transition-colors duration-300 group-hover:text-[#B79A6B] sm:text-[28px]">
                    <Link href={`/projects/${project.slug}`}>{project.name}</Link>
                  </h3>

                  <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#777168]">
                    {project.description}
                  </p>
                </div>

                <div className="shrink-0">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#292B29] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF8F3] transition-colors duration-300 hover:bg-[#B79A6B] hover:text-[#292B29]"
                  >
                    <span>Explore Project</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Desktop Residence Progress Bar */}
      {!prefersReducedMotion && (
        <div className="mt-5 hidden items-center justify-between border-t border-[#E5DED2] pt-4 lg:flex">
          <div className="flex items-center gap-2">
            {residences.map((res, idx) => (
              <button
                key={res.id}
                type="button"
                aria-label={`View ${res.name}`}
                onClick={() => scrollToProject(idx)}
                className={cn(
                  "h-[2px] cursor-pointer transition-all duration-300",
                  idx === activeIndex
                    ? "w-10 bg-[#B79A6B]"
                    : "w-4 bg-[#E5DED2] hover:bg-[#B79A6B]/60"
                )}
              />
            ))}
          </div>
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#777168]">
            Project 0{activeIndex + 1} / 0{residences.length}
          </span>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Project } from "@/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface FlagshipResidencesTrackProps {
  residences: Project[];
}

export function FlagshipResidencesTrack({
  residences,
}: FlagshipResidencesTrackProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const pinRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pinEl = pinRef.current;
    const viewportEl = viewportRef.current;
    const trackEl = trackRef.current;

    if (!pinEl || !viewportEl || !trackEl) return;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const getTravel = () =>
          Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth);

        const getCenteredTop = () => {
          const navClearance = 104; // 20px top + 76px navbar + 8px breathing room
          const availableH = window.innerHeight - navClearance;
          const trackH = pinEl.offsetHeight;
          return Math.round(
            navClearance + Math.max(0, (availableH - trackH) / 2)
          );
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinEl,
            start: () => `top ${getCenteredTop()}px`,
            end: () =>
              `+=${Math.max(Math.round(getTravel() * 2.1), Math.round(window.innerHeight * 3.1))}`,
            pin: true,
            scrub: 1.2,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const travelProgress = Math.min(1, self.progress / 0.75);
              const total = residences.length;
              const next = Math.min(
                total - 1,
                Math.floor(travelProgress * total)
              );
              setActiveIndex((prev) => (prev === next ? prev : next));
            },
          },
        });

        tl.to(trackEl, {
          x: () => -getTravel(),
          ease: "none",
          duration: 0.75,
        }).to({}, { duration: 0.25 });

        return () => {
          gsap.set(trackEl, { clearProps: "x,transform" });
        };
      });

    }, pinRef);

    const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(refreshFrame);
      ctx.revert();
    };
  }, [prefersReducedMotion, residences.length]);

  return (
    <div ref={pinRef} className="mt-8 w-full">
      {/* Horizontal Track Viewport on Desktop, Clean Vertical Stack on Mobile/Tablet */}
      <div ref={viewportRef} className="w-full lg:overflow-hidden">
        <div
          ref={trackRef}
          className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:flex lg:w-max lg:flex-row lg:gap-10"
        >
          {residences.map((project, index) => (
            <article
              key={project.id}
              className="group flex flex-col overflow-hidden rounded-[12px] border border-[#E5DED2] bg-[#FFFFFF] shadow-[0_12px_36px_-14px_rgba(41,43,41,0.1)] lg:w-[min(78vw,1040px)] lg:shrink-0"
            >
              {/* Architectural Image */}
              <Link
                href={`/projects/${project.slug}`}
                className="relative block aspect-[16/10] w-full overflow-hidden bg-[#F1ECE3] lg:aspect-auto lg:h-[min(420px,calc(100svh-340px))]"
              >
                <Image
                  src={project.coverImage}
                  alt={`${project.name} — ${project.location}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 78vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute left-4 top-4 rounded-full border border-[#E5DED2] bg-[#FAF8F3]/95 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#292B29]">
                  0{index + 1} / 0{residences.length} &middot; {project.status}
                </span>
              </Link>

              {/* Panel Info */}
              <div className="flex flex-1 flex-col justify-between gap-5 p-6 sm:p-8 lg:flex-row lg:items-end lg:gap-8">
                <div className="max-w-xl">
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

                  <h3 className="mt-2 font-editorial text-2xl font-normal text-[#292B29] transition-colors duration-300 group-hover:text-[#B79A6B] sm:text-3xl lg:text-4xl">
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
              <span
                key={res.id}
                className={cn(
                  "h-[2px] transition-all duration-300",
                  idx === activeIndex
                    ? "w-10 bg-[#B79A6B]"
                    : "w-4 bg-[#E5DED2]"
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

import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Building2,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from "lucide-react";
import { HeroProject } from "@/data/heroProjects";
import { cn } from "@/lib/utils";

interface HeroProjectCardProps {
  project: HeroProject;
  isActive: boolean;
  cardRef?: (el: HTMLDivElement | null) => void;
  className?: string;
}

const POSITION_CLASSES: Record<HeroProject["position"], string> = {
  left: "left-1/2 -translate-x-1/2 md:left-[7%] md:right-auto md:translate-x-0",
  center: "left-1/2 -translate-x-1/2",
  right: "left-1/2 -translate-x-1/2 md:left-auto md:right-[7%] md:translate-x-0",
};

export function HeroProjectCard({
  project,
  isActive,
  cardRef,
  className,
}: HeroProjectCardProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute bottom-[max(24px,env(safe-area-inset-bottom,24px))] z-30 w-[90vw] max-w-[360px] md:bottom-[5vh] md:w-[376px] md:max-w-[380px]",
        POSITION_CLASSES[project.position],
        className
      )}
    >
      <div
        ref={cardRef}
        aria-hidden={!isActive}
        className={cn(
          "invisible opacity-0 relative max-h-[calc(100svh-120px)] overflow-y-auto rounded-[19px] border border-[#C6A46A]/45 bg-[rgba(250,247,239,0.90)] p-5 text-[#102B4C] shadow-[0_20px_50px_-14px_rgba(16,43,76,0.22)] backdrop-blur-md transition-shadow duration-300 sm:p-6 md:max-h-none md:overflow-hidden",
          isActive
            ? "pointer-events-auto hover:shadow-[0_24px_56px_-14px_rgba(16,43,76,0.28)]"
            : "pointer-events-none"
        )}
      >
        {/* Subtle Golden Architectural Wave Pattern at Bottom-Right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 120"
          fill="none"
          className="pointer-events-none absolute bottom-0 right-0 h-28 w-48 opacity-40"
        >
          <path
            d="M30 120C70 95 95 62 145 48C178 39 202 22 220 5V120H30Z"
            fill="url(#heroCardWave)"
          />
          <path
            d="M0 120C55 98 110 105 162 72C190 54 208 38 220 26"
            stroke="#C6A46A"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
          <defs>
            <linearGradient
              id="heroCardWave"
              x1="30"
              y1="120"
              x2="220"
              y2="5"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#C6A46A" stopOpacity="0.06" />
              <stop offset="1" stopColor="#C6A46A" stopOpacity="0.22" />
            </linearGradient>
          </defs>
        </svg>

        {/* Top Row: Slim Vertical Gold Accent + FEATURED PROJECT | Rounded Counter */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-3.5 w-[2px] rounded-full bg-[#B58B45]"
            />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B58B45]">
              FEATURED PROJECT
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-[#C6A46A]/35 bg-[#FFFFFF]/75 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#102B4C] shadow-[0_2px_8px_-2px_rgba(16,43,76,0.08)]">
            <ChevronLeft
              className="h-3 w-3 text-[#444444]/70"
              aria-hidden="true"
            />
            <span>{project.indexLabel}</span>
            <ChevronRight
              className="h-3 w-3 text-[#444444]/70"
              aria-hidden="true"
            />
          </span>
        </div>

        {/* Main Content */}
        <div className="relative z-10">
          <h2 className="mt-3 font-editorial text-[24px] font-semibold leading-[1.12] tracking-[-0.01em] text-[#102B4C] sm:text-[26px]">
            {project.name}
          </h2>

          <p className="mt-1.5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#444444]">
            <MapPin
              className="h-3.5 w-3.5 shrink-0 text-[#B58B45]"
              aria-hidden="true"
            />
            <span>{project.location}</span>
          </p>

          <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#444444]">
            {project.description}
          </p>

          {/* Understated Centered Architectural Icon with Flanking Lines */}
          <div className="mt-3.5 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-px flex-1 bg-[#C6A46A]/30"
            />
            <Building2
              className="h-4 w-4 shrink-0 text-[#B58B45]"
              aria-hidden="true"
            />
            <span
              aria-hidden="true"
              className="h-px flex-1 bg-[#C6A46A]/30"
            />
          </div>
        </div>

        {/* Bottom Row: READ MORE + EXPLORE PROJECT */}
        <div className="relative z-10 mt-3.5 flex items-center justify-between gap-3">
          <Link
            href={`/projects/${project.slug}`}
            tabIndex={isActive ? 0 : -1}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#444444] transition-colors duration-300 hover:text-[#B58B45]"
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>READ MORE</span>
          </Link>

          <Link
            href={`/projects/${project.slug}`}
            tabIndex={isActive ? 0 : -1}
            className="group/cta inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#C6A46A]/65 bg-[#102B4C] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#FAF7EF] shadow-[0_8px_18px_-6px_rgba(16,43,76,0.35)] transition-all duration-300 hover:-translate-y-[1px] hover:border-[#B79A6B] hover:bg-[#B79A6B] hover:text-[#102A4C]"
          >
            <span>EXPLORE PROJECT</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </div>
  );
}

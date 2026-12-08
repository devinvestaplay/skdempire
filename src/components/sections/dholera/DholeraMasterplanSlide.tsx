import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Building2, Layers, Sprout, TrendingUp } from "lucide-react";
import { Project } from "@/types";
import { cn } from "@/lib/utils";

interface DholeraMasterplanSlideProps {
  project: Project;
  isActive: boolean;
}

const HIGHLIGHTS = [
  { icon: Building2, label: "Strategic SIR Location" },
  { icon: Layers, label: "Planned Infrastructure" },
  { icon: Sprout, label: "Green & Sustainable" },
  { icon: TrendingUp, label: "Growth Potential" },
];

export function DholeraMasterplanSlide({
  project,
  isActive,
}: DholeraMasterplanSlideProps) {
  return (
    <div
      aria-hidden={!isActive}
      className={cn(
        "relative flex h-full w-full flex-col overflow-hidden bg-[#EFE9DE] px-5 py-7 sm:px-6 md:p-0 lg:flex-row",
        isActive ? "pointer-events-auto" : "pointer-events-none"
      )}
    >
      {/* Left Content Panel (on mobile <768px, display:contents lets children reorder around the image) */}
      <div
        className="contents md:relative md:z-20 md:flex md:w-full md:flex-col md:justify-center md:px-12 md:py-10 lg:w-[50%] lg:py-12 lg:pl-16 lg:pr-10"
      >
        {/* 1. Eyebrow, Heading & Paragraph */}
        <div className="order-1 md:order-none">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#B79A6B]">
              Ongoing Development
            </span>
            <span aria-hidden="true" className="h-px w-8 bg-[#B79A6B]/60" />
          </div>

          <h2 className="mt-3 font-editorial text-4xl font-normal leading-[1.06] tracking-[-0.015em] text-[#292B29] sm:text-5xl lg:mt-4 lg:text-[3.35rem]">
            Discover sir Activation Area
          </h2>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#777168] sm:text-base lg:mt-5">
            A masterplanned development in Dholera SIR, Gujarat &mdash; designed
            around disciplined urban planning, community greens, and long-term
            value.
          </p>
        </div>

        {/* 3. Four Gold Outline Icons (2-col on mobile, 4-col on sm+) */}
        <div className="order-3 mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-3 md:order-none md:mt-8">
          {HIGHLIGHTS.map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-start gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5DED2] bg-[#FFFFFF] text-[#B79A6B]">
                <Icon className="h-4 w-4 stroke-[1.6]" aria-hidden="true" />
              </div>
              <span className="text-[11px] font-medium leading-snug text-[#292B29]">
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* 4. CTAs */}
        <div className="order-4 mt-7 flex flex-wrap items-center gap-3 md:order-none md:mt-9 md:gap-3.5">
          <Link
            href={`/projects/${project.slug}`}
            tabIndex={isActive ? 0 : -1}
            className="inline-flex items-center gap-2 bg-[#292B29] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF8F3] transition-colors duration-300 hover:bg-[#B79A6B] hover:text-[#292B29]"
          >
            <span>Explore Dholera</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/#footer"
            tabIndex={isActive ? 0 : -1}
            className="inline-flex items-center justify-center border border-[#E5DED2] bg-[#FFFFFF] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#292B29] transition-colors duration-300 hover:border-[#B79A6B] hover:bg-[#B79A6B] hover:text-[#292B29]"
          >
            Enquire Now
          </Link>
        </div>
      </div>

      {/* 2. Right Masterplan Visual (immediately after paragraph on mobile, curved right panel on desktop) */}
      <div className="order-2 relative mt-6 aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[8px] bg-[#FFFFFF] md:order-none md:mt-0 md:aspect-auto md:h-80 md:rounded-none lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[58%]">
        <Image
          src="/images/projects/dholera-activation-masterplan.webp"
          alt={`${project.name} activation area masterplan`}
          fill
          loading="eager"
          sizes="(max-width: 1024px) 100vw, 58vw"
          className="object-contain p-3 lg:pl-24 lg:pr-6 lg:py-6"
        />

        {/* Crisp Vector Curved Diagonal Boundary Overlay (Desktop) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden h-full w-32 lg:block xl:w-40"
        >
          <path d="M0,0 L78,0 C46,34 28,68 10,100 L0,100 Z" fill="#EFE9DE" />
          <path
            d="M78,0 C46,34 28,68 10,100"
            fill="none"
            stroke="#B79A6B"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
        </svg>

        {/* Tablet Top Curved Transition (768px–1023px only) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 20"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-6 w-full md:block lg:hidden"
        >
          <path d="M0,0 L100,0 L100,4 Q50,20 0,4 Z" fill="#EFE9DE" />
        </svg>
      </div>
    </div>
  );
}

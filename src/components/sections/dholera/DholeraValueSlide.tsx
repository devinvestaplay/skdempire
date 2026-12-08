import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plane, Route, Sprout, TrendingUp } from "lucide-react";
import { Project } from "@/types";
import { cn } from "@/lib/utils";

interface DholeraValueSlideProps {
  project: Project;
  isActive: boolean;
}

const VALUE_CARDS = [
  {
    icon: Plane,
    title: "Global Connectivity",
    description:
      "Positioned within the emerging Dholera International Airport regional corridor.",
    image: "/images/projects/delivered-monolith.jpg",
    alt: "Dholera connectivity infrastructure concept",
  },
  {
    icon: Route,
    title: "Future-Ready Infrastructure",
    description:
      "Masterplanned internal avenues, utilities, and smart-city layout.",
    image: "/images/projects/Future-Ready Infrastructure.jpg",
    alt: "Dholera masterplanned road and utility layout",
  },
  {
    icon: Sprout,
    title: "Sustainable Living",
    description:
      "Dedicated green belts and environment-conscious community planning.",
    image: "/images/projects/delivered-horizon.jpg",
    alt: "Dholera landscaped green avenues",
  },
  {
    icon: TrendingUp,
    title: "Growth Potential",
    description:
      "Located within Gujarat's designated Special Investment Region.",
    image: "/images/projects/flagship-aurelia.jpg",
    alt: "Dholera long-term architectural vision",
  },
];

export function DholeraValueSlide({
  project,
  isActive,
}: DholeraValueSlideProps) {
  return (
    <div
      aria-hidden={!isActive}
      className={cn(
        "relative flex h-full w-full flex-col justify-center bg-[#FAF8F3] px-5 py-7 sm:px-6 md:px-12 md:py-10 lg:px-16 lg:py-12",
        "relative flex h-full w-full flex-col justify-center bg-[#EFE9DE] px-5 py-7 sm:px-6 md:px-12 md:py-10 lg:px-16 lg:py-12",
        isActive ? "pointer-events-auto" : "pointer-events-none"
      )}
    >
      <div className="grid w-full grid-cols-1 items-center gap-6 md:gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column (display:contents on mobile so 4 cards sit right after intro) */}
        <div className="contents md:block lg:col-span-5">
          <div className="order-1 md:order-none">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#B79A6B]">
                Ongoing Development
              </span>
              <span aria-hidden="true" className="h-px w-8 bg-[#B79A6B]/60" />
            </div>

            <h3 className="mt-3 font-editorial text-4xl font-normal leading-[1.08] tracking-[-0.015em] text-[#292B29] sm:text-5xl">
              Why Dholera Vision?
            </h3>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#777168] sm:text-base md:mt-5">
              A strategically planned development that brings together location
              advantage, planned infrastructure, and long-term community value.
            </p>
          </div>

          <div className="order-3 flex flex-wrap items-center gap-3 md:order-none md:mt-8 md:gap-3.5">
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

        {/* Right Column (~62%): Four Premium Image Cards in a 2x2 Grid (order-2 on mobile right after intro) */}
        <div className="order-2 grid grid-cols-1 gap-4 sm:grid-cols-2 md:order-none lg:col-span-7 lg:gap-5">
          {VALUE_CARDS.map(({ icon: Icon, title, description, image, alt }) => (
            <div
              key={title}
              className="overflow-hidden rounded-[8px] border border-[#E5DED2] bg-[#FFFFFF] shadow-[0_10px_28px_-14px_rgba(41,43,41,0.1)]"
            >
              <div className="relative aspect-[16/7] w-full overflow-hidden bg-[#F1ECE3]">
                <Image
                  src={image}
                  alt={alt}
                  fill
                  loading="eager"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 48vw, 28vw"
                  className="object-cover"
                />
              </div>

              <div className="flex items-start gap-3.5 p-4 sm:p-5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5DED2] bg-[#FAF8F3] text-[#B79A6B]">
                  <Icon className="h-4 w-4 stroke-[1.6]" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-sans text-sm font-semibold text-[#292B29]">
                    {title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#777168]">
                    {description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

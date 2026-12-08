import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Compass,
  Layers,
  MapPin,
  Plane,
  Route,
} from "lucide-react";
import { Project } from "@/types";
import { cn } from "@/lib/utils";

interface DholeraConnectivitySlideProps {
  project: Project;
  isActive: boolean;
}

const CONNECTIVITY_LIST = [
  { icon: Plane, text: "Dholera International Airport Corridor" },
  { icon: Route, text: "Regional Road & Expressway Connectivity" },
  { icon: Layers, text: "Part of Dholera Special Investment Region (SIR)" },
  { icon: Building2, text: "Planned Residential & Commercial Growth" },
];

const RIGHT_INFO_CARDS = [
  { icon: Plane, title: "Dholera International Airport" },
  { icon: Compass, title: "Expressway Connectivity" },
  { icon: Building2, title: "Dholera SIR Development" },
];

export function DholeraConnectivitySlide({
  project,
  isActive,
}: DholeraConnectivitySlideProps) {
  return (
    <div
      aria-hidden={!isActive}
      className={cn(
        "relative flex h-full w-full flex-col justify-center bg-[#EFE9DE] px-5 py-7 sm:px-6 md:px-12 md:py-10 lg:px-16 lg:py-12",
        isActive ? "pointer-events-auto" : "pointer-events-none"
      )}
    >
      <div className="grid w-full grid-cols-1 items-center gap-6 md:gap-8 lg:grid-cols-12">
        {/* Left Editorial Content Column (display:contents on mobile so map sits right after intro) */}
        <div className="contents md:block lg:col-span-5">
          <div className="order-1 md:order-none">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#B79A6B]">
                Ongoing Development
              </span>
              <span aria-hidden="true" className="h-px w-8 bg-[#B79A6B]/60" />
            </div>

            <h3 className="mt-3 font-editorial text-4xl font-normal leading-[1.08] tracking-[-0.015em] text-[#292B29] sm:text-5xl">
              Scale and Vastness of Dholera SIR
            </h3>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#777168]">
              Positioned within {project.location} &mdash; India&apos;s emerging
              greenfield smart city corridor.
            </p>
          </div>

          <ul className="order-3 divide-y divide-[#E5DED2] border-y border-[#E5DED2] md:order-none md:mt-6">
            {CONNECTIVITY_LIST.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="flex items-center gap-3.5 py-3 text-xs font-medium text-[#292B29] sm:text-sm"
              >
                <Icon
                  className="h-4 w-4 shrink-0 stroke-[1.6] text-[#B79A6B]"
                  aria-hidden="true"
                />
                <span>{text}</span>
              </li>
            ))}
          </ul>

          <div className="order-5 flex flex-wrap items-center gap-3 md:order-none md:mt-7 md:gap-3.5">
            <Link
              href={`/projects/${project.slug}`}
              tabIndex={isActive ? 0 : -1}
              className="inline-flex items-center gap-2 bg-[#292B29] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF8F3] transition-colors duration-300 hover:bg-[#B79A6B] hover:text-[#292B29]"
            >
              <span>Explore Project</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/#footer"
              tabIndex={isActive ? 0 : -1}
              className="inline-flex items-center justify-center border border-[#E5DED2] bg-[#FFFFFF] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#292B29] transition-colors duration-300 hover:border-[#B79A6B] hover:bg-[#B79A6B] hover:text-[#292B29]"
            >
              Enquire Now
            </Link>
          </div>
        </div>

        {/* Central Dominant Location / Map Visual (order-2 on mobile right after description) */}
        <div className="order-2 md:order-none lg:col-span-5">
          <div className="relative mx-auto aspect-[4/3] w-full max-w-lg overflow-hidden rounded-[8px] border border-[#E5DED2] bg-[#FFFFFF] shadow-[0_16px_40px_-14px_rgba(41,43,41,0.16)] md:rounded-[12px] lg:aspect-[4/3]">
            <Image
              src={project.coverImage}
              alt={`${project.name} regional location map`}
              fill
              loading="eager"
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-contain p-2"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#292B29]/10 via-transparent to-transparent"
            />

            {/* Project Marker Badge Placed on the Map */}
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
              <div className="rounded-[6px] border border-[#B79A6B]/50 bg-[#292B29] px-4 py-2.5 text-center shadow-lg">
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#B79A6B]">
                  SKD Empire
                </p>
                <p className="mt-0.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF8F3]">
                  Dholera Vision
                </p>
              </div>
              <div className="mt-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FAF8F3] bg-[#B79A6B] text-[#292B29] shadow-md">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Three Vertically Stacked Information Cards */}
        <div className="order-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3 md:order-none lg:col-span-2 lg:grid-cols-1">
          {RIGHT_INFO_CARDS.map(({ icon: Icon, title }) => (
            <div
              key={title}
              className="flex flex-col items-center justify-center rounded-[8px] border border-[#E5DED2] bg-[#FFFFFF] p-4 text-center shadow-[0_8px_24px_-12px_rgba(41,43,41,0.08)]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DED2] bg-[#FAF8F3] text-[#B79A6B]">
                <Icon className="h-4 w-4 stroke-[1.6]" aria-hidden="true" />
              </div>
              <p className="mt-2.5 text-xs font-medium leading-snug text-[#292B29]">
                {title}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

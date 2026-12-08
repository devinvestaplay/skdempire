import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Project } from "@/types";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
  className?: string;
}

export function ProjectCard({ project, className }: ProjectCardProps) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col rounded-[12px] border border-[#E5DED2] bg-[#FFFFFF] p-5 shadow-[0_10px_30px_-12px_rgba(41,43,41,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_-12px_rgba(41,43,41,0.14)] sm:p-6",
        className
      )}
    >
      {/* 1. Large Project Image (16:10) + 2. Small Status Badge */}
      <Link
        href={`/projects/${project.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[#F1ECE3]"
      >
        <Image
          src={project.coverImage}
          alt={`${project.name} — ${project.location}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 31vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <span className="absolute left-3.5 top-3.5 rounded-full border border-[#E5DED2] bg-[#FAF8F3]/95 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#292B29]">
          {project.status}
        </span>
      </Link>

      {/* Card Body */}
      <div className="mt-5 flex flex-1 flex-col">
        {/* 3. Project Title */}
        <h3 className="font-editorial text-2xl font-normal leading-[1.15] text-[#292B29] transition-colors duration-300 group-hover:text-[#B79A6B] sm:text-[1.65rem]">
          <Link href={`/projects/${project.slug}`}>{project.name}</Link>
        </h3>

        {/* 4. Location */}
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#777168]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B79A6B]" />
          <span>{project.location}</span>
        </p>

        {/* 5. Short Description */}
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#777168]">
          {project.description}
        </p>

        {/* 6. Three-Column Project Information Row */}
        <div className="mt-5 grid grid-cols-3 gap-3 border-y border-[#E5DED2] py-3.5 text-left">
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#777168]">
              Type
            </p>
            <p className="mt-1 truncate text-xs font-medium text-[#292B29]">
              {project.category}
            </p>
          </div>
          <div className="min-w-0 border-x border-[#E5DED2] px-2.5">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#777168]">
              Status
            </p>
            <p className="mt-1 truncate text-xs font-medium text-[#292B29]">
              {project.status}
            </p>
          </div>
          <div className="min-w-0 pl-1">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#777168]">
              Timeline
            </p>
            <p className="mt-1 truncate text-xs font-medium text-[#292B29]">
              {project.completionYear ?? "Not specified"}
            </p>
          </div>
        </div>

        {/* 7. Full-Width Rounded Explore Project CTA */}
        <div className="mt-auto pt-5">
          <Link
            href={`/projects/${project.slug}`}
            className="group/cta flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#292B29] px-4 py-2.5 text-[clamp(0.6875rem,0.85vw,0.75rem)] font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors duration-300 hover:bg-[#B79A6B] hover:text-[#292B29] sm:px-6 sm:py-3 sm:tracking-[0.18em]"
          >
            <span>Explore Project</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover/cta:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}

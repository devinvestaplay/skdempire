"use client";

import { useState } from "react";
import Image from "next/image";
import { Quote } from "lucide-react";
import { Testimonial } from "@/types";
import { cn } from "@/lib/utils";

interface TestimonialCardProps {
  item: Testimonial;
  className?: string;
}

export function TestimonialCard({ item, className }: TestimonialCardProps) {
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <article className={cn("w-full", className)}>
      <button
        type="button"
        onClick={() => setIsRevealed((prev) => !prev)}
        aria-expanded={isRevealed}
        aria-label={`Read testimonial from ${item.customerName}`}
        className="group relative block aspect-[4/5] w-full overflow-hidden border border-border-subtle bg-bg-warm text-left focus-visible:outline-accent-gold cursor-pointer"
      >
        {/* Customer Photograph */}
        <Image
          src={item.customerPhoto}
          alt={`${item.customerName} — ${item.projectName}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={cn(
            "object-cover transition-all duration-700 ease-out",
            isRevealed
              ? "scale-[1.03] opacity-10"
              : "opacity-100 group-hover:scale-[1.03] group-hover:opacity-10"
          )}
        />

        {/* Default Photo State Gradient & Caption */}
        <div
          className={cn(
            "absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#292B29]/88 via-[#292B29]/25 to-transparent p-6 transition-opacity duration-500 sm:p-8",
            isRevealed
              ? "opacity-0"
              : "opacity-100 group-hover:opacity-0"
          )}
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent-gold">
            {item.projectName}
          </p>
          <h3 className="mt-1.5 font-editorial text-2xl font-normal text-text-on-dark">
            {item.customerName}
          </h3>
          {item.designation && (
            <p className="mt-1 text-xs text-text-muted-on-dark">
              {item.designation}
            </p>
          )}
          <span className="mt-4 inline-block text-[10px] uppercase tracking-[0.22em] text-text-on-dark/75">
            Hover or tap to read
          </span>
        </div>

        {/* Revealed Testimonial Overlay (Warm Ivory Architectural Surface) */}
        <div
          className={cn(
            "absolute inset-0 flex flex-col justify-between bg-bg-warm/95 p-6 transition-opacity duration-500 sm:p-8",
            isRevealed
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100"
          )}
        >
          <div className="flex items-center justify-between">
            <Quote className="h-5 w-5 text-accent-gold" aria-hidden="true" />
            <span className="text-[10px] uppercase tracking-[0.2em] text-text-secondary">
              {item.projectName}
            </span>
          </div>

          <blockquote className="font-editorial text-xl leading-relaxed text-text-primary sm:text-2xl">
            &ldquo;{item.testimonial}&rdquo;
          </blockquote>

          <div className="border-t border-border-subtle pt-4">
            <p className="text-sm font-medium text-text-primary">
              {item.customerName}
            </p>
            {item.designation && (
              <p className="mt-0.5 text-xs text-text-secondary">
                {item.designation}
              </p>
            )}
          </div>
        </div>
      </button>
    </article>
  );
}

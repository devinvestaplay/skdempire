"use client";

import { useState } from "react";
import Image from "next/image";
import { TeamMember } from "@/types";
import { cn } from "@/lib/utils";

interface TeamCardProps {
  member: TeamMember;
  className?: string;
}

export function TeamCard({ member, className }: TeamCardProps) {
  const [isTapOpen, setIsTapOpen] = useState(false);
  const hasQuote = Boolean(member.founderQuote);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-[12px] border border-[#E5DED2] bg-[#FAF8F3] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#C6A46A]/70 hover:shadow-[0_18px_40px_-14px_rgba(16,42,76,0.12)] sm:p-5",
        hasQuote && "hover:z-30 focus-within:z-30",
        isTapOpen && "z-30",
        className
      )}
    >
      {/* Portrait Container (hover/focus/tap triggers Founder Speech Bubble when present) */}
      <div
        className={cn("relative", hasQuote && "group/photo")}
        onMouseLeave={() => setIsTapOpen(false)}
      >
        <div
          tabIndex={hasQuote ? 0 : undefined}
          role={hasQuote ? "button" : undefined}
          aria-expanded={hasQuote ? isTapOpen : undefined}
          aria-label={
            hasQuote ? `View founder note from ${member.name}` : undefined
          }
          onClick={hasQuote ? () => setIsTapOpen((prev) => !prev) : undefined}
          onKeyDown={
            hasQuote
              ? (e) => {
                  if (e.key === "Escape") setIsTapOpen(false);
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setIsTapOpen((prev) => !prev);
                  }
                }
              : undefined
          }
          className={cn(
            "relative aspect-[4/5] w-full overflow-hidden rounded-[8px] bg-bg-warm",
            hasQuote && "cursor-pointer focus-visible:outline-[#C6A46A]"
          )}
        >
          <Image
            src={member.photo}
            alt={`${member.name}, ${member.designation}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </div>

        {/* Floating Speech-Bubble Popup (Desktop: right side with lower-left tapered tail; Mobile: compact below portrait) */}
        {member.founderQuote && (
          <div
            role="tooltip"
            className={cn(
              "pointer-events-none absolute z-40 transition-opacity duration-300 ease-out motion-reduce:transition-none",
              // Mobile & Tablet (< lg): centered overlay below/over bottom of portrait, zero horizontal overflow
              "left-1/2 top-[calc(100%-12px)] w-[min(92vw,340px)] -translate-x-1/2",
              // Desktop (lg+): 470-490px wide on RIGHT side of Pawan Mishra's portrait, slightly above vertical center
              "lg:left-[calc(100%-8px)] lg:top-[42%] lg:w-[470px] lg:translate-x-0 lg:-translate-y-1/2 xl:w-[490px]",
              isTapOpen
                ? "visible opacity-100"
                : "invisible opacity-0 group-hover/photo:visible group-hover/photo:opacity-100 group-focus-within/photo:visible group-focus-within/photo:opacity-100"
            )}
          >
            <div
              className={cn(
                "relative drop-shadow-[0_22px_44px_rgba(16,42,76,0.18)] transition-transform duration-300 ease-out motion-reduce:transition-none",
                isTapOpen
                  ? "scale-100 translate-y-0"
                  : "scale-95 translate-y-1.5 group-hover/photo:scale-100 group-hover/photo:translate-y-0 group-focus-within/photo:scale-100 group-focus-within/photo:translate-y-0"
              )}
            >
              {/* Custom SVG Speech Bubble Outline with Long Tapered Lower-Left Tail (Desktop) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 500 260"
                preserveAspectRatio="none"
                className="pointer-events-none hidden h-full w-full lg:block lg:absolute lg:inset-0"
              >
                <path
                  d="
                    M 54 14
                    L 474 14
                    Q 494 14 494 34
                    L 494 202
                    Q 494 222 474 222
                    Q 280 227 112 222
                    Q 88 222 68 220
                    C 48 232 24 246 4 256
                    C 22 234 36 218 40 198
                    L 34 34
                    Q 34 14 54 14
                    Z
                  "
                  fill="#FAF8F3"
                  stroke="#C6A46A"
                  strokeWidth="1.4"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              {/* Mobile/Tablet Compact Bubble Surface */}
              <div className="rounded-[18px] border border-[#C6A46A] bg-[#FAF8F3] p-5 lg:border-0 lg:bg-transparent lg:pl-14 lg:pr-8 lg:pt-7 lg:pb-10">
                <p className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B79A6B]">
                  Founder&apos;s Note &middot; Since 2011
                </p>

                <blockquote className="relative z-10 mt-2.5 font-editorial text-lg leading-[1.38] text-[#102A4C] sm:text-xl lg:text-[21px]">
                  &ldquo;{member.founderQuote}&rdquo;
                </blockquote>

                <div className="relative z-10 mt-4 flex items-center justify-between gap-3 border-t border-[#C6A46A]/35 pt-3">
                  <span className="text-xs font-semibold text-[#102A4C]">
                    {member.name}
                  </span>
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#B79A6B]">
                    {member.designation}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-1 flex-col border-t border-[#C6A46A]/45 pt-4">
        <h3 className="font-editorial text-2xl font-normal text-[#102A4C]">
          {member.name}
        </h3>
        <p className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-[#B79A6B]">
          {member.designation}
        </p>

        {(member.experience || member.foundedSince) && (
          <p className="mt-2 text-xs font-medium text-[#102A4C]/80">
            {[member.experience, member.foundedSince]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}

        {member.biography && (
          <p className="mt-3 text-sm leading-relaxed text-[#292D32]/85">
            {member.biography}
          </p>
        )}
      </div>
    </article>
  );
}

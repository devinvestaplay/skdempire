import { RefObject } from "react";
import { cn } from "@/lib/utils";

interface HeroProgressIndicatorProps {
  activeIndex: number;
  total: number;
  progressRef?: RefObject<HTMLDivElement | null>;
}

export function HeroProgressIndicator({
  activeIndex,
  total,
  progressRef,
}: HeroProgressIndicatorProps) {
  const displayIndex = activeIndex >= 0 ? activeIndex + 1 : 1;
  const formattedCurrent = String(displayIndex).padStart(2, "0");
  const formattedTotal = String(total).padStart(2, "0");

  return (
    <div
      ref={progressRef}
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 bottom-4 z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 md:bottom-6 md:px-10 lg:px-16"
    >
      <div className="flex items-center gap-4">
        <span className="font-sans text-xs font-medium tracking-[0.22em] text-[#FAF8F3]">
          {formattedCurrent} / {formattedTotal}
        </span>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {Array.from({ length: total }).map((_, idx) => (
            <span
              key={idx}
              className={cn(
                "h-[2px] transition-all duration-300",
                idx === activeIndex
                  ? "w-8 bg-[#B79A6B]"
                  : "w-3 bg-[#FAF8F3]/40"
              )}
            />
          ))}
        </div>
      </div>

      <span className="hidden text-[10px] font-medium uppercase tracking-[0.24em] text-[#FAF8F3]/80 sm:inline-block">
        Delivered Landmarks
      </span>
    </div>
  );
}

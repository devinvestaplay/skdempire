"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import {
  Building2,
  Check,
  Cpu,
  Factory,
  Landmark,
  Lock,
  RotateCcw,
  Route,
  Trees,
  Waves,
} from "lucide-react";
import {
  ActivationZone,
  ActivationZoneIcon,
} from "@/data/dholeraActivationZones";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface ActivationAreaDetailsProps {
  zone: ActivationZone;
  isLocked: boolean;
  onReset: () => void;
}

const ICON_MAP: Record<
  ActivationZoneIcon,
  React.ComponentType<{ className?: string }>
> = {
  factory: Factory,
  building: Building2,
  trees: Trees,
  landmark: Landmark,
  cpu: Cpu,
  waves: Waves,
  route: Route,
};

export function ActivationAreaDetails({
  zone,
  isLocked,
  onReset,
}: ActivationAreaDetailsProps) {
  const prefersReducedMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const lastZoneIdRef = useRef<string>(zone.id);

  useEffect(() => {
    if (lastZoneIdRef.current === zone.id) return;
    lastZoneIdRef.current = zone.id;

    if (prefersReducedMotion) return;
    const panelEl = panelRef.current;
    if (!panelEl) return;

    const detailElements = panelEl.querySelectorAll("[data-detail-anim]");
    if (detailElements.length === 0) return;

    const tween = gsap.fromTo(
      detailElements,
      { autoAlpha: 0, y: 12 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.35,
        stagger: 0.05,
        ease: "power2.out",
        overwrite: "auto",
        clearProps: "transform",
      }
    );

    return () => {
      tween.kill();
    };
  }, [zone.id, prefersReducedMotion]);

  const Icon = ICON_MAP[zone.icon];

  return (
    <aside
      ref={panelRef}
      aria-live="polite"
      className="flex flex-col rounded-[12px] border border-[#DFCFB2] bg-[#FFFCF7] p-6 shadow-[0_12px_36px_-14px_rgba(32,55,86,0.08)] sm:p-8"
    >
      {/* Top Label Row */}
      <div className="flex items-center justify-between gap-4 border-b border-[#DFCFB2] pb-3.5 text-[11px] font-medium uppercase tracking-[0.2em]">
        <span className="text-[#777168]">SELECTED LAND USE</span>
        <span className="inline-flex items-center gap-1.5 text-[#B79A6B]">
          {isLocked ? (
            <>
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>LOCKED</span>
            </>
          ) : (
            <span>LIVE EXPLORER</span>
          )}
        </span>
      </div>

      {/* Illustration Visual Container */}
      <div
        data-detail-anim
        className="mt-6 flex items-center justify-between rounded-[10px] border border-[#DFCFB2] bg-[#FAF8F3] p-5"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#DFCFB2] bg-[#FFFFFF] text-[#203756]">
            <Icon className="h-6 w-6 stroke-[1.5] text-[#B79A6B]" />
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#777168]">
              Category
            </p>
            <p className="mt-0.5 text-sm font-medium text-[#203756]">
              {zone.category}
            </p>
          </div>
        </div>

        <span
          aria-hidden="true"
          className="h-5 w-5 rounded-full border border-[#292B29]/20"
          style={{ backgroundColor: zone.color }}
        />
      </div>

      {/* Zone Title */}
      <div data-detail-anim className="mt-6 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="h-3 w-3 shrink-0 rounded-full border border-[#292B29]/20"
          style={{ backgroundColor: zone.color }}
        />
        <h3 className="font-editorial text-3xl font-normal leading-tight text-[#203756] sm:text-4xl">
          {zone.name}
        </h3>
      </div>

      {/* Description */}
      <p
        data-detail-anim
        className="mt-3 text-sm leading-relaxed text-[#292B29] sm:text-[15px]"
      >
        {zone.description}
      </p>

      {/* Planning Highlights */}
      <div data-detail-anim className="mt-6 border-t border-[#DFCFB2] pt-5">
        <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#777168]">
          Planning Highlights
        </p>
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {zone.highlights.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2.5 rounded-[8px] border border-[#DFCFB2] bg-[#FAF8F3] px-3.5 py-2.5 text-xs font-medium text-[#292B29]"
            >
              <Check
                className="h-3.5 w-3.5 shrink-0 text-[#B79A6B]"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Footer Note & Reset Selection */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#DFCFB2] pt-5">
        <p className="text-[11px] text-[#777168]">
          {isLocked
            ? "Selection locked. Click another zone or reset."
            : "Hover over the map or click a zone to lock."}
        </p>

        <button
          type="button"
          onClick={onReset}
          disabled={!isLocked}
          className="inline-flex items-center gap-2 rounded-[6px] border border-[#DFCFB2] bg-[#FAF8F3] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#203756] transition-colors duration-200 hover:border-[#B79A6B] hover:bg-[#B79A6B]/10 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Selection</span>
        </button>
      </div>
    </aside>
  );
}

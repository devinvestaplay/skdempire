"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_ZONE_ID,
  DHOLERA_ACTIVATION_ZONES,
} from "@/data/dholeraActivationZones";
import { ActivationAreaMap } from "./ActivationAreaMap";
import { ActivationAreaLegend } from "./ActivationAreaLegend";
import { ActivationAreaDetails } from "./ActivationAreaDetails";

export function InteractiveActivationArea() {
  const [hoveredZoneId, setHoveredZoneId] = useState<string | null>(null);
  const [lockedZoneId, setLockedZoneId] = useState<string | null>(null);

  const activeZoneId = lockedZoneId ?? hoveredZoneId ?? DEFAULT_ZONE_ID;

  const activeZone = useMemo(
    () =>
      DHOLERA_ACTIVATION_ZONES.find((z) => z.id === activeZoneId) ??
      DHOLERA_ACTIVATION_ZONES[0],
    [activeZoneId]
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && lockedZoneId !== null) {
        setLockedZoneId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lockedZoneId]);

  const handleSelectZone = (zoneId: string) => {
    setLockedZoneId(zoneId);
  };

  const handleReset = () => {
    setLockedZoneId(null);
    setHoveredZoneId(null);
  };

  return (
    <section
      id="activation-area-explorer"
      aria-labelledby="activation-area-heading"
      className="border-t border-[#E5DED2] bg-[#FAF8F3] px-5 py-[40px] sm:px-6 md:px-10 md:py-[64px]"
    >
      <div className="mx-auto w-full max-w-[1360px]">
        {/* Centered Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#B79A6B] sm:text-xs">
            EXPLORE THE MASTER PLAN
          </p>
          <h2
            id="activation-area-heading"
            className="mt-2.5 font-editorial text-[32px] font-normal leading-[1.1] tracking-[-0.015em] text-[#203756] sm:text-[38px] md:text-[48px]"
          >
            Dholera SIR Activation Area
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#777168] sm:text-base">
            Explore the planned industrial, residential, infrastructure, and
            green-space zones within Dholera&apos;s Activation Area.
          </p>
        </div>

        {/* Two-Column Interactive Explorer (55% Left Map / 45% Right Details) */}
        <div className="mt-[24px] grid grid-cols-1 items-start gap-[24px] md:mt-[32px] lg:grid-cols-12">
          {/* Left Panel: Permanent Map + Legend */}
          <div className="rounded-[12px] border border-[#DFCFB2] bg-[#FFFCF7] p-5 shadow-[0_12px_36px_-14px_rgba(32,55,86,0.08)] sm:p-6 lg:col-span-7">
            <ActivationAreaMap
              zones={DHOLERA_ACTIVATION_ZONES}
              activeZoneId={activeZoneId}
              lockedZoneId={lockedZoneId}
              onHoverZone={setHoveredZoneId}
              onSelectZone={handleSelectZone}
              onResetLock={handleReset}
            />
            <ActivationAreaLegend
              zones={DHOLERA_ACTIVATION_ZONES}
              activeZoneId={activeZoneId}
              lockedZoneId={lockedZoneId}
              onSelectZone={handleSelectZone}
            />
          </div>

          {/* Right Panel: Dynamic Land-Use Details */}
          <div className="lg:col-span-5">
            <ActivationAreaDetails
              zone={activeZone}
              isLocked={lockedZoneId !== null}
              onReset={handleReset}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

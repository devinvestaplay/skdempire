"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ActivationZone,
  MAP_DIMENSIONS,
} from "@/data/dholeraActivationZones";

interface ActivationAreaMapProps {
  zones: ActivationZone[];
  activeZoneId: string;
  lockedZoneId: string | null;
  onHoverZone: (zoneId: string | null) => void;
  onSelectZone: (zoneId: string) => void;
  onResetLock: () => void;
}

export function ActivationAreaMap({
  zones,
  activeZoneId,
  lockedZoneId,
  onHoverZone,
  onSelectZone,
  onResetLock,
}: ActivationAreaMapProps) {
  const [tooltip, setTooltip] = useState<{
    name: string;
    color: string;
    x: number;
    y: number;
  } | null>(null);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    setTooltip((prev) => (prev ? { ...prev, x, y } : null));
  };

  return (
    <div>
      {/* Map Header */}
      <div className="mb-4 flex items-center justify-between gap-4 border-b border-[#DFCFB2] pb-3 text-[11px] font-medium uppercase tracking-[0.2em]">
        <span className="text-[#203756]">ACTIVATION AREA MAP</span>
        <span className="text-[#B79A6B]">INTERACTIVE MASTER PLAN</span>
      </div>

      {/* Permanent Original Map + Aligned SVG Overlay */}
      <div
        className="relative w-full select-none overflow-hidden rounded-[8px] bg-[#FFFFFF]"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => {
          onHoverZone(null);
          setTooltip(null);
        }}
      >
        <Image
          src="/images/projects/dholera-activation-land-map.webp"
          alt="Dholera SIR Activation Area Master Plan"
          width={MAP_DIMENSIONS.width}
          height={MAP_DIMENSIONS.height}
          className="h-auto w-full object-contain"
          priority={false}
        />

        <svg
          viewBox={`0 0 ${MAP_DIMENSIONS.width} ${MAP_DIMENSIONS.height}`}
          className="absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid meet"
          role="group"
          aria-label="Interactive land-use zones"
        >
          {zones.map((zone) => {
            const isZoneActive = activeZoneId === zone.id;
            const isZoneLocked = lockedZoneId === zone.id;

            return zone.paths.map((d, idx) => (
              <path
                key={`${zone.id}-${idx}`}
                d={d}
                className="map-zone"
                data-active={isZoneActive ? "true" : "false"}
                role={idx === 0 ? "button" : undefined}
                tabIndex={idx === 0 ? 0 : -1}
                aria-label={idx === 0 ? `${zone.name} land-use zone` : undefined}
                aria-pressed={idx === 0 ? isZoneLocked : undefined}
                onMouseEnter={(e) => {
                  onHoverZone(zone.id);
                  const container =
                    e.currentTarget.ownerSVGElement?.parentElement;
                  if (container) {
                    const rect = container.getBoundingClientRect();
                    setTooltip({
                      name: zone.name,
                      color: zone.color,
                      x: e.clientX - rect.left,
                      y: e.clientY - rect.top,
                    });
                  }
                }}
                onClick={() => onSelectZone(zone.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectZone(zone.id);
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    onResetLock();
                  }
                }}
              />
            ));
          })}
        </svg>

        {/* Subtle Cursor Tooltip */}
        {tooltip && (
          <div
            aria-hidden="true"
            style={{
              left: `${Math.min(tooltip.x + 14, 420)}px`,
              top: `${Math.max(tooltip.y - 38, 10)}px`,
            }}
            className="pointer-events-none absolute z-20 hidden items-center gap-2 rounded-[6px] border border-[#DFCFB2] bg-[#FFFCF7]/95 px-3 py-1.5 text-xs font-medium text-[#203756] shadow-md md:flex"
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#292B29]/20"
              style={{ backgroundColor: tooltip.color }}
            />
            <span>{tooltip.name}</span>
          </div>
        )}
      </div>
    </div>
  );
}

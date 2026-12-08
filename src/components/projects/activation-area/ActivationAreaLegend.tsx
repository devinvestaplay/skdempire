"use client";

import { ActivationZone } from "@/data/dholeraActivationZones";
import { cn } from "@/lib/utils";

interface ActivationAreaLegendProps {
  zones: ActivationZone[];
  activeZoneId: string;
  lockedZoneId: string | null;
  onSelectZone: (zoneId: string) => void;
}

export function ActivationAreaLegend({
  zones,
  activeZoneId,
  lockedZoneId,
  onSelectZone,
}: ActivationAreaLegendProps) {
  return (
    <div className="mt-5 border-t border-[#DFCFB2] pt-4">
      <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#777168]">
        Land-Use Categories
      </p>
      <div
        role="group"
        aria-label="Select land-use category"
        className="flex flex-wrap gap-2"
      >
        {zones.map((zone) => {
          const isActive = activeZoneId === zone.id;
          const isLocked = lockedZoneId === zone.id;

          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone(zone.id)}
              aria-pressed={isLocked}
              className={cn(
                "inline-flex items-center gap-2 rounded-[8px] border px-3 py-2 text-xs transition-all duration-200 cursor-pointer",
                isActive
                  ? "border-[#B79A6B] bg-[#B79A6B]/15 font-semibold text-[#203756]"
                  : "border-[#DFCFB2] bg-[#FAF8F3] font-medium text-[#292B29] hover:border-[#B79A6B]"
              )}
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#292B29]/20"
                style={{ backgroundColor: zone.color }}
              />
              <span>{zone.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

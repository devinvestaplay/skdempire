'use client';

import { Layers } from 'lucide-react';
import { useAdmin } from './AdminContext';

export function ModulePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const { activeSite } = useAdmin();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B79A6B]">
          {activeSite ? activeSite.name : 'SKD CMS'}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0D1F38]">
          {title}
        </h1>
      </div>

      <div className="rounded-2xl border border-dashed border-[#D6CEC0] bg-white p-12 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FAF8F3] text-[#B79A6B] ring-1 ring-[#E5DED2]">
          <Layers className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-[#0D1F38]">
          Not implemented yet
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#777168]">
          {description}
        </p>
      </div>
    </div>
  );
}

"use client";

export function ScrollIndicator() {
  return (
    <a
      href="#dholera"
      aria-label="Scroll to Ongoing Development"
      className="group inline-flex flex-col items-center gap-3 text-[#102A4C]/85 transition-colors duration-300 hover:text-[#102A4C]"
    >
      <span className="text-[10px] font-semibold uppercase tracking-[0.28em]">
        Scroll
      </span>
      <span className="relative h-10 w-px overflow-hidden bg-[#102A4C]/25">
        <span className="absolute left-0 top-0 h-1/2 w-full bg-[#C6A46A] transition-transform duration-500 group-hover:translate-y-full" />
      </span>
    </a>
  );
}

import Image from "next/image";
import { GrowthDriverItem } from "@/data/growthDriversData";

interface GrowthDriverCardProps {
  item: GrowthDriverItem;
}

export function GrowthDriverCard({ item }: GrowthDriverCardProps) {
  return (
    <article
      data-growth-card
      className="group flex items-center gap-4 rounded-[12px] border border-[#DFCFB2] bg-[#FFFCF6] p-4 shadow-[0_10px_28px_-14px_rgba(32,55,86,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-[#B79A6B] hover:shadow-[0_18px_36px_-14px_rgba(32,55,86,0.18)] sm:gap-5 sm:p-5 md:min-h-[160px]"
    >
      {/* Circular Illustration */}
      <div
        data-growth-illustration
        className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-full md:h-[92px] md:w-[92px]"
      >
        <Image
          src={item.illustration}
          alt={item.alt}
          fill
          sizes="(max-width: 768px) 76px, 92px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>

      {/* Text Content */}
      <div className="min-w-0 flex-1">
        <h3 className="font-sans text-base font-semibold leading-snug text-[#203756] sm:text-[17px]">
          {item.title}
        </h3>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#292B29] sm:text-sm">
          {item.description}
        </p>
      </div>
    </article>
  );
}

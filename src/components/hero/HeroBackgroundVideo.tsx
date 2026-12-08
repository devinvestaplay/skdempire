import Image from "next/image";

export function HeroBackgroundVideo() {
  return (
    <div className="absolute inset-0 z-0 h-full w-full overflow-hidden bg-[#F8F6F1]">
      {/* Poster Fallback Layer */}
      <Image
        src="/images/hero-poster.webp"
        alt="SKD Empire architectural landscape"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />

      {/* Layer 1: Continuous Full-Viewport Background Video (unchanged) */}
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/images/hero-poster.webp"
        aria-hidden="true"
        className="relative z-10 h-full w-full object-cover"
      >
        <source src="/videos/hero.mp4" type="video/mp4" />
      </video>

      {/* Layer 2 (Desktop): Lighter Left-to-Right Ivory / Sky Blue Readability Veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 hidden md:block"
        style={{
          background:
            "linear-gradient(90deg, rgba(248, 246, 241, 0.52) 0%, rgba(220, 229, 240, 0.34) 24%, rgba(248, 246, 241, 0.10) 44%, transparent 60%)",
        }}
      />

      {/* Layer 2 (Mobile): Lighter Top-to-Bottom Ivory / Sky Blue Readability Veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 md:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(248, 246, 241, 0.56) 0%, rgba(220, 229, 240, 0.34) 44%, transparent 76%)",
        }}
      />
    </div>
  );
}

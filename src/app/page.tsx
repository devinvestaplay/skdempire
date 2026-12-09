import { Suspense } from "react";
import { HeroSection } from "@/components/sections/HeroSection";
import { DholeraProjectSection } from "@/components/sections/DholeraProjectSection";
import { FlagshipProjectSection } from "@/components/sections/FlagshipProjectSection";
import { DeliveredProjectsSection } from "@/components/sections/DeliveredProjectsSection";
import { TeamSection } from "@/components/sections/TeamSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <DholeraProjectSection />
      <Suspense fallback={null}>
        <FlagshipProjectSection />
      </Suspense>
      <Suspense fallback={null}>
        <DeliveredProjectsSection />
      </Suspense>
      <TeamSection />
      <TestimonialsSection />
    </>
  );
}

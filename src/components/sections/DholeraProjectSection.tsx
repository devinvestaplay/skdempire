import { Container } from "@/components/ui/Container";
import { DHOLERA_PROJECT } from "@/data/projects";
import { DholeraVisionCarousel } from "@/components/sections/dholera/DholeraVisionCarousel";

export function DholeraProjectSection() {
  return (
    <section
      id="dholera"
      aria-labelledby="dholera-section-heading"
      className="bg-[#FAF8F3] pt-8 pb-5 md:pt-11 md:pb-6 lg:pt-[56px] lg:pb-8"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#B79A6B]">
            SKD EMPIRE &middot; FLAGSHIP ONGOING DEVELOPMENT
          </p>
          <h2
            id="dholera-section-heading"
            className="mt-3 font-editorial text-3xl font-normal leading-[1.12] tracking-[-0.01em] text-[#292B29] sm:text-4xl lg:text-5xl"
          >
            Discover the Dholera Vision
          </h2>
          <span
            aria-hidden="true"
            className="mx-auto mt-5 block h-px w-16 bg-[#B79A6B]"
          />
          <p className="mt-5 text-sm leading-relaxed text-[#777168] sm:text-base">
            {DHOLERA_PROJECT.description}
          </p>
        </div>

        <div className="mt-8">
          <DholeraVisionCarousel project={DHOLERA_PROJECT} />
        </div>
      </Container>
    </section>
  );
}

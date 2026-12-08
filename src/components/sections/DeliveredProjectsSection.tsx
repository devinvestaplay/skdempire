import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DeliveredProjectsGrid } from "@/components/sections/DeliveredProjectsGrid";
import { DELIVERED_PORTFOLIO_PROJECTS } from "@/data/projects";

export function DeliveredProjectsSection() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="border-t border-[#E5DED2] bg-[#FAF8F3] py-5 md:py-6 lg:py-8"
    >
      <Container>
        <SectionHeading
          id="projects-heading"
          align="center"
          eyebrow="Delivered Portfolio"
          title="Completed Developments"
          description="Explore SKD Empire's portfolio of six completed developments across the YEIDA region, featuring residential plots, apartment developments, and plotted communities along the Yamuna Expressway."
        />

        <DeliveredProjectsGrid projects={DELIVERED_PORTFOLIO_PROJECTS} />
      </Container>
    </section>
  );
}

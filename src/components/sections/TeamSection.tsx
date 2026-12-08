import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TeamCard } from "@/components/cards/TeamCard";
import { TEAM_MEMBERS } from "@/data/team";

export function TeamSection() {
  return (
    <section
      id="team"
      aria-labelledby="team-heading"
      className="border-t border-border-subtle bg-bg-secondary py-5 md:py-6 lg:py-8"
    >
      <Container>
        <SectionHeading
          id="team-heading"
          eyebrow="Leadership"
          title="Our Team"
          description="Placeholder introduction: Guided by experienced leadership dedicated to architectural discipline, execution clarity, and long-term trust."
        />

        <div className="mt-8 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {TEAM_MEMBERS.map((member) => (
            <TeamCard key={member.id} member={member} />
          ))}
        </div>
      </Container>
    </section>
  );
}

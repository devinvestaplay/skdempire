import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TeamCard } from "@/components/cards/TeamCard";
import {
  DEFAULT_TEAM_SECTION,
  type TeamSectionContent,
} from "@/lib/cms/pages";

export function TeamSection({
  content = DEFAULT_TEAM_SECTION,
}: {
  content?: TeamSectionContent;
} = {}) {
  return (
    <section
      id="team"
      aria-labelledby="team-heading"
      className="border-t border-border-subtle bg-bg-secondary py-5 md:py-6 lg:py-8"
    >
      <Container>
        <SectionHeading
          id="team-heading"
          eyebrow={content.eyebrowText}
          title={content.heading}
          description={content.description}
        />

        <div className="mt-8 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {content.members.map((member) => (
            <TeamCard key={member.id} member={member} />
          ))}
        </div>
      </Container>
    </section>
  );
}

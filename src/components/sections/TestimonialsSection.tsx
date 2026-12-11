import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TestimonialCard } from "@/components/cards/TestimonialCard";
import { getMergedTestimonials } from "@/lib/cms/testimonials";

export async function TestimonialsSection() {
  const testimonials = await getMergedTestimonials();

  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="border-t border-border-subtle bg-bg-primary pt-5 pb-8 md:pt-6 md:pb-12 lg:pt-8 lg:pb-12"
    >
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="testimonials-heading"
            eyebrow="Client Perspectives"
            title="Voices of Trust"
            description="Every relationship is built on confidence, transparency, and a shared vision for the future. Discover the experiences and perspectives of those who have placed their trust in SKD Empire."
          />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-10">
          {testimonials.map((item) => (
            <TestimonialCard key={item.id} item={item} />
          ))}
        </div>
      </Container>
    </section>
  );
}

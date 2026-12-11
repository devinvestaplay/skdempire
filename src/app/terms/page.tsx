import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { getLegalPageContent } from "@/lib/cms/pages";
import { buildPageMetadata } from "@/lib/cms/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("terms", {
    routePath: "/terms",
    title: "Terms & Conditions",
    description: "Placeholder Terms and Conditions for SKD Empire.",
  });
}

export default async function TermsPage() {
  const content = await getLegalPageContent("terms", {
    eyebrowText: "Legal",
    heading: "Terms & Conditions",
    introParagraph:
      "Placeholder content: This Terms & Conditions page is a structural placeholder for SKD Empire. All architectural visuals, project descriptions, and sample texts on this Phase 1 build are illustrative placeholders only.",
    blocks: [],
  });

  return (
    <section className="bg-bg-primary pt-32 pb-24 md:pt-40 md:pb-32">
      <Container className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-gold">
          {content.eyebrowText}
        </p>
        <h1 className="mt-3 font-editorial text-4xl font-normal text-text-primary sm:text-5xl">
          {content.heading}
        </h1>
        <p className="mt-6 text-base leading-relaxed text-text-secondary">
          {content.introParagraph}
        </p>
        {content.blocks.length > 0 && (
          <div className="mt-8 space-y-6 text-base leading-relaxed text-text-secondary">
            {content.blocks.map((block, idx) => (
              <section key={`${block.heading}-${idx}`}>
                <h2 className="font-serif text-2xl text-text-primary">
                  {block.heading}
                </h2>
                <p className="mt-2">{block.body}</p>
              </section>
            ))}
          </div>
        )}
        <div className="mt-10">
          <Link
            href="/"
            className="text-xs font-medium uppercase tracking-[0.18em] text-text-primary underline underline-offset-4 hover:text-accent-gold"
          >
            Return to Homepage
          </Link>
        </div>
      </Container>
    </section>
  );
}

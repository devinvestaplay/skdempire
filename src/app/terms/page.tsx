import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Placeholder Terms and Conditions for SKD Empire.",
};

export default function TermsPage() {
  return (
    <section className="bg-bg-primary pt-32 pb-24 md:pt-40 md:pb-32">
      <Container className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-gold">
          Legal
        </p>
        <h1 className="mt-3 font-editorial text-4xl font-normal text-text-primary sm:text-5xl">
          Terms &amp; Conditions
        </h1>
        <p className="mt-6 text-base leading-relaxed text-text-secondary">
          Placeholder content: This Terms &amp; Conditions page is a structural
          placeholder for SKD Empire. All architectural visuals, project
          descriptions, and sample texts on this Phase 1 build are illustrative
          placeholders only.
        </p>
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

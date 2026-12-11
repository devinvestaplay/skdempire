import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { getLegalPageContent } from "@/lib/cms/pages";
import { buildPageMetadata } from "@/lib/cms/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("cookie-policy", {
    routePath: "/cookie-policy",
    title: "Cookie Policy",
    description: "Cookie categories and consent choices used by SKD Empire.",
  });
}

export default async function CookiePolicyPage() {
  const content = await getLegalPageContent("cookie-policy", {
    eyebrowText: "Legal",
    heading: "Cookie Policy",
    introParagraph: "Cookie categories and consent choices used by SKD Empire.",
    blocks: [
      {
        heading: "Essential",
        body: "skd_cookie_consent is a first-party cookie used to remember your consent categories, consent version, timestamp, and expiry. It is set for 180 days and is not used to store enquiry form details.",
      },
      {
        heading: "Analytics",
        body: "Analytics is off by default. Google tags are not active until analytics consent is granted and a corresponding environment measurement ID is configured. Google Consent Mode signals analytics_storage as denied or granted according to your choice.",
      },
      {
        heading: "Marketing",
        body: "Marketing is off by default. No marketing or advertising script is currently installed. Google Consent Mode ad-related signals are updated when supported Google tags are configured.",
      },
      {
        heading: "Manage or withdraw",
        body: "Open Cookie Preferences in the footer, change optional categories, and save. Select Withdraw Consent to reset optional choices and remove the consent cookie. You can also clear this website's cookies in your browser.",
      },
    ],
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
        <div className="mt-8 space-y-8 text-base leading-relaxed text-text-secondary">
          {content.blocks.map((block, idx) => (
            <section key={`${block.heading}-${idx}`}>
              <h2 className="font-serif text-2xl text-text-primary">
                {block.heading}
              </h2>
              <p className="mt-2">{block.body}</p>
            </section>
          ))}
        </div>
        <div className="mt-10 flex gap-6">
          <Link
            href="/privacy-policy"
            className="text-xs font-medium uppercase tracking-[0.18em] text-text-primary underline underline-offset-4 hover:text-accent-gold"
          >
            Privacy Policy
          </Link>
          <Link
            href="/"
            className="text-xs font-medium uppercase tracking-[0.18em] text-text-primary underline underline-offset-4 hover:text-accent-gold"
          >
            Return Home
          </Link>
        </div>
      </Container>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { getLegalPageContent } from "@/lib/cms/pages";
import { buildPageMetadata } from "@/lib/cms/seo";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("privacy-policy", {
    routePath: "/privacy-policy",
    title: "Privacy Policy",
    description: "How SKD Empire handles enquiry information and privacy choices.",
  });
}

export default async function PrivacyPolicyPage() {
  const content = await getLegalPageContent("privacy-policy", {
    eyebrowText: "Legal",
    heading: "Privacy Policy",
    introParagraph:
      "SKD Empire uses the information you submit through enquiry forms to respond to your request and provide relevant project information. Enquiry details are sent only to the endpoint configured by the website operator; they are not stored in this website's cookie consent record.",
    blocks: [
      {
        heading: "Data you provide",
        body: "Enquiry forms may request your name, email address, mobile number, project interest, message, and explicit permission to be contacted. Please do not include sensitive personal information in free-text enquiry fields.",
      },
      {
        heading: "Cookies and tracking",
        body: "This website stores one first-party consent cookie to remember privacy choices for 180 days. Optional analytics and marketing categories are disabled by default. No analytics or advertising scripts are currently installed in the source website. Google Analytics or Google Tag Manager can only load after consent when explicitly configured by environment settings.",
      },
      {
        heading: "Your choices",
        body: "You can accept, reject, or customize optional categories before browsing analytics or marketing features. Use Cookie Preferences in the footer to update or withdraw consent at any time. Clearing the consent cookie or allowing it to expire will restore the first-visit consent prompt.",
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
        <p className="mt-6 text-base leading-relaxed text-text-secondary">
          {content.introParagraph}
        </p>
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

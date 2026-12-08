import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How SKD Empire handles enquiry information and privacy choices.",
};

export default function PrivacyPolicyPage() {
  return (
    <section className="bg-bg-primary pt-32 pb-24 md:pt-40 md:pb-32">
      <Container className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-gold">
          Legal
        </p>
        <h1 className="mt-3 font-editorial text-4xl font-normal text-text-primary sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-6 text-base leading-relaxed text-text-secondary">
          SKD Empire uses the information you submit through enquiry forms to
          respond to your request and provide relevant project information.
          Enquiry details are sent only to the endpoint configured by the
          website operator; they are not stored in this website&apos;s cookie
          consent record.
        </p>
        <div className="mt-8 space-y-6 text-base leading-relaxed text-text-secondary">
          <section>
            <h2 className="font-serif text-2xl text-text-primary">Data you provide</h2>
            <p className="mt-2">
              Enquiry forms may request your name, email address, mobile number,
              project interest, message, and explicit permission to be contacted.
              Please do not include sensitive personal information in free-text
              enquiry fields.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-text-primary">Cookies and tracking</h2>
            <p className="mt-2">
              This website stores one first-party consent cookie to remember
              privacy choices for 180 days. Optional analytics and marketing
              categories are disabled by default. No analytics or advertising
              scripts are currently installed in the source website. Google
              Analytics or Google Tag Manager can only load after consent when
              explicitly configured by environment settings.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-text-primary">Your choices</h2>
            <p className="mt-2">
              You can accept, reject, or customize optional categories before
              browsing analytics or marketing features. Use
              <strong> Cookie Preferences</strong> in the footer to update or
              withdraw consent at any time. Clearing the consent cookie or
              allowing it to expire will restore the first-visit consent prompt.
            </p>
          </section>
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

import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Cookie categories and consent choices used by SKD Empire.",
};

export default function CookiePolicyPage() {
  return (
    <section className="bg-bg-primary pt-32 pb-24 md:pt-40 md:pb-32">
      <Container className="max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-gold">
          Legal
        </p>
        <h1 className="mt-3 font-editorial text-4xl font-normal text-text-primary sm:text-5xl">
          Cookie Policy
        </h1>
        <div className="mt-8 space-y-8 text-base leading-relaxed text-text-secondary">
          <section>
            <h2 className="font-serif text-2xl text-text-primary">Essential</h2>
            <p className="mt-2">
              <strong>skd_cookie_consent</strong> is a first-party cookie used
              to remember your consent categories, consent version, timestamp,
              and expiry. It is set for 180 days and is not used to store
              enquiry form details.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-text-primary">Analytics</h2>
            <p className="mt-2">
              Analytics is off by default. Google tags are not active until
              analytics consent is granted and a corresponding environment
              measurement ID is configured. Google Consent Mode signals
              analytics_storage as denied or granted according to your choice.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-text-primary">Marketing</h2>
            <p className="mt-2">
              Marketing is off by default. No marketing or advertising script
              is currently installed. Google Consent Mode ad-related signals
              are updated when supported Google tags are configured.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-text-primary">Manage or withdraw</h2>
            <p className="mt-2">
              Open <strong>Cookie Preferences</strong> in the footer, change
              optional categories, and save. Select Withdraw Consent to reset
              optional choices and remove the consent cookie. You can also clear
              this website&apos;s cookies in your browser.
            </p>
          </section>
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

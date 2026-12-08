import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { FOOTER_QUICK_LINKS, SITE_CONTACT } from "@/data/navigation";
import { PROJECTS } from "@/data/projects";
import { CookiePreferencesButton } from "@/components/cookies/CookiePreferencesButton";

export function Footer() {
  const currentYear = 2026;

  return (
    <footer
      id="footer"
      className="bg-bg-dark text-text-on-dark border-t border-border-dark"
    >
      <Container className="py-16 md:py-24">
        {/* Closing Statement */}
        <div className="border-b border-border-dark pb-12 md:pb-16">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.24em] text-accent-gold">
            Begin a Conversation
          </p>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <h2 className="font-editorial text-4xl font-normal leading-[1.06] tracking-[-0.01em] text-text-on-dark sm:text-5xl lg:text-6xl">
              Let&apos;s Build Your Future.
            </h2>
            <a
              href={`mailto:${SITE_CONTACT.email}`}
              className="inline-flex items-center gap-3 self-start border border-text-on-dark/30 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-text-on-dark transition-colors duration-300 hover:border-accent-gold hover:bg-accent-gold hover:text-bg-dark lg:self-auto"
            >
              <span>Schedule a Private Consultation</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 gap-12 py-14 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="font-editorial text-2xl font-medium uppercase tracking-[0.18em] text-text-on-dark"
            >
              {SITE_CONTACT.companyName}
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-text-muted-on-dark">
              {SITE_CONTACT.tagline}
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-text-muted-on-dark">
              {FOOTER_QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="transition-colors duration-200 hover:text-text-on-dark"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Project Links */}
          <div className="lg:col-span-3">
            <h3 className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
              Developments
            </h3>
            <ul className="space-y-2.5 text-sm text-text-muted-on-dark">
              {PROJECTS.slice(0, 5).map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="transition-colors duration-200 hover:text-text-on-dark"
                  >
                    {project.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="lg:col-span-3">
            <h3 className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-accent-gold">
              Contact
            </h3>
            <div className="space-y-3 text-sm text-text-muted-on-dark">
              <p>{SITE_CONTACT.address}</p>
              <p>
                <a
                  href={`mailto:${SITE_CONTACT.email}`}
                  className="transition-colors hover:text-text-on-dark"
                >
                  {SITE_CONTACT.email}
                </a>
              </p>
              <p>
                <a
                  href={`tel:${SITE_CONTACT.phone.replace(/\s+/g, "")}`}
                  className="transition-colors hover:text-text-on-dark"
                >
                  {SITE_CONTACT.phone}
                </a>
              </p>
            </div>

            <div className="mt-6 flex items-center gap-5 text-xs uppercase tracking-[0.16em] text-text-muted-on-dark">
              {SITE_CONTACT.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="transition-colors hover:text-accent-gold"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="flex flex-col justify-between gap-4 border-t border-border-dark pt-8 text-xs text-text-muted-on-dark lg:flex-row lg:items-center">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
            <p>
              &copy; {currentYear} {SITE_CONTACT.companyName}. All rights reserved.
            </p>
            <span aria-hidden="true" className="hidden sm:inline text-border-dark">
              &middot;
            </span>
            <p>
              Managed and Powered by{" "}
              <a
                href="https://investaplay.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-accent-gold transition-colors hover:text-text-on-dark underline underline-offset-4"
              >
                Investaplay Studios
              </a>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-text-on-dark"
            >
              Privacy Policy
            </Link>
            <Link
              href="/cookie-policy"
              className="transition-colors hover:text-text-on-dark"
            >
              Cookie Policy
            </Link>
            <CookiePreferencesButton />
            <Link
              href="/terms"
              className="transition-colors hover:text-text-on-dark"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}

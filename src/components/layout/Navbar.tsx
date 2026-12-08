"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { NAV_ITEMS } from "@/data/navigation";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { MobileMenu } from "./MobileMenu";
import { EnquiryModal } from "@/components/enquiry/EnquiryModal";
import { useEnquiryModal } from "@/components/enquiry/useEnquiryModal";
import { scrollToSection } from "@/lib/scrollToSection";

export function Navbar() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const prefersReducedMotion = useReducedMotion();

  const headerRef = useRef<HTMLElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const {
    isOpen: isEnquiryOpen,
    openModal: openEnquiryModal,
    closeModal: closeEnquiryModal,
  } = useEnquiryModal();

  // Soft slide-down on initial page load
  useEffect(() => {
    const headerEl = headerRef.current;
    if (!headerEl || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerEl,
        { y: -18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power2.out",
          clearProps: "transform",
        }
      );
    }, headerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!isHomePage) {
      return;
    }

    const sectionIds = NAV_ITEMS.map((item) => item.sectionId).filter(
      (id): id is string => Boolean(id)
    );
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-35% 0px -45% 0px",
        threshold: 0.01,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHomePage]);

  const handleOpenEnquiryFromMobile = () => {
    setIsMobileOpen(false);
    openEnquiryModal(mobileToggleRef.current);
  };

  return (
    <>
      <header
        ref={headerRef}
        className="fixed left-1/2 top-3 z-50 flex w-[calc(100%-24px)] max-w-[1440px] -translate-x-1/2 items-center gap-2 sm:w-[92%] sm:gap-4 lg:top-[20px]"
      >
        {/* Desktop Floating Logo (preserved on lg+) */}
        <Link
          href="/"
          aria-label="SKD Empire Home"
          className="hidden shrink-0 items-center justify-center transition-transform duration-300 hover:scale-[1.04] focus-visible:outline-[#C6A46A] lg:flex lg:h-[96px] lg:w-[110px] xl:h-[104px] xl:w-[120px]"
        >
          <Image
            src="/logo/skd-group-logo.webp"
            alt="SKD Group logo"
            width={134}
            height={116}
            priority
            className="h-full w-full object-contain drop-shadow-[0_4px_12px_rgba(16,42,76,0.18)]"
          />
        </Link>

        {/* Floating Pill Navbar (Warm Ivory #F8F6F1 with subtle glassmorphism) */}
        <div className="flex min-h-[54px] min-w-0 flex-1 items-center justify-between gap-2 rounded-full border border-[#C6A46A]/35 bg-[#F8F6F1]/90 px-3 py-1.5 text-[#102A4C] shadow-[0_12px_32px_-8px_rgba(16,42,76,0.14)] backdrop-blur-md min-[375px]:min-h-[60px] min-[375px]:px-4 sm:px-6 lg:h-[76px] lg:px-7 xl:px-9">
          {/* Left: Compact Mobile Logo + SKD Empire Wordmark */}
          <Link
            href="/"
            className="flex min-w-0 shrink items-center gap-2 focus-visible:outline-[#C6A46A]"
            aria-label="SKD Empire Home"
          >
            <Image
              src="/logo/skd-group-logo.webp"
              alt="SKD Group logo"
              width={40}
              height={36}
              priority
              className="h-7 w-7 shrink-0 object-contain min-[375px]:h-8 min-[375px]:w-8 lg:hidden"
            />
            <span className="truncate font-editorial text-[13px] font-medium uppercase tracking-[0.12em] text-[#102A4C] min-[375px]:text-[15px] sm:text-lg lg:text-xl xl:text-2xl lg:tracking-[0.18em]">
              SKD Empire
            </span>
          </Link>

          {/* Center: Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden lg:block">
            <ul className="flex items-center gap-4 xl:gap-8">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  (isHomePage &&
                    item.sectionId &&
                    activeSection === item.sectionId) ||
                  (!item.sectionId && pathname === item.href);
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={(e) => {
                        if (isHomePage && item.sectionId) {
                          e.preventDefault();
                          scrollToSection(item.sectionId, prefersReducedMotion);
                          window.history.replaceState(null, "", item.href);
                        }
                      }}
                      className={cn(
                        "group relative whitespace-nowrap py-1.5 font-sans text-[11px] font-bold uppercase tracking-[0.13em] transition-colors duration-300 xl:text-xs xl:tracking-[0.15em]",
                        isActive
                          ? "text-[#102A4C]"
                          : "text-[#102A4C]/75 hover:text-[#102A4C]"
                      )}
                    >
                      {item.label}
                      <span
                        className={cn(
                          "absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left bg-[#C6A46A] transition-transform duration-300",
                          isActive
                            ? "scale-x-100"
                            : "scale-x-0 group-hover:scale-x-100"
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right: Enquire Now CTA & Mobile Menu Toggle */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={(e) => openEnquiryModal(e.currentTarget)}
              className="hidden lg:inline-flex min-h-[42px] items-center justify-center whitespace-nowrap rounded-full border border-transparent bg-[#102A4C] px-4 py-2 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFFFFF] transition-all duration-300 hover:border-[#B79A6B] hover:bg-[#B79A6B] hover:text-[#102A4C] xl:px-6 xl:py-2.5 xl:text-xs xl:tracking-[0.16em] cursor-pointer"
            >
              Enquire Now
            </button>

            <button
              ref={mobileToggleRef}
              type="button"
              onClick={() => setIsMobileOpen((prev) => !prev)}
              aria-label={
                isMobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={isMobileOpen}
              aria-controls="mobile-navigation"
              className="group inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C6A46A]/40 text-[#102A4C] transition-colors duration-250 hover:border-[#C6A46A] min-[375px]:h-10 min-[375px]:w-10 lg:hidden cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="relative flex h-4 w-[22px] items-center justify-center"
              >
                <span
                  className={cn(
                    "absolute h-[1.5px] w-[22px] rounded-full bg-[#102A4C] transition-all duration-350 ease-out group-hover:bg-[#A47420]",
                    isMobileOpen
                      ? "translate-y-0 rotate-45"
                      : "-translate-y-[6px] rotate-0"
                  )}
                />
                <span
                  className={cn(
                    "absolute h-[1.5px] rounded-full bg-[#102A4C] transition-all duration-250 ease-out group-hover:bg-[#A47420]",
                    isMobileOpen
                      ? "w-[22px] scale-x-0 opacity-0"
                      : "w-[16px] scale-x-100 opacity-100 group-hover:w-[22px]"
                  )}
                />
                <span
                  className={cn(
                    "absolute h-[1.5px] w-[22px] rounded-full bg-[#102A4C] transition-all duration-350 ease-out group-hover:bg-[#A47420]",
                    isMobileOpen
                      ? "translate-y-0 -rotate-45"
                      : "translate-y-[6px] rotate-0"
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
        onOpenEnquiry={handleOpenEnquiryFromMobile}
        activeSection={isHomePage ? activeSection : ""}
      />

      <EnquiryModal isOpen={isEnquiryOpen} onClose={closeEnquiryModal} />
    </>
  );
}

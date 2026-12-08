"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { NAV_ITEMS } from "@/data/navigation";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { scrollToSection } from "@/lib/scrollToSection";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEnquiry: () => void;
  activeSection?: string;
}

export function MobileMenu({
  isOpen,
  onClose,
  onOpenEnquiry,
  activeSection,
}: MobileMenuProps) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const prefersReducedMotion = useReducedMotion();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const hasMountedRef = useRef(false);

  // Smooth GPU-accelerated GSAP open / reverse close animation (no ctx.revert hitch)
  useEffect(() => {
    const el = dropdownRef.current;
    if (!el) return;

    const items = Array.from(
      el.querySelectorAll<HTMLElement>("[data-mobile-nav-item]")
    );

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (!isOpen) {
        gsap.set(el, { autoAlpha: 0, y: -10, scale: 0.98, force3D: true });
        return;
      }
    }

    gsap.killTweensOf([el, ...items]);

    if (prefersReducedMotion) {
      gsap.set(el, {
        autoAlpha: isOpen ? 1 : 0,
        y: 0,
        scale: 1,
        force3D: true,
      });
      gsap.set(items, { autoAlpha: 1, y: 0, force3D: true });
      return;
    }

    if (isOpen) {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: -10, scale: 0.98, force3D: true },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.34,
          ease: "power3.out",
          force3D: true,
          overwrite: "auto",
        }
      );

      if (items.length > 0) {
        gsap.fromTo(
          items,
          { opacity: 0, y: -6, force3D: true },
          {
            opacity: 1,
            y: 0,
            duration: 0.28,
            stagger: 0.035,
            delay: 0.04,
            ease: "power2.out",
            force3D: true,
            overwrite: "auto",
          }
        );
      }
    } else {
      gsap.to(el, {
        autoAlpha: 0,
        y: -10,
        scale: 0.98,
        duration: 0.22,
        ease: "power2.in",
        force3D: true,
        overwrite: "auto",
      });
    }
  }, [isOpen, prefersReducedMotion]);

  // Escape key to close
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <>
      {/* Lightweight click-outside backdrop (no backdrop-blur to avoid mobile GPU stall) */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-40 bg-[#102A4C]/12 transition-opacity duration-250 lg:hidden",
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
      />

      {/* Compact Floating Dropdown Directly Beneath Navbar */}
      <div
        ref={dropdownRef}
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        aria-label="Mobile Navigation"
        className={cn(
          "invisible opacity-0 fixed left-1/2 top-[74px] z-50 max-h-[calc(100dvh-92px)] w-[calc(100%-24px)] max-w-[1440px] -translate-x-1/2 overflow-y-auto rounded-[20px] border border-[#C6A46A]/45 bg-[#FAF8F3] text-[#102A4C] shadow-[0_24px_54px_-14px_rgba(16,42,76,0.22)] will-change-transform min-[375px]:top-[80px] sm:w-[92%] lg:hidden",
          isOpen ? "pointer-events-auto" : "pointer-events-none"
        )}
      >
        <nav aria-label="Mobile menu links" className="px-4 pt-3 pb-2 sm:px-6">
          <ul className="divide-y divide-[#C6A46A]/20">
            {NAV_ITEMS.map((item) => {
              const isActive =
                (isHomePage &&
                  item.sectionId &&
                  activeSection === item.sectionId) ||
                (!item.sectionId && pathname === item.href);
              return (
                <li key={item.label} data-mobile-nav-item>
                  <Link
                    href={item.href}
                    tabIndex={isOpen ? 0 : -1}
                    onClick={(e) => {
                      onClose();
                      if (isHomePage && item.sectionId) {
                        e.preventDefault();
                        scrollToSection(item.sectionId, prefersReducedMotion);
                        window.history.replaceState(null, "", item.href);
                      }
                    }}
                    className="group relative flex min-h-[46px] w-full items-center justify-center rounded-[12px] px-10 py-3 transition-colors duration-250 hover:bg-[#C6A46A]/10 active:bg-[#C6A46A]/15 focus-visible:outline-[#C6A46A]"
                  >
                    {/* Perfectly Centered Serif Label Relative to Full Dropdown Width */}
                    <span className="relative inline-block text-center">
                      <span
                        className={cn(
                          "inline-block font-editorial text-[22px] font-semibold leading-tight transition-colors duration-250 group-hover:text-[#A47420] group-active:text-[#A47420] sm:text-[25px]",
                          isActive ? "text-[#A47420]" : "text-[#102B4C]"
                        )}
                      >
                        {item.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-center bg-[#A47420] transition-transform duration-300",
                          isActive
                            ? "scale-x-100"
                            : "scale-x-0 group-hover:scale-x-100"
                        )}
                      />
                    </span>

                    {/* Absolutely Positioned Right Arrow (does not affect label centering) */}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 h-4 w-4 text-[#102A4C]/50 transition-all duration-300 group-hover:translate-x-[3px] group-hover:-translate-y-[3px] group-hover:text-[#A47420]"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Centered Bottom Enquire Now CTA */}
        <div
          data-mobile-nav-item
          className="border-t border-[#C6A46A]/25 px-5 py-4 sm:px-6"
        >
          <button
            type="button"
            tabIndex={isOpen ? 0 : -1}
            onClick={onOpenEnquiry}
            className="mx-auto flex min-h-[44px] w-full max-w-xs items-center justify-center rounded-full border border-transparent bg-[#142F52] px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#FFFFFF] transition-all duration-300 hover:-translate-y-[2px] hover:border-[#B79A6B] hover:bg-[#B79A6B] hover:text-[#102A4C] cursor-pointer"
          >
            Enquire Now
          </button>
        </div>
      </div>
    </>
  );
}

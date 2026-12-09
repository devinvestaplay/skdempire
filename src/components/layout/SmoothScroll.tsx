"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { scrollToSection, scrollToTopImmediate } from "@/lib/scrollToSection";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScroll() {
  const prefersReducedMotion = useReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion) {
      window.__skdLenis = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.45,
      wheelMultiplier: 0.72,
      touchMultiplier: 0.85,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    window.__skdLenis = lenis;
    lenis.on("scroll", () => ScrollTrigger.update());

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      if (window.__skdLenis === lenis) {
        window.__skdLenis = null;
      }
    };
  }, [prefersReducedMotion]);

  // Ensure route transitions start at top (e.g., Dholera page) or scroll cleanly to #hash
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) {
      scrollToTopImmediate();
      return;
    }

    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
      scrollToSection(hash, prefersReducedMotion);
    }, 120);

    return () => window.clearTimeout(timer);
  }, [pathname, prefersReducedMotion]);

  return null;
}

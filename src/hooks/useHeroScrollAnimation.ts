"use client";

import { RefObject, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export type HeroState =
  | "INTRO"
  | "PROJECT_01"
  | "PROJECT_02"
  | "PROJECT_03"
  | "EXIT";

const STATE_TO_INDEX: Record<HeroState, number> = {
  INTRO: -1,
  PROJECT_01: 0,
  PROJECT_02: 1,
  PROJECT_03: 2,
  EXIT: -1,
};

interface UseHeroScrollAnimationParams {
  heroRef: RefObject<HTMLElement | null>;
  introRef: RefObject<HTMLDivElement | null>;
  progressRef: RefObject<HTMLDivElement | null>;
  cardRefs: RefObject<Array<HTMLDivElement | null>>;
}

function measureOffscreenOffsets(cards: HTMLDivElement[]): number[] {
  const viewportH = window.innerHeight;
  return cards.map((card) => {
    if (!card || !card.isConnected) return 360;
    const prevTransform = card.style.transform;
    gsap.set(card, { y: 0, scale: 1 });
    const rect = card.getBoundingClientRect();
    card.style.transform = prevTransform;
    // Push card completely below the visible hero viewport
    return Math.max(viewportH - rect.top + 64, 320);
  });
}

function mapProgressToState(progress: number): HeroState {
  if (progress < 0.1) return "INTRO";
  if (progress < 0.4) return "PROJECT_01";
  if (progress < 0.7) return "PROJECT_02";
  if (progress < 0.94) return "PROJECT_03";
  return "EXIT";
}

export function useHeroScrollAnimation({
  heroRef,
  introRef,
  progressRef,
  cardRefs,
}: UseHeroScrollAnimationParams) {
  const prefersReducedMotion = useReducedMotion();
  const [heroState, setHeroState] = useState<HeroState>("INTRO");
  const currentStateRef = useRef<HeroState>("INTRO");

  useEffect(() => {
    const heroEl = heroRef.current;
    const introEl = introRef.current;
    const progressEl = progressRef.current;
    const cards = cardRefs.current.filter((card): card is HTMLDivElement =>
      Boolean(card && card.isConnected),
    );

    if (!heroEl || !introEl || !progressEl) return;
    if (cards.length === 0) return;
    if (prefersReducedMotion) return;

    const validCards = cards;

    const ctx = gsap.context(() => {
      let offsets = measureOffscreenOffsets(validCards);

      // Initial hidden state: each card begins below the visible hero viewport
      validCards.forEach((card, idx) => {
        gsap.set(card, { y: offsets[idx], scale: 0.94, autoAlpha: 0 });
      });
      gsap.set(progressEl, { autoAlpha: 0 });

      // Restrained GSAP entrance timeline for Glass Panel & Hero Intro on initial load
      const glassPanel = introEl.querySelector("[data-hero-glass-panel]");
      const eyebrow = introEl.querySelector("[data-hero-eyebrow]");
      const words = introEl.querySelectorAll("[data-hero-word]");
      const line2 = introEl.querySelector("[data-hero-line-2]");
      const desc = introEl.querySelector("[data-hero-desc]");
      const cta = introEl.querySelector("[data-hero-cta]");
      const scrollIndicator = introEl.querySelector(
        "[data-hero-scroll-indicator]"
      );

      line2?.classList.remove("hero-gold-shimmer-active");

      const introTl = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (glassPanel) {
        introTl.fromTo(
          glassPanel,
          { opacity: 0 },
          { opacity: 1, duration: 0.5 }
        );
      }
      if (eyebrow) {
        introTl.fromTo(
          eyebrow,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, clearProps: "transform" },
          "-=0.25"
        );
      }
      if (words.length > 0) {
        introTl.fromTo(
          words,
          { yPercent: 110, opacity: 0, filter: "blur(6px)" },
          {
            yPercent: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.9,
            stagger: 0.15,
            ease: "power3.out",
            clearProps: "transform,filter",
            onComplete: () => {
              line2?.classList.add("hero-gold-shimmer-active");
            },
          },
          "-=0.2"
        );
      }
      if (desc) {
        introTl.fromTo(
          desc,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5, clearProps: "transform" },
          "-=0.35"
        );
      }
      if (cta) {
        introTl.fromTo(
          cta,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, clearProps: "transform" },
          "-=0.3"
        );
      }
      if (scrollIndicator) {
        introTl.fromTo(
          scrollIndicator,
          { opacity: 0 },
          { opacity: 1, duration: 0.45 },
          "-=0.3"
        );
      }

      // Scrub-controlled sequential 3-card timeline (total duration normalized to 1.0)
      const [card1, card2, card3] = validCards;
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroEl,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.9,
          invalidateOnRefresh: true,
          onRefresh: () => {
            offsets = measureOffscreenOffsets(validCards);
          },
          onUpdate: (self) => {
            const nextState = mapProgressToState(self.progress);
            if (nextState !== currentStateRef.current) {
              currentStateRef.current = nextState;
              setHeroState(nextState);
            }
          },
        },
      });

      // Keep intro text visible, shifting slightly upward when cards appear
      scrollTl.fromTo(
        introEl,
        { y: 0, autoAlpha: 1 },
        {
          y: () => (window.innerWidth >= 768 ? -70 : -75),
          autoAlpha: 1,
          duration: 0.1,
          ease: "power2.out",
        },
        0.05
      );

      if (scrollIndicator) {
        scrollTl.to(
          scrollIndicator,
          { autoAlpha: 0, duration: 0.06, ease: "power2.out" },
          0.06
        );
      }

      // Show progress indicator during Card 1..3
      scrollTl.to(
        progressEl,
        { autoAlpha: 1, duration: 0.05, ease: "power2.out" },
        0.1
      );

      // Card 1 (Bottom-Left): rise from below viewport -> hold -> exit downward
      if (card1) {
        scrollTl
          .fromTo(
            card1,
            { y: () => offsets[0], scale: 0.94, autoAlpha: 0 },
            { y: 0, scale: 1, autoAlpha: 1, duration: 0.12, ease: "power2.out" },
            0.1
          )
          .to(
            card1,
            { y: () => offsets[0], scale: 0.96, autoAlpha: 0, duration: 0.06, ease: "power2.in" },
            0.34
          );
      }

      // Card 2 (Bottom-Center): rise from below viewport -> hold -> exit downward
      if (card2) {
        scrollTl
          .fromTo(
            card2,
            { y: () => offsets[1], scale: 0.94, autoAlpha: 0 },
            { y: 0, scale: 1, autoAlpha: 1, duration: 0.12, ease: "power2.out" },
            0.4
          )
          .to(
            card2,
            { y: () => offsets[1], scale: 0.96, autoAlpha: 0, duration: 0.06, ease: "power2.in" },
            0.64
          );
      }

      // Card 3 (Bottom-Right): rise from below viewport -> hold -> exit downward before release
      if (card3) {
        scrollTl
          .fromTo(
            card3,
            { y: () => offsets[2], scale: 0.94, autoAlpha: 0 },
            { y: 0, scale: 1, autoAlpha: 1, duration: 0.12, ease: "power2.out" },
            0.7
          )
          .to(
            card3,
            { y: () => offsets[2], scale: 0.96, autoAlpha: 0, duration: 0.06, ease: "power2.in" },
            0.94
          );
      }

      // Hide progress indicator at end
      scrollTl.to(
        progressEl,
        { autoAlpha: 0, duration: 0.04, ease: "power2.in" },
        0.94
      );
    }, heroRef);

    const handleResize = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      window.removeEventListener("resize", handleResize);
      ctx.revert();
    };
  }, [prefersReducedMotion, heroRef, introRef, progressRef, cardRefs]);

  return {
    activeIndex: prefersReducedMotion ? 0 : STATE_TO_INDEX[heroState],
    heroState,
    prefersReducedMotion,
  };
}

"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Container } from "@/components/ui/Container";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function DholeraDetailHero() {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const heroEl = heroRef.current;
    const ctaEl = ctaRef.current;
    const overviewEl = document.getElementById("activation-area-masterplan");

    if (!heroEl || !ctaEl || !overviewEl) return;

    const updateOverlap = () => {
      const heroBottom = heroEl.getBoundingClientRect().bottom;
      const buttonBottom = ctaEl.getBoundingClientRect().bottom;
      if (window.innerWidth < 1024) {
        overviewEl.style.marginTop = "0px";
        return;
      }

      const gap =
        window.innerWidth >= 1024
          ? 96
          : window.innerWidth >= 768
            ? 40
            : 24;
      const overlap = Math.max(0, heroBottom - buttonBottom - gap);
      overviewEl.style.marginTop = `-${overlap}px`;
    };

    updateOverlap();

    const resizeObserver = new ResizeObserver(updateOverlap);
    resizeObserver.observe(heroEl);
    resizeObserver.observe(ctaEl);
    window.addEventListener("resize", updateOverlap);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateOverlap);
      overviewEl.style.marginTop = "";
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const heroEl = heroRef.current;
    const bgEl = bgRef.current;
    const imageEl = bgEl?.querySelector("img");
    const panelEl = panelRef.current;
    const overviewEl = document.getElementById("activation-area-masterplan");
    const eyebrowEl = eyebrowRef.current;
    const headingEl = headingRef.current;
    const descEl = descRef.current;
    const ctaEl = ctaRef.current;

    if (
      !heroEl ||
      !bgEl ||
      !imageEl ||
      !panelEl ||
      !overviewEl ||
      !eyebrowEl ||
      !headingEl ||
      !descEl ||
      !ctaEl
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bgEl,
        { opacity: 0 },
        { opacity: 1, duration: 0.9, ease: "power2.out" },
      );

      const responsiveEntrance = gsap.matchMedia();
      responsiveEntrance.add("(max-width: 1023px)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        const headingLines = headingEl.querySelectorAll<HTMLElement>(
          "[data-hero-heading-line]"
        );

        tl.fromTo(
          panelEl,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85 },
          0
        )
          .fromTo(
            eyebrowEl,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.65 },
            0.1
          )
          .fromTo(
            headingLines,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, stagger: 0.12 },
            0.22
          )
          .fromTo(
            descEl,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.65, ease: "power2.out" },
            0.42
          )
          .fromTo(
            ctaEl,
            { y: 10, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, ease: "power2.out" },
            0.58
          );

        gsap.fromTo(
          overviewEl,
          {
            y: 0,
            boxShadow: "0 -4px 14px rgba(41, 43, 41, 0.04)",
          },
          {
            y: 0,
            boxShadow: "0 -12px 32px rgba(41, 43, 41, 0.12)",
            ease: "none",
            scrollTrigger: {
              trigger: overviewEl,
              start: "top bottom",
              end: "top 70%",
              scrub: true,
            },
          }
        );
      });

      responsiveEntrance.add("(min-width: 1024px)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.fromTo(
          eyebrowEl,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7 },
          0.12
        )
          .fromTo(
            headingEl,
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.9 },
            0.26
          )
          .fromTo(
            descEl,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, ease: "power2.out" },
            0.4
          )
          .fromTo(
            ctaEl,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
            0.54
          );

        gsap.fromTo(
          overviewEl,
          {
            y: 8,
            boxShadow: "0 -4px 14px rgba(41, 43, 41, 0.04)",
          },
          {
            y: 0,
            boxShadow: "0 -12px 32px rgba(41, 43, 41, 0.12)",
            ease: "none",
            scrollTrigger: {
              trigger: overviewEl,
              start: "top bottom",
              end: "top 70%",
              scrub: true,
            },
          }
        );
      });

      gsap.fromTo(
        imageEl,
        { filter: "blur(0px) brightness(1)" },
        {
          filter: "blur(3px) brightness(0.97)",
          ease: "none",
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        }
      );

    }, heroRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleExploreMasterplan = (
    event: React.MouseEvent<HTMLAnchorElement>
  ) => {
    const target = document.getElementById("activation-area-masterplan");
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  };

  return (
    <section
      ref={heroRef}
      aria-label="SKD Dholera Smart Enclave Hero"
      className="relative grid min-h-[100svh] w-full grid-cols-1 overflow-x-clip bg-[#FAF8F3] lg:min-h-0"
    >
      <div className="relative col-start-1 row-start-1 grid min-h-[100svh] w-full grid-cols-1 lg:min-h-0">
        <div
          ref={bgRef}
          className="absolute inset-0 z-0 col-start-1 row-start-1 w-full overflow-hidden lg:relative lg:flex lg:items-center lg:justify-center lg:overflow-visible"
        >
          <picture className="block h-full w-full">
            <source
              media="(max-width: 1023px)"
              srcSet="/images/projects/dholera-smart-enclave-hero.png"
            />
            <Image
              src="/images/projects/dholera-smart-enclave-hero.webp"
              alt="SKD Dholera Smart Enclave skyline and Dholera regional development map"
              width={1024}
              height={341}
              loading="eager"
              fetchPriority="high"
              sizes="100vw"
              className="block h-full w-full object-cover object-[72%_center] lg:h-auto lg:object-contain lg:object-center"
            />
          </picture>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(16,43,76,0.12)_0%,rgba(16,43,76,0.02)_45%,rgba(16,43,76,0.16)_100%)] lg:hidden"
          />
        </div>

        <div className="relative z-20 col-start-1 row-start-1 flex w-full items-center bg-transparent lg:items-center">
          <Container className="!px-0 pt-[calc(5rem+env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:!px-16 lg:pt-12 lg:pb-12">
            <div
              ref={panelRef}
              className="hero-glass-content dholera-detail-glass relative isolate mx-auto w-[calc(100%-36px)] max-w-[440px] px-[22px] py-[22px] backdrop-blur-[10px] lg:mx-0 lg:w-auto lg:max-w-lg lg:bg-transparent lg:p-0 lg:backdrop-blur-0"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-8 -inset-y-6 z-[-1] hidden backdrop-blur-[8px] lg:block"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(250, 248, 242, 0.62) 0%, rgba(250, 248, 242, 0.38) 42%, rgba(250, 248, 242, 0) 100%)",
                  maskImage:
                    "radial-gradient(ellipse at 18% 50%, #000 0%, rgba(0, 0, 0, 0.86) 62%, transparent 100%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse at 18% 50%, #000 0%, rgba(0, 0, 0, 0.86) 62%, transparent 100%)",
                }}
              />
              <p
                ref={eyebrowRef}
                className="relative z-20 text-[10px] font-bold uppercase tracking-[0.2em] text-[#102B4C] min-[375px]:text-[11px] lg:text-[clamp(0.65rem,0.8vw,0.75rem)] lg:font-medium lg:tracking-[0.2em] lg:text-[#292B29]"
              >
                SKD EMPIRE &mdash; DHOLERA, GUJARAT
              </p>

              <h1
                ref={headingRef}
                className="relative z-20 mt-3 font-editorial text-[clamp(30px,8vw,44px)] font-bold leading-[1.1] tracking-[-0.015em] text-[#102B4C] lg:mt-3.5 lg:text-[clamp(2rem,4.2vw,3.75rem)] lg:font-normal lg:leading-[1.05] lg:text-[#292B29]"
              >
                <span data-hero-heading-line className="block">
                  SKD Dholera
                </span>
                <span data-hero-heading-line className="mt-0.5 block">
                  Smart Enclave
                </span>
              </h1>

              <p
                ref={descRef}
                className="relative z-20 mt-4 max-w-[430px] text-[clamp(0.9rem,3.8vw,1rem)] font-semibold leading-[1.58] text-[#303A43] lg:text-[clamp(0.9rem,1.1vw,1rem)] lg:font-normal lg:text-[#292B29]"
              >
                Explore the Dholera SIR development vision, activation-area
                planning, infrastructure, public facilities, and regional
                growth drivers.
              </p>

              <div
                ref={ctaRef}
                className="relative z-20 mt-6 flex w-full flex-col items-stretch gap-3 lg:mt-7 lg:w-auto lg:flex-row lg:items-center lg:gap-3.5"
              >
                <a
                  href="#activation-area-masterplan"
                  onClick={handleExploreMasterplan}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#C6A46A]/80 bg-[#102B4C] px-5 py-3 text-[clamp(0.7rem,0.9vw,0.75rem)] font-semibold uppercase tracking-[0.16em] text-[#F8F6F1] shadow-[0_10px_24px_-8px_rgba(16,43,76,0.35)] transition-all duration-300 hover:-translate-y-[2px] hover:border-[#B79A6B] hover:bg-[#B79A6B] hover:text-[#102A4C] lg:min-h-[44px] lg:w-auto lg:rounded-[3px] lg:border-transparent lg:bg-[#292B29] lg:px-6 lg:py-0 lg:text-[clamp(0.625rem,0.8vw,0.6875rem)] lg:font-medium lg:text-[#FFFFFF] lg:shadow-none lg:hover:translate-y-0 lg:hover:text-[#292B29] lg:tracking-[0.18em]"
                >
                  <span>EXPLORE MASTERPLAN</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <Link
                  href="/#footer"
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#102B4C]/40 bg-[#FFFDF8]/20 px-5 py-3 text-[clamp(0.7rem,0.9vw,0.75rem)] font-semibold uppercase tracking-[0.16em] text-[#102B4C] transition-colors duration-300 hover:bg-[#102B4C] hover:text-[#F8F6F1] lg:min-h-[44px] lg:w-auto lg:rounded-[3px] lg:border-[#292B29] lg:bg-[#FAF8F3]/85 lg:px-6 lg:py-0 lg:text-[clamp(0.625rem,0.8vw,0.6875rem)] lg:font-medium lg:text-[#292B29] lg:hover:bg-[#292B29] lg:hover:text-[#FAF8F3] lg:tracking-[0.18em]"
                >
                  ENQUIRE NOW
                </Link>
              </div>
            </div>
          </Container>
        </div>
      </div>
    </section>
  );
}

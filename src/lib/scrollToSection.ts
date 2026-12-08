import type Lenis from "lenis";

declare global {
  interface Window {
    __skdLenis?: Lenis | null;
  }
}

export function scrollToTopImmediate() {
  if (typeof window === "undefined") return;
  if (window.__skdLenis) {
    window.__skdLenis.scrollTo(0, { immediate: true });
  }
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
}

export function scrollToSection(
  sectionId: string,
  immediate = false
): boolean {
  if (typeof window === "undefined") return false;

  if (sectionId === "hero") {
    if (window.__skdLenis) {
      window.__skdLenis.scrollTo(0, { immediate });
    } else {
      window.scrollTo({ top: 0, behavior: immediate ? "auto" : "smooth" });
    }
    return true;
  }

  const el = document.getElementById(sectionId);
  if (!el) return false;

  const navOffset = window.innerWidth >= 1024 ? 104 : 84;
  const targetY = Math.max(
    0,
    Math.round(el.getBoundingClientRect().top + window.scrollY - navOffset)
  );

  if (window.__skdLenis) {
    window.__skdLenis.resize();
    window.__skdLenis.scrollTo(targetY, { immediate, force: true });
  } else {
    window.scrollTo({
      top: targetY,
      behavior: immediate ? "auto" : "smooth",
    });
  }

  return true;
}

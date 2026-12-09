"use client";

import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { X } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { EnquiryForm } from "./EnquiryForm";

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProject?: string;
  projectSlug?: string;
  onSuccess?: () => void;
  downloadAction?: {
    title: string;
    downloadLabel: string;
    documentUrl: string;
  } | null;
}

export function EnquiryModal({
  isOpen,
  onClose,
  defaultProject,
  projectSlug,
  onSuccess,
  downloadAction,
}: EnquiryModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);

  const handleAnimatedClose = useCallback(() => {
    if (isClosingRef.current) return;

    const backdropEl = backdropRef.current;
    const dialogEl = dialogRef.current;

    if (prefersReducedMotion || !backdropEl || !dialogEl) {
      onClose();
      return;
    }

    isClosingRef.current = true;
    const tl = gsap.timeline({
      onComplete: () => {
        isClosingRef.current = false;
        onClose();
      },
    });

    tl.to(
      dialogEl,
      {
        opacity: 0,
        scale: 0.96,
        y: 16,
        duration: 0.2,
        ease: "power2.in",
      },
      0
    ).to(
      backdropEl,
      {
        opacity: 0,
        duration: 0.2,
        ease: "power2.in",
      },
      0
    );
  }, [onClose, prefersReducedMotion]);

  // Opening GSAP animation + body scroll lock + focus trap + Escape key
  useEffect(() => {
    if (!isOpen) return;
    isClosingRef.current = false;

    const backdropEl = backdropRef.current;
    const dialogEl = dialogRef.current;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let ctx: gsap.Context | undefined;
    if (!prefersReducedMotion && backdropEl && dialogEl) {
      ctx = gsap.context(() => {
        gsap.fromTo(
          backdropEl,
          { opacity: 0 },
          { opacity: 1, duration: 0.35, ease: "power2.out" }
        );
        gsap.fromTo(
          dialogEl,
          { opacity: 0, scale: 0.96, y: 16 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.35,
            ease: "power2.out",
            clearProps: "transform",
          }
        );
      });
    }

    // Focus first focusable element inside modal
    const focusTimer = window.setTimeout(() => {
      const firstInput = dialogEl?.querySelector<HTMLElement>(
        'input, select, textarea, button[aria-label="Close enquiry modal"]'
      );
      firstInput?.focus();
    }, 40);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleAnimatedClose();
        return;
      }

      if (event.key === "Tab" && dialogEl) {
        const focusables = Array.from(
          dialogEl.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      ctx?.revert();
    };
  }, [isOpen, prefersReducedMotion, handleAnimatedClose]);

  if (!isOpen || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      ref={backdropRef}
      onClick={(e) => {
        if (e.target === backdropRef.current) {
          handleAnimatedClose();
        }
      }}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#102A4C]/45 p-4 backdrop-blur-[3px]"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="enquiry-modal-heading"
        className="relative w-[calc(100%-32px)] max-w-[500px] max-h-[calc(100dvh-32px)] overflow-y-auto rounded-[16px] border border-[#C6A46A]/65 bg-[#FAF8F3] p-6 text-[#292B29] shadow-[0_24px_64px_-16px_rgba(16,42,76,0.32)] sm:p-8"
      >
        {/* Upper-right Circular Close Button */}
        <button
          type="button"
          onClick={handleAnimatedClose}
          aria-label="Close enquiry modal"
          className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFCFB2] bg-[#FFFFFF] text-[#102A4C] transition-colors duration-200 hover:border-[#C6A46A] hover:text-[#B79A6B] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Modal Heading */}
        <div className="pr-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B79A6B]">
            SKD EMPIRE
          </p>
          <h2
            id="enquiry-modal-heading"
            className="mt-1.5 font-editorial text-3xl font-normal leading-tight text-[#102A4C] sm:text-[2.1rem]"
          >
            Enquire With SKD Empire
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#777168]">
            Share your details and our team will get in touch with you.
          </p>
        </div>

        <EnquiryForm
          onClose={handleAnimatedClose}
          defaultProject={defaultProject}
          projectSlug={projectSlug}
          onSuccess={onSuccess}
          downloadAction={downloadAction}
        />
      </div>
    </div>,
    document.body
  );
}

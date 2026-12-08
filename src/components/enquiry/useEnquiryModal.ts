"use client";

import { useCallback, useRef, useState } from "react";

export function useEnquiryModal() {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);

  const openModal = useCallback((triggerEl?: HTMLElement | null) => {
    triggerRef.current =
      triggerEl ?? (document.activeElement as HTMLElement | null);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    const el = triggerRef.current;
    if (el && typeof el.focus === "function") {
      requestAnimationFrame(() => el.focus());
    }
  }, []);

  return {
    isOpen,
    openModal,
    closeModal,
  };
}

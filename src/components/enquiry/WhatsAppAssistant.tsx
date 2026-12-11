"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDollarSign,
  MessageCircle,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  buildGeneralWhatsAppMessage,
  buildHomepageWhatsAppMessage,
  buildProjectWhatsAppMessage,
  buildWhatsAppUrl,
  formatProjectNameFromSlug,
  normalizeWhatsAppNumber,
  trackPublicEvent,
} from "@/lib/whatsapp";

const ENQUIRY_OPTIONS = {
  details: {
    label: "Project Details",
    Icon: Building2,
    subOptions: [
      "Project Overview",
      "Masterplan & Layout",
      "Location & Connectivity",
    ],
  },
  pricing: {
    label: "Pricing & Availability",
    Icon: CircleDollarSign,
    subOptions: ["Plot Availability", "Pricing Details", "Payment Plans"],
  },
  visit: {
    label: "Schedule a Site Visit",
    Icon: CalendarDays,
    subOptions: ["Request a Site Visit", "Request a Callback"],
  },
} as const;

type EnquiryOptionId = keyof typeof ENQUIRY_OPTIONS;

const ENQUIRY_OPTION_IDS = Object.keys(
  ENQUIRY_OPTIONS
) as EnquiryOptionId[];

const WIDGET_POSITION_CLASSES =
  process.env.NODE_ENV === "development"
    ? "bottom-[calc(84px_+_env(safe-area-inset-bottom))] md:bottom-[calc(84px_+_env(safe-area-inset-bottom))]"
    : "bottom-[calc(16px_+_env(safe-area-inset-bottom))] md:bottom-[calc(24px_+_env(safe-area-inset-bottom))]";

export function WhatsAppAssistant({
  whatsappNumber: cmsWhatsappNumber,
}: {
  whatsappNumber?: string;
} = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] =
    useState<EnquiryOptionId | null>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<EnquiryOptionId | null>(null);
  const [selectedSubOption, setSelectedSubOption] = useState<string | null>(
    null
  );
  const [showSelectionPrompt, setShowSelectionPrompt] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const pathname = usePathname() || "/";
  const rawNumber =
    cmsWhatsappNumber?.trim() || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  const whatsappNumber = normalizeWhatsAppNumber(rawNumber);
  const isWhatsAppConfigured = Boolean(whatsappNumber);

  const isHomepage = pathname === "/";
  const isProjectRoute = pathname.startsWith("/projects/");
  const projectSlug = isProjectRoute ? pathname.split("/")[2] || "" : "";
  const contextProjectName = projectSlug
    ? formatProjectNameFromSlug(projectSlug)
    : "SKD Dholera Smart Enclave";
  const canonicalUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://skdempire.com${pathname === "/" ? "" : pathname}`;

  const contextMessage = isHomepage
    ? buildHomepageWhatsAppMessage()
    : isProjectRoute
      ? buildProjectWhatsAppMessage(contextProjectName, canonicalUrl)
      : buildGeneralWhatsAppMessage();

  const hasSelection = Boolean(selectedCategory && selectedSubOption);
  const prefilledMessage =
    selectedCategory && selectedSubOption
      ? `Hello SKD Empire, I would like to enquire about ${ENQUIRY_OPTIONS[selectedCategory].label} — ${selectedSubOption} for ${contextProjectName}.`
      : contextMessage;

  const whatsappHref =
    isWhatsAppConfigured && hasSelection
      ? buildWhatsAppUrl(whatsappNumber, prefilledMessage) ?? undefined
      : undefined;
  const quickChatHref = isWhatsAppConfigured
    ? buildWhatsAppUrl(whatsappNumber, contextMessage) ?? undefined
    : undefined;

  const closePanel = useCallback(() => {
    setIsOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (isOpen) {
      panelRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closePanel, isOpen]);

  const togglePanel = () => {
    if (isOpen) {
      closePanel();
      return;
    }

    setIsOpen(true);
  };

  const toggleCategory = (optionId: EnquiryOptionId) => {
    setExpandedCategory((prev) => (prev === optionId ? null : optionId));
  };

  const handleSelectSubOption = (
    optionId: EnquiryOptionId,
    subOption: string
  ) => {
    setSelectedCategory(optionId);
    setSelectedSubOption(subOption);
    setExpandedCategory(null);
    setShowSelectionPrompt(false);
  };

  return (
    <div
      className={`fixed inset-x-4 ${WIDGET_POSITION_CLASSES} z-[999] flex justify-end md:left-auto md:right-6 md:w-fit`}
    >
      <div className="relative flex w-full max-w-[360px] flex-col items-end md:w-fit">
        <div
          ref={panelRef}
          id="whatsapp-assistant-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="whatsapp-assistant-title"
          aria-hidden={!isOpen}
          inert={!isOpen}
          tabIndex={-1}
          className={`absolute right-0 bottom-[calc(100%_+_12px)] flex w-full max-w-[360px] flex-col overflow-y-auto overscroll-contain rounded-[22px] border border-[#B39862]/30 bg-[#F8F7F3] text-[#122F50] shadow-[0_24px_64px_-20px_rgba(18,47,80,0.42)] transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none md:w-[360px] ${
            isOpen
              ? "translate-y-0 scale-100 opacity-100"
              : "pointer-events-none translate-y-3 scale-[0.98] opacity-0"
          }`}
          style={{
            maxHeight:
              "min(36rem, calc(100dvh - 10rem - env(safe-area-inset-top) - env(safe-area-inset-bottom)))",
          }}
        >
          <div className="flex items-start justify-between gap-4 border-b border-[#122F50]/10 px-5 py-4">
            <div className="min-w-0">
              <p
                id="whatsapp-assistant-title"
                className="font-editorial text-lg font-semibold tracking-[0.02em] text-[#122F50]"
              >
                SKD Empire
              </p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B39862]">
                Dholera Smart Enclave
              </p>
              <div className="mt-2 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.12em] text-[#526273]">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#B39862] shadow-[0_0_0_3px_rgba(179,152,98,0.14)]"
                />
                Here to assist
              </div>
            </div>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Close WhatsApp assistance"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#122F50]/10 text-[#122F50] transition-colors hover:border-[#B39862]/50 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B39862] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="px-5 pt-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B39862]">
              Welcome
            </p>
            <p className="mt-1 font-editorial text-xl leading-snug text-[#122F50]">
              How can we help?
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#526273]">
              Choose a topic to start a conversation about the Dholera project.
            </p>
          </div>

          <div
            role="group"
            aria-label="Choose an enquiry topic"
            className="grid gap-2 px-5 py-4"
          >
            {ENQUIRY_OPTION_IDS.map((optionId) => {
              const option = ENQUIRY_OPTIONS[optionId];
              const Icon = option.Icon;
              const isExpanded = expandedCategory === optionId;
              const isCategorySelected = selectedCategory === optionId;
              const regionId = `whatsapp-accordion-${optionId}`;

              return (
                <div
                  key={optionId}
                  className={`rounded-xl border transition-colors duration-200 ${
                    isExpanded || isCategorySelected
                      ? "border-[#B39862]/65 bg-white shadow-[0_4px_14px_-10px_rgba(18,47,80,0.35)]"
                      : "border-[#122F50]/10 bg-white/45 hover:border-[#B39862]/40 hover:bg-white/80"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={regionId}
                    onClick={() => toggleCategory(optionId)}
                    className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-medium text-[#122F50] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B39862] cursor-pointer"
                  >
                    <Icon
                      className="h-[18px] w-[18px] shrink-0 text-[#B39862]"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block">{option.label}</span>
                      {isCategorySelected && selectedSubOption && (
                        <span className="mt-0.5 block truncate text-xs font-semibold text-[#B39862]">
                          {selectedSubOption}
                        </span>
                      )}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#B39862] transition-transform duration-200 motion-reduce:transition-none ${
                        isExpanded ? "rotate-180" : "rotate-0"
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    id={regionId}
                    aria-hidden={!isExpanded}
                    className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none ${
                      isExpanded
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="grid gap-1.5 border-t border-[#122F50]/8 px-3 py-2.5">
                        {option.subOptions.map((subOption) => {
                          const isSubSelected =
                            isCategorySelected &&
                            selectedSubOption === subOption;

                          return (
                            <button
                              key={subOption}
                              type="button"
                              tabIndex={isExpanded ? 0 : -1}
                              aria-pressed={isSubSelected}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectSubOption(optionId, subOption);
                              }}
                              className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B39862] cursor-pointer ${
                                isSubSelected
                                  ? "border-[#B39862]/65 bg-[#B39862]/15 font-semibold text-[#122F50]"
                                  : "border-transparent bg-[#F8F7F3]/80 font-medium text-[#34475A] hover:border-[#B39862]/35 hover:bg-[#B39862]/8"
                              }`}
                            >
                              <span>{subOption}</span>
                              {isSubSelected && (
                                <Check
                                  className="h-3.5 w-3.5 shrink-0 text-[#B39862]"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-5 pb-5">
            {!isWhatsAppConfigured ? (
              <>
                <button
                  type="button"
                  disabled
                  aria-describedby="whatsapp-assistant-unavailable"
                  className="inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-full bg-[#122F50]/75 px-4 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#F8F7F3]"
                >
                  <MessageCircle
                    className="h-4 w-4 text-[#B39862]"
                    aria-hidden="true"
                  />
                  <span>Continue on WhatsApp</span>
                </button>
                <p
                  id="whatsapp-assistant-unavailable"
                  role="status"
                  className="mt-3 text-center text-xs leading-relaxed text-[#526273]"
                >
                  WhatsApp assistance is not configured.{" "}
                  <Link
                    href="/#footer"
                    onClick={closePanel}
                    className="font-semibold text-[#122F50] underline decoration-[#B39862] underline-offset-2"
                  >
                    Use the enquiry form
                  </Link>
                  .
                </p>
              </>
            ) : whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackPublicEvent("whatsapp_assistance_clicked", {
                    page: pathname,
                    project: isProjectRoute ? contextProjectName : undefined,
                    source: "whatsapp_assistant_topic",
                  })
                }
                className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#122F50] px-4 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#F8F7F3] shadow-[0_12px_28px_-12px_rgba(18,47,80,0.6)] transition-colors hover:bg-[#1A3D62] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B39862]"
              >
                <MessageCircle
                  className="h-4 w-4 text-[#B39862]"
                  aria-hidden="true"
                />
                <span>Continue on WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowSelectionPrompt(true);
                    if (!expandedCategory) {
                      setExpandedCategory("details");
                    }
                  }}
                  aria-describedby="whatsapp-select-option-prompt"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#122F50] px-4 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#F8F7F3] shadow-[0_12px_28px_-12px_rgba(18,47,80,0.6)] transition-colors hover:bg-[#1A3D62] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B39862] cursor-pointer"
                >
                  <MessageCircle
                    className="h-4 w-4 text-[#B39862]"
                    aria-hidden="true"
                  />
                  <span>Continue on WhatsApp</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
                {showSelectionPrompt && (
                  <p
                    id="whatsapp-select-option-prompt"
                    role="status"
                    className="mt-2.5 text-center text-xs font-medium leading-relaxed text-[#9B690C]"
                  >
                    Please select an option above to continue on WhatsApp.
                  </p>
                )}
                {quickChatHref && (
                  <div className="mt-3 text-center">
                    <a
                      href={quickChatHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackPublicEvent("whatsapp_assistance_clicked", {
                          page: pathname,
                          project: isProjectRoute
                            ? contextProjectName
                            : undefined,
                          source: "whatsapp_assistant_quick_chat",
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#122F50] underline decoration-[#B39862] underline-offset-2 hover:text-[#8A6E42]"
                    >
                      <span>Or start a quick chat directly</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <button
          ref={triggerRef}
          type="button"
          onClick={togglePanel}
          aria-label={
            isOpen ? "Close WhatsApp assistance" : "Open WhatsApp assistance"
          }
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-controls="whatsapp-assistant-panel"
          className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#B39862]/50 bg-[#122F50] text-[#F8F7F3] shadow-[0_14px_36px_-14px_rgba(18,47,80,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1A3D62] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B39862] motion-reduce:transition-none md:h-auto md:min-h-14 md:w-auto md:gap-3 md:px-5 cursor-pointer"
        >
          <MessageCircle
            className="h-5 w-5 text-[#B39862]"
            aria-hidden="true"
          />
          <span className="hidden text-xs font-semibold uppercase tracking-[0.12em] md:inline">
            WhatsApp Assistance
          </span>
        </button>
      </div>
    </div>
  );
}

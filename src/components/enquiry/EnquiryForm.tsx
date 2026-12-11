"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Info, Loader2, MessageCircle } from "lucide-react";
import {
  DELIVERED_PORTFOLIO_PROJECTS,
  DHOLERA_PROJECT,
} from "@/data/projects";
import { usePublicConfig } from "@/components/layout/PublicConfigContext";
import { EnquirySubmitResult, submitEnquiry } from "@/lib/submitEnquiry";
import {
  buildDuplicateEnquiryWhatsAppMessage,
  buildWhatsAppUrl,
  trackPublicEvent,
} from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

interface EnquiryDownloadAction {
  title: string;
  downloadLabel: string;
  documentUrl: string;
}

interface EnquiryFormProps {
  onClose: () => void;
  defaultProject?: string;
  projectSlug?: string;
  onSuccess?: () => void;
  downloadAction?: EnquiryDownloadAction | null;
}

interface FormValues {
  fullName: string;
  email: string;
  mobile: string;
  project: string;
  message: string;
  consent: boolean;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const PROJECT_OPTIONS = [
  DHOLERA_PROJECT.name === "SKD Dholera Horizon"
    ? "SKD Dholera Smart Enclave"
    : DHOLERA_PROJECT.name,
  ...DELIVERED_PORTFOLIO_PROJECTS.map((p) => p.name),
  "Other SKD Empire Projects",
  "General Enquiry",
];

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (values.fullName.trim().length < 6) {
    errors.fullName = "Please enter your full name (minimum 6 characters).";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  const cleanedMobile = values.mobile.trim().replace(/[\s-]/g, "");
  const mobileRegex = /^(?:\+91)?[6-9]\d{9}$/;
  if (!mobileRegex.test(cleanedMobile)) {
    errors.mobile =
      "Please enter a valid 10-digit Indian mobile number (optional +91).";
  }

  if (!values.project) {
    errors.project = "Please select an interested project.";
  }

  if (values.message.length > 1000) {
    errors.message = "Message must not exceed 1000 characters.";
  }

  if (!values.consent) {
    errors.consent =
      "Please acknowledge the Privacy Policy and consent to be contacted.";
  }

  return errors;
}

export function EnquiryForm({
  onClose,
  defaultProject,
  projectSlug,
  onSuccess,
  downloadAction,
}: EnquiryFormProps) {
  const projectOptions =
    defaultProject && !PROJECT_OPTIONS.includes(defaultProject)
      ? [defaultProject, ...PROJECT_OPTIONS]
      : PROJECT_OPTIONS;

  const { whatsappNumber: cmsWhatsappNumber } = usePublicConfig();
  const configuredWhatsapp =
    cmsWhatsappNumber?.trim() || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

  const [values, setValues] = useState<FormValues>({
    fullName: "",
    email: "",
    mobile: "",
    project: defaultProject || "SKD Dholera Smart Enclave",
    message: "",
    consent: false,
  });
  const [honeypot, setHoneypot] = useState("");
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `enq-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<EnquirySubmitResult | null>(
    null
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    setSubmitResult(null);

    const source = downloadAction
      ? "BROCHURE_DOWNLOAD"
      : defaultProject || projectSlug
        ? "PROJECT_ENQUIRY"
        : values.project === "General Enquiry"
          ? "GENERAL_ENQUIRY"
          : "PROJECT_ENQUIRY";

    const resolvedProjectSlug =
      projectSlug ||
      (values.project === DHOLERA_PROJECT.name ||
      values.project === "SKD Dholera Smart Enclave"
        ? DHOLERA_PROJECT.slug
        : DELIVERED_PORTFOLIO_PROJECTS.find((p) => p.name === values.project)
            ?.slug);

    const result = await submitEnquiry({
      ...values,
      projectSlug: resolvedProjectSlug,
      source,
      brochureTitle: downloadAction?.title,
      idempotencyKey,
      website: honeypot,
    });
    setIsSubmitting(false);
    setSubmitResult(result);

    if (result.status === "success") {
      onSuccess?.();
    } else if (result.status === "duplicate") {
      trackPublicEvent("project_enquiry_duplicate_blocked", {
        project: values.project,
        source,
      });
    }
  };

  if (submitResult?.status === "duplicate") {
    const duplicateWhatsappHref = buildWhatsAppUrl(
      configuredWhatsapp,
      buildDuplicateEnquiryWhatsAppMessage(values.project)
    );

    return (
      <div className="py-6 text-center" role="status" aria-live="polite">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A46A]/50 bg-[#FFFFFF] text-[#102A4C]">
          <Info className="h-7 w-7 text-[#B79A6B]" aria-hidden="true" />
        </div>
        <h3 className="mt-5 font-editorial text-2xl font-medium text-[#102A4C]">
          You&apos;ve Already Sent an Enquiry
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[#292D32]">
          We&apos;ve already received your enquiry for{" "}
          <strong className="font-semibold text-[#102A4C]">
            {values.project}
          </strong>{" "}
          today.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[#292D32]">
          Our team will contact you soon. You can submit another enquiry for
          this project tomorrow, or explore our other projects.
        </p>
        <p className="mt-3 text-xs text-[#55524D]">
          Need immediate assistance? Connect with our team on WhatsApp.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/upcoming-projects"
            onClick={onClose}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#142F52] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#1B3B66]"
          >
            <span>Explore Other Projects</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          {duplicateWhatsappHref && (
            <a
              href={duplicateWhatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackPublicEvent("whatsapp_assistance_clicked", {
                  project: values.project,
                  source: "duplicate_enquiry_popup",
                })
              }
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#B79A6B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#102A4C] transition-colors hover:bg-[#C6A46A]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-full border border-[#D8CFBE] bg-white px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#102A4C] transition-colors hover:border-[#B79A6B] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  if (submitResult?.status === "success") {
    const isRelativeDownload = downloadAction?.documentUrl.startsWith("/");
    return (
      <div className="py-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A46A]/50 bg-[#FFFFFF] text-[#102A4C]">
          <CheckCircle2 className="h-7 w-7 text-[#B79A6B]" aria-hidden="true" />
        </div>
        <h3 className="mt-5 font-editorial text-2xl font-medium text-[#102A4C]">
          Enquiry Received
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[#292D32]">
          {submitResult.message}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {downloadAction && (
            <a
              href={downloadAction.documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              {...(isRelativeDownload ? { download: "" } : {})}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#B79A6B] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#102A4C] transition-colors hover:bg-[#C6A46A]"
            >
              <span>Download Brochure</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-full bg-[#142F52] px-8 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FFFFFF] transition-colors hover:bg-[#1B3B66] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      {/* Honeypot anti-spam field */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="enquiry-website">Website</label>
        <input
          id="enquiry-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>
      {/* Full Name */}
      <div>
        <label
          htmlFor="enquiry-full-name"
          className="block text-xs font-medium uppercase tracking-[0.14em] text-[#102A4C]"
        >
          Full Name <span className="text-[#B79A6B]">*</span>
        </label>
        <input
          id="enquiry-full-name"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          value={values.fullName}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, fullName: e.target.value }))
          }
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? "err-full-name" : undefined}
          placeholder="Enter your full name"
          className={cn(
            "mt-1.5 w-full rounded-[8px] border bg-[#FFFFFF] px-3.5 py-2.5 text-[16px] text-[#292B29] placeholder:text-[#777168]/65 transition-colors focus:border-[#B79A6B] focus:outline-none",
            errors.fullName ? "border-[#B33A3A]" : "border-[#DFCFB2]"
          )}
        />
        {errors.fullName && (
          <p id="err-full-name" role="alert" className="mt-1 text-xs text-[#9E2A2B]">
            {errors.fullName}
          </p>
        )}
      </div>

      {/* Email & Mobile */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="enquiry-email"
            className="block text-xs font-medium uppercase tracking-[0.14em] text-[#102A4C]"
          >
            Email Address <span className="text-[#B79A6B]">*</span>
          </label>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={values.email}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, email: e.target.value }))
            }
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "err-email" : undefined}
            placeholder="name@example.com"
            className={cn(
              "mt-1.5 w-full rounded-[8px] border bg-[#FFFFFF] px-3.5 py-2.5 text-[16px] text-[#292B29] placeholder:text-[#777168]/65 transition-colors focus:border-[#B79A6B] focus:outline-none",
              errors.email ? "border-[#B33A3A]" : "border-[#DFCFB2]"
            )}
          />
          {errors.email && (
            <p id="err-email" role="alert" className="mt-1 text-xs text-[#9E2A2B]">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="enquiry-mobile"
            className="block text-xs font-medium uppercase tracking-[0.14em] text-[#102A4C]"
          >
            Mobile Number <span className="text-[#B79A6B]">*</span>
          </label>
          <input
            id="enquiry-mobile"
            name="mobile"
            type="tel"
            autoComplete="tel"
            required
            value={values.mobile}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, mobile: e.target.value }))
            }
            aria-invalid={Boolean(errors.mobile)}
            aria-describedby={errors.mobile ? "err-mobile" : undefined}
            placeholder="+91 98765 43210"
            className={cn(
              "mt-1.5 w-full rounded-[8px] border bg-[#FFFFFF] px-3.5 py-2.5 text-[16px] text-[#292B29] placeholder:text-[#777168]/65 transition-colors focus:border-[#B79A6B] focus:outline-none",
              errors.mobile ? "border-[#B33A3A]" : "border-[#DFCFB2]"
            )}
          />
          {errors.mobile && (
            <p id="err-mobile" role="alert" className="mt-1 text-xs text-[#9E2A2B]">
              {errors.mobile}
            </p>
          )}
        </div>
      </div>

      {/* Interested Project */}
      <div>
        <label
          htmlFor="enquiry-project"
          className="block text-xs font-medium uppercase tracking-[0.14em] text-[#102A4C]"
        >
          Interested Project <span className="text-[#B79A6B]">*</span>
        </label>
        <select
          id="enquiry-project"
          name="project"
          required
          value={values.project}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, project: e.target.value }))
          }
          aria-invalid={Boolean(errors.project)}
          aria-describedby={errors.project ? "err-project" : undefined}
          className={cn(
            "mt-1.5 w-full rounded-[8px] border bg-[#FFFFFF] px-3.5 py-2.5 text-[16px] text-[#292B29] transition-colors focus:border-[#B79A6B] focus:outline-none",
            errors.project ? "border-[#B33A3A]" : "border-[#DFCFB2]"
          )}
        >
          {projectOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.project && (
          <p id="err-project" role="alert" className="mt-1 text-xs text-[#9E2A2B]">
            {errors.project}
          </p>
        )}
      </div>

      {/* Optional Message */}
      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="enquiry-message"
            className="block text-xs font-medium uppercase tracking-[0.14em] text-[#102A4C]"
          >
            Your Message{" "}
            <span className="font-normal lowercase text-[#777168]">
              (optional)
            </span>
          </label>
          <span className="text-[11px] text-[#777168]">
            {values.message.length}/1000
          </span>
        </div>
        <textarea
          id="enquiry-message"
          name="message"
          rows={3}
          maxLength={1000}
          value={values.message}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, message: e.target.value }))
          }
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "err-message" : undefined}
          placeholder="Tell us about your preferences or questions"
          className={cn(
            "mt-1.5 w-full resize-y rounded-[8px] border bg-[#FFFFFF] px-3.5 py-2.5 text-[16px] text-[#292B29] placeholder:text-[#777168]/65 transition-colors focus:border-[#B79A6B] focus:outline-none",
            errors.message ? "border-[#B33A3A]" : "border-[#DFCFB2]"
          )}
        />
        {errors.message && (
          <p id="err-message" role="alert" className="mt-1 text-xs text-[#9E2A2B]">
            {errors.message}
          </p>
        )}
      </div>

      {/* Consent Checkbox */}
      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            id="enquiry-consent"
            name="consent"
            type="checkbox"
            checked={values.consent}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, consent: e.target.checked }))
            }
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "err-consent" : undefined}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#142F52]"
          />
          <span className="text-xs leading-relaxed text-[#292D32]">
            I agree to be contacted by SKD Empire regarding my enquiry and
            acknowledge the{" "}
            <Link
              href="/privacy-policy"
              onClick={onClose}
              className="font-medium text-[#102A4C] underline underline-offset-2 hover:text-[#B79A6B]"
            >
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {errors.consent && (
          <p id="err-consent" role="alert" className="mt-1 text-xs text-[#9E2A2B]">
            {errors.consent}
          </p>
        )}
      </div>

      {/* Unconfigured or Error Status Banner */}
      {submitResult && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-[8px] border border-[#DFCFB2] bg-[#F1ECE3] p-3.5 text-xs leading-relaxed text-[#292B29]"
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#B79A6B]"
            aria-hidden="true"
          />
          <span>{submitResult.message}</span>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-transparent bg-[#142F52] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FFFFFF] transition-all duration-300 hover:border-[#C6A46A] hover:bg-[#1B3B66] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Submitting...</span>
          </>
        ) : (
          <>
            <span>SUBMIT ENQUIRY</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ConsentRecord,
  createConsentRecord,
  readConsentCookie,
  withdrawConsent,
  writeConsentCookie,
} from "@/lib/cookieConsent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

type GoogleConsent = "granted" | "denied";

export interface CmsCookiesConfig {
  gaMeasurementId?: string;
  googleAdsId?: string;
  googleAdsConversionLabel?: string;
  analyticsEnabled?: boolean;
  marketingEnabled?: boolean;
  cookieConsentText?: string;
  cookiePolicyUrl?: string;
}

const OPEN_CONSENT_EVENT = "skd:open-cookie-preferences";

function isValidGaId(id: string | undefined): id is string {
  return Boolean(id && /^G-[A-Z0-9]{4,20}$/.test(id.trim()));
}

function isValidAdsId(id: string | undefined): id is string {
  return Boolean(id && /^AW-[A-Z0-9]{4,20}$/.test(id.trim()));
}

function updateGoogleConsent(
  analytics: boolean,
  marketing: boolean
) {
  const analyticsConsent: GoogleConsent = analytics ? "granted" : "denied";
  const marketingConsent: GoogleConsent = marketing ? "granted" : "denied";

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    ((...args: unknown[]) => {
      window.dataLayer?.push(args);
    });

  window.gtag("consent", "update", {
    analytics_storage: analyticsConsent,
    ad_storage: marketingConsent,
    ad_user_data: marketingConsent,
    ad_personalization: marketingConsent,
  });
}

function loadScript(id: string, src: string): HTMLScriptElement | null {
  if (document.getElementById(id)) return null;

  const script = document.createElement("script");
  script.id = id;
  script.src = src;
  script.async = true;
  document.head.appendChild(script);
  return script;
}

function applyGoogleConsent(
  consent: ConsentRecord,
  cookiesConfig?: CmsCookiesConfig
) {
  updateGoogleConsent(consent.analytics, consent.marketing);

  const gaIdRaw =
    cookiesConfig?.gaMeasurementId?.trim() ||
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID;
  const adsIdRaw = cookiesConfig?.googleAdsId?.trim();

  const analyticsAllowedByCms =
    cookiesConfig?.analyticsEnabled !== undefined
      ? cookiesConfig.analyticsEnabled
      : true;
  const marketingAllowedByCms =
    cookiesConfig?.marketingEnabled !== undefined
      ? cookiesConfig.marketingEnabled
      : false;

  const gaId =
    analyticsAllowedByCms && consent.analytics && (isValidGaId(gaIdRaw) || (!cookiesConfig && gaIdRaw))
      ? gaIdRaw
      : undefined;
  const adsId =
    marketingAllowedByCms && consent.marketing && isValidAdsId(adsIdRaw)
      ? adsIdRaw
      : undefined;

  const primaryTagId = gaId || adsId;

  if (primaryTagId) {
    loadScript(
      "skd-google-analytics",
      `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryTagId)}`
    );
    window.gtag?.("js", new Date());
    if (gaId) {
      window.gtag?.("config", gaId, { anonymize_ip: true });
    }
    if (adsId) {
      window.gtag?.("config", adsId);
    }
  }

  if (analyticsAllowedByCms && consent.analytics && gtmId) {
    loadScript(
      "skd-google-tag-manager",
      `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`
    );
  }

  if (!gaId && !adsId) {
    document.getElementById("skd-google-analytics")?.remove();
  }
  if (!analyticsAllowedByCms || !consent.analytics) {
    document.getElementById("skd-google-tag-manager")?.remove();

    ["_ga", "_gid", "_gat"].forEach((prefix) => {
      document.cookie
        .split(";")
        .map((cookie) => cookie.trim())
        .filter((cookie) => cookie.startsWith(`${prefix}=`))
        .forEach((cookie) => {
          const name = cookie.slice(0, cookie.indexOf("="));
          document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
          document.cookie = `${name}=; Path=/; Domain=${window.location.hostname}; Max-Age=0; SameSite=Lax`;
        });
    });
  }
}

export function openCookiePreferences() {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}

export function CookieConsent({
  cookiesConfig,
}: {
  cookiesConfig?: CmsCookiesConfig;
} = {}) {
  const [bannerVisible, setBannerVisible] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const initializeGoogleConsent = useCallback(() => {
    const hasTag = Boolean(
      cookiesConfig?.gaMeasurementId ||
        cookiesConfig?.googleAdsId ||
        process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
        process.env.NEXT_PUBLIC_GTM_ID
    );
    if (hasTag) {
      window.dataLayer = window.dataLayer || [];
      window.gtag =
        window.gtag ||
        ((...args: unknown[]) => {
          window.dataLayer?.push(args);
        });
      window.gtag("consent", "default", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        wait_for_update: 500,
      });
    }
  }, [cookiesConfig?.gaMeasurementId, cookiesConfig?.googleAdsId]);

  useEffect(() => {
    initializeGoogleConsent();
    const record = readConsentCookie();

    if (record) {
      // Hydrate browser-only preferences after mounting.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAnalytics(record.analytics);
      setMarketing(record.marketing);
      applyGoogleConsent(record, cookiesConfig);
    } else {
      setAnalytics(false);
      setMarketing(false);
      setBannerVisible(true);
    }

    const openDialog = () => {
      setAnalytics(readConsentCookie()?.analytics ?? false);
      setMarketing(readConsentCookie()?.marketing ?? false);
      setDialogOpen(true);
    };

    window.addEventListener(OPEN_CONSENT_EVENT, openDialog);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, openDialog);
  }, [initializeGoogleConsent, cookiesConfig]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (dialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!dialogOpen && dialog.open) {
      dialog.close();
    }
  }, [dialogOpen]);

  const savePreferences = (nextAnalytics: boolean, nextMarketing: boolean) => {
    const record = createConsentRecord({
      analytics: nextAnalytics,
      marketing: nextMarketing,
    });

    writeConsentCookie(record);
    setAnalytics(nextAnalytics);
    setMarketing(nextMarketing);
    setBannerVisible(false);
    setDialogOpen(false);
    applyGoogleConsent(record, cookiesConfig);
  };

  const acceptAll = () => savePreferences(true, true);
  const rejectOptional = () => savePreferences(false, false);

  const closeDialog = () => setDialogOpen(false);

  const withdraw = () => {
    withdrawConsent();
    setAnalytics(false);
    setMarketing(false);
    setDialogOpen(false);
    setBannerVisible(true);
    applyGoogleConsent(
      createConsentRecord({ analytics: false, marketing: false }),
      cookiesConfig
    );
  };

  const policyHref = cookiesConfig?.cookiePolicyUrl?.trim() || "/privacy-policy";
  const bannerCopy =
    cookiesConfig?.cookieConsentText?.trim() ||
    "Essential storage keeps this website working. Optional analytics and marketing stay off until you choose otherwise.";

  return (
    <>
      {bannerVisible && (
        <aside
          className="cookie-consent-banner"
          role="region"
          aria-label="Cookie consent"
        >
          <div className="cookie-consent-copy">
            <p className="cookie-consent-eyebrow">Privacy choices</p>
            <p className="cookie-consent-title">Your browsing preferences</p>
            <p className="cookie-consent-text">
              {bannerCopy}{" "}
              <Link href={policyHref}>Privacy Policy</Link>
            </p>
          </div>
          <div className="cookie-consent-actions">
            <button type="button" onClick={acceptAll}>
              Accept All
            </button>
            <button type="button" onClick={rejectOptional}>
              Reject Optional
            </button>
            <button
              type="button"
              onClick={() => setDialogOpen(true)}
              className="cookie-consent-customize"
            >
              Customize Preferences
            </button>
          </div>
        </aside>
      )}

      <dialog
        ref={dialogRef}
        className="cookie-preferences-dialog"
        aria-labelledby="cookie-preferences-heading"
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClose={() => setDialogOpen(false)}
      >
        <div className="cookie-dialog-header">
          <div>
            <p className="cookie-consent-eyebrow">Privacy settings</p>
            <h2 id="cookie-preferences-heading">Cookie preferences</h2>
          </div>
          <button
            type="button"
            className="cookie-dialog-close"
            aria-label="Close cookie preferences"
            onClick={closeDialog}
          >
            ×
          </button>
        </div>

        <div className="cookie-dialog-content">
          <div className="cookie-category">
            <div>
              <h3>Essential</h3>
              <p>
                Required for core website operation and remembering your
                privacy choice.
              </p>
            </div>
            <span className="cookie-required">Always active</span>
          </div>

          <label className="cookie-category">
            <div>
              <h3>Analytics</h3>
              <p>
                Helps measure website usage when a Google analytics tag is
                configured.
              </p>
            </div>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(event) => setAnalytics(event.target.checked)}
            />
          </label>

          <label className="cookie-category">
            <div>
              <h3>Marketing</h3>
              <p>
                Allows advertising storage and personalization when supported
                Google tags are configured.
              </p>
            </div>
            <input
              type="checkbox"
              checked={marketing}
              onChange={(event) => setMarketing(event.target.checked)}
            />
          </label>

          <p className="cookie-retention">
            Preferences are retained for 180 days and include a consent version
            and timestamp.
          </p>
        </div>

        <div className="cookie-dialog-actions">
          <button type="button" onClick={() => savePreferences(analytics, marketing)}>
            Save Preferences
          </button>
          <button type="button" onClick={acceptAll}>
            Accept All
          </button>
          <button type="button" onClick={withdraw} className="cookie-withdraw">
            Withdraw Consent
          </button>
        </div>
      </dialog>
    </>
  );
}

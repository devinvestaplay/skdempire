export const CONSENT_COOKIE_NAME = "skd_cookie_consent";
export const CONSENT_VERSION = "1";
export const CONSENT_MAX_AGE_SECONDS = 180 * 24 * 60 * 60;

export type ConsentPreferences = {
  essential: true;
  analytics: boolean;
  marketing: boolean;
};

export type ConsentRecord = ConsentPreferences & {
  version: string;
  timestamp: string;
  expiresAt: string;
};

export function createConsentRecord(
  preferences: Omit<ConsentPreferences, "essential">,
  now = new Date()
): ConsentRecord {
  const expires = new Date(
    now.getTime() + CONSENT_MAX_AGE_SECONDS * 1000
  );

  return {
    essential: true,
    analytics: preferences.analytics,
    marketing: preferences.marketing,
    version: CONSENT_VERSION,
    timestamp: now.toISOString(),
    expiresAt: expires.toISOString(),
  };
}

export function serializeConsent(record: ConsentRecord): string {
  return encodeURIComponent(JSON.stringify(record));
}

export function parseConsentCookie(value: string | undefined): ConsentRecord | null {
  if (!value) return null;

  try {
    const record = JSON.parse(decodeURIComponent(value)) as Partial<ConsentRecord>;
    if (
      record.version !== CONSENT_VERSION ||
      typeof record.analytics !== "boolean" ||
      typeof record.marketing !== "boolean" ||
      typeof record.timestamp !== "string" ||
      typeof record.expiresAt !== "string"
    ) {
      return null;
    }

    const expiresAt = new Date(record.expiresAt);
    if (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= Date.now()) {
      return null;
    }

    return {
      essential: true,
      analytics: record.analytics,
      marketing: record.marketing,
      version: record.version,
      timestamp: record.timestamp,
      expiresAt: record.expiresAt,
    };
  } catch {
    return null;
  }
}

export function readConsentCookie(
  cookieHeader = typeof document === "undefined" ? "" : document.cookie
): ConsentRecord | null {
  const cookie = cookieHeader
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${CONSENT_COOKIE_NAME}=`));

  if (!cookie) return null;
  return parseConsentCookie(cookie.slice(cookie.indexOf("=") + 1));
}

export function writeConsentCookie(record: ConsentRecord): void {
  if (typeof document === "undefined") return;

  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${CONSENT_COOKIE_NAME}=${serializeConsent(record)}; ` +
    `Path=/; Max-Age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

export function withdrawConsent(): void {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${CONSENT_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}

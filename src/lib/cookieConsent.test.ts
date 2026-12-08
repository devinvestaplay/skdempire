import { describe, expect, it } from "vitest";
import {
  CONSENT_MAX_AGE_SECONDS,
  CONSENT_VERSION,
  createConsentRecord,
  parseConsentCookie,
  readConsentCookie,
  serializeConsent,
  withdrawConsent,
  writeConsentCookie,
} from "./cookieConsent";

describe("cookie consent", () => {
  it("defaults optional categories to disabled", () => {
    const record = createConsentRecord(
      { analytics: false, marketing: false },
      new Date("2026-01-01T00:00:00.000Z")
    );

    expect(record.essential).toBe(true);
    expect(record.analytics).toBe(false);
    expect(record.marketing).toBe(false);
  });

  it("stores version, timestamp and a 180-day expiry", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    const record = createConsentRecord(
      { analytics: true, marketing: false },
      now
    );

    expect(record.version).toBe(CONSENT_VERSION);
    expect(record.timestamp).toBe(now.toISOString());
    expect(Date.parse(record.expiresAt) - now.getTime()).toBe(
      CONSENT_MAX_AGE_SECONDS * 1000
    );
  });

  it("accepts a valid consent record and rejects expired records", () => {
    const valid = createConsentRecord(
      { analytics: true, marketing: true },
      new Date(Date.now() - 1000)
    );
    expect(parseConsentCookie(serializeConsent(valid))).not.toBeNull();

    const expired = {
      ...valid,
      expiresAt: new Date(Date.now() - 1000).toISOString(),
    };
    expect(parseConsentCookie(serializeConsent(expired))).toBeNull();
  });

  it("rejects a changed consent version", () => {
    const record = {
      ...createConsentRecord({ analytics: true, marketing: true }),
      version: "old",
    };
    expect(parseConsentCookie(serializeConsent(record))).toBeNull();
  });

  it("writes and reads a first-party consent cookie", () => {
    const record = createConsentRecord({
      analytics: false,
      marketing: false,
    });
    writeConsentCookie(record);
    expect(readConsentCookie()).not.toBeNull();
  });

  it("withdrawal removes the consent cookie", () => {
    writeConsentCookie(
      createConsentRecord({ analytics: true, marketing: true })
    );
    withdrawConsent();
    expect(readConsentCookie()).toBeNull();
  });
});

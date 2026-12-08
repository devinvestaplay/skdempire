import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CookieConsent } from "./CookieConsent";
import { readConsentCookie, withdrawConsent } from "@/lib/cookieConsent";

describe("CookieConsent", () => {
  afterEach(cleanup);

  beforeEach(() => {
    withdrawConsent();
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "");
    vi.stubEnv("NEXT_PUBLIC_GTM_ID", "");
  });

  it("shows the consent banner on first visit and loads no optional scripts", () => {
    render(<CookieConsent />);

    expect(screen.getByRole("region", { name: "Cookie consent" })).toBeInTheDocument();
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull();
  });

  it("accepts all optional categories", () => {
    render(<CookieConsent />);
    fireEvent.click(screen.getByRole("button", { name: "Accept All" }));

    expect(readConsentCookie()?.analytics).toBe(true);
    expect(readConsentCookie()?.marketing).toBe(true);
  });

  it("rejects optional categories", () => {
    render(<CookieConsent />);
    fireEvent.click(screen.getByRole("button", { name: "Reject Optional" }));

    expect(readConsentCookie()?.analytics).toBe(false);
    expect(readConsentCookie()?.marketing).toBe(false);
  });

  it("opens accessible preferences and can withdraw consent", async () => {
    render(<CookieConsent />);
    fireEvent.click(
      screen.getByRole("button", { name: "Customize Preferences" })
    );

    const dialog = screen.getByRole("dialog", { name: "Cookie preferences" });
    expect(dialog).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Withdraw Consent" }));

    await waitFor(() => expect(readConsentCookie()).toBeNull());
  });

  it("persists navigation choices across remount", () => {
    const { unmount } = render(<CookieConsent />);
    fireEvent.click(screen.getByRole("button", { name: "Reject Optional" }));
    unmount();

    render(<CookieConsent />);
    expect(screen.queryByRole("region", { name: "Cookie consent" })).toBeNull();
    expect(readConsentCookie()?.analytics).toBe(false);
  });
});

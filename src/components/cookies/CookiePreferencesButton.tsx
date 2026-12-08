"use client";

import { openCookiePreferences } from "./CookieConsent";

export function CookiePreferencesButton() {
  return (
    <button
      type="button"
      onClick={openCookiePreferences}
      className="transition-colors hover:text-text-on-dark"
    >
      Cookie Preferences
    </button>
  );
}

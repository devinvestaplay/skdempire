import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WhatsAppAssistant } from "./WhatsAppAssistant";

describe("WhatsAppAssistant", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
  });

  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", "");
  });

  it("opens an accessible panel and closes on Escape, returning focus to its trigger", async () => {
    render(<WhatsAppAssistant />);

    const trigger = screen.getByRole("button", {
      name: "Open WhatsApp assistance",
    });
    fireEvent.click(trigger);

    const panel = screen.getByRole("dialog", { name: "SKD Empire" });
    await waitFor(() => expect(panel).toHaveFocus());
    expect(
      screen.getByRole("group", { name: "Choose an enquiry topic" })
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });

    await waitFor(() => expect(panel).toHaveAttribute("aria-hidden", "true"));
    expect(trigger).toHaveFocus();
  });

  it("expands one accordion at a time, selects a sub-option, and encodes the WhatsApp message", () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", "1234567890");
    render(<WhatsAppAssistant />);

    fireEvent.click(
      screen.getByRole("button", { name: "Open WhatsApp assistance" })
    );

    // Prompts if user clicks Continue on WhatsApp without selecting an option
    fireEvent.click(
      screen.getByRole("button", { name: /Continue on WhatsApp/ })
    );
    expect(
      screen.getByText(/Please select an option above/i)
    ).toBeInTheDocument();

    const pricingTrigger = screen.getByRole("button", {
      name: "Pricing & Availability",
    });
    fireEvent.click(pricingTrigger);
    expect(pricingTrigger).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("button", { name: "Project Details" })
    ).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(screen.getByRole("button", { name: "Payment Plans" }));

    const link = screen.getByRole("link", { name: /Continue on WhatsApp/ });
    const url = new URL(link.getAttribute("href") ?? "");

    expect(url.origin + url.pathname).toBe("https://wa.me/1234567890");
    expect(url.searchParams.get("text")).toContain("Pricing & Availability");
    expect(url.searchParams.get("text")).toContain("Payment Plans");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("shows a clear fallback when the WhatsApp number is not configured", () => {
    render(<WhatsAppAssistant />);

    fireEvent.click(
      screen.getByRole("button", { name: "Open WhatsApp assistance" })
    );

    expect(
      screen.getByRole("button", { name: /Continue on WhatsApp/ })
    ).toBeDisabled();
    expect(
      screen.getByRole("link", { name: "Use the enquiry form" })
    ).toHaveAttribute("href", "/#footer");
  });
});

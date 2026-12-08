import type { Metadata } from "next";
import { Manrope, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { CookieConsent } from "@/components/cookies/CookieConsent";
import { WhatsAppAssistant } from "@/components/enquiry/WhatsAppAssistant";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SKD Empire | Luxury Real Estate & Architectural Developments",
    template: "%s | SKD Empire",
  },
  description:
    "SKD Empire is an Indian real estate development company creating remarkable architectural spaces, landmark residential developments, and visionary urban communities.",
  keywords: [
    "SKD Empire",
    "luxury real estate India",
    "Dholera development",
    "architectural developments",
    "real estate developer",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${cormorant.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-bg-primary text-text-primary font-sans antialiased">
        <SmoothScroll />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppAssistant />
        <CookieConsent />
      </body>
    </html>
  );
}

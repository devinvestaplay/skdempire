import type { Metadata } from "next";
import { Manrope, Cormorant_Garamond } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { PublicShellServer } from "@/components/layout/PublicShellServer";
import { fetchPublicSeo, resolveProductionBaseUrl } from "@/lib/cms/seo";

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

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchPublicSeo();
  const g = seo.global;
  const baseUrl = resolveProductionBaseUrl(g.canonicalUrl);
  const siteName = g.siteName || "SKD Empire";
  const defaultTitle =
    g.title?.trim() ||
    "SKD Empire | Luxury Real Estate & Architectural Developments";
  const description =
    g.description?.trim() ||
    "SKD Empire is an Indian real estate development company creating remarkable architectural spaces, landmark residential developments, and visionary urban communities.";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: defaultTitle,
      template: `%s | ${siteName}`,
    },
    description,
    keywords:
      g.keywords && g.keywords.length > 0
        ? g.keywords
        : [
            "SKD Empire",
            "luxury real estate India",
            "Dholera development",
            "architectural developments",
            "real estate developer",
          ],
    openGraph: {
      type: "website",
      siteName,
      title: g.ogTitle?.trim() || defaultTitle,
      description: g.ogDescription?.trim() || description,
      ...(g.ogImageUrl ? { images: [{ url: g.ogImageUrl }] } : {}),
    },
    twitter: {
      card: g.twitterCard || "summary_large_image",
      title: g.twitterTitle?.trim() || g.ogTitle?.trim() || defaultTitle,
      description:
        g.twitterDescription?.trim() || g.ogDescription?.trim() || description,
      ...(g.ogImageUrl ? { images: [g.ogImageUrl] } : {}),
    },
    robots: {
      index: !g.noIndex,
      follow: !g.noFollow,
    },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${cormorant.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-bg-primary text-text-primary font-sans antialiased">
        <Suspense fallback={null}>
          <PublicShellServer>{children}</PublicShellServer>
        </Suspense>
      </body>
    </html>
  );
}

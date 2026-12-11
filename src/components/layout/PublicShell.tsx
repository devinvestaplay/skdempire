'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  CookieConsent,
  type CmsCookiesConfig,
} from '@/components/cookies/CookieConsent';
import { WhatsAppAssistant } from '@/components/enquiry/WhatsAppAssistant';
import { Navbar } from '@/components/layout/Navbar';
import { PublicConfigProvider } from '@/components/layout/PublicConfigContext';
import { SmoothScroll } from '@/components/layout/SmoothScroll';

export function PublicShell({
  children,
  footer,
  whatsappNumber,
  cookiesConfig,
}: {
  children: ReactNode;
  footer: ReactNode;
  whatsappNumber?: string;
  cookiesConfig?: CmsCookiesConfig;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <PublicConfigProvider whatsappNumber={whatsappNumber}>
      <SmoothScroll />
      <Navbar />
      <main className="flex-1">{children}</main>
      {footer}
      <WhatsAppAssistant whatsappNumber={whatsappNumber} />
      <CookieConsent cookiesConfig={cookiesConfig} />
    </PublicConfigProvider>
  );
}

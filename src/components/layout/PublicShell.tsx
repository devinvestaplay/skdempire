'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { CookieConsent } from '@/components/cookies/CookieConsent';
import { WhatsAppAssistant } from '@/components/enquiry/WhatsAppAssistant';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { SmoothScroll } from '@/components/layout/SmoothScroll';

export function PublicShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <SmoothScroll />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppAssistant />
      <CookieConsent />
    </>
  );
}

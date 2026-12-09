import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { PublicShell } from '@/components/layout/PublicShell';
import { getPublicSiteSettings } from '@/lib/cms/settings';

export async function PublicShellServer({ children }: { children: ReactNode }) {
  const settings = await getPublicSiteSettings();

  return (
    <PublicShell
      footer={<Footer />}
      whatsappNumber={settings.contact.whatsappNumber}
      cookiesConfig={settings.cookies}
    >
      {children}
    </PublicShell>
  );
}

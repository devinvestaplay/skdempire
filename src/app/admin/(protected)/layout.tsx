import { redirect } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';
import { AdminProvider } from '@/components/admin/AdminContext';
import { AdminShell } from '@/components/admin/AdminShell';
import { getServerAdminSession } from '@/lib/admin/bff';

async function ProtectedAdminGate({ children }: { children: ReactNode }) {
  const admin = await getServerAdminSession();
  if (!admin) {
    redirect('/admin/login');
  }

  return (
    <AdminProvider initialAdmin={admin}>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}

export const instant = false;

export default function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8F3] text-sm text-[#777168]">
          Verifying admin session...
        </div>
      }
    >
      <ProtectedAdminGate>{children}</ProtectedAdminGate>
    </Suspense>
  );
}

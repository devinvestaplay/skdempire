import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { LoginForm } from '@/components/admin/LoginForm';
import { getServerAdminSession } from '@/lib/admin/bff';

async function RedirectIfAuthenticated() {
  const session = await getServerAdminSession();
  if (session) {
    redirect('/admin/dashboard');
  }
  return null;
}

export const instant = false;

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF8F3] px-4 py-12">
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>

      <div className="w-full max-w-md rounded-2xl border border-[#E5DED2] bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#0D1F38] text-sm font-semibold tracking-wider text-[#E5CFA6]">
            SKD
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B79A6B]">
            SKD Group CMS
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#0D1F38]">
            Admin Sign In
          </h1>
          <p className="mt-1 text-sm text-[#777168]">
            Manage SKD Empire and SKD India content securely.
          </p>
        </div>

        <LoginForm />
      </div>
    </div>
  );
}

'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AdminSiteSummary, AdminUserProfile } from '@/lib/admin/types';

interface AdminContextValue {
  admin: AdminUserProfile;
  sites: AdminSiteSummary[];
  activeSite: AdminSiteSummary | null;
  setActiveSiteKey: (key: string) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({
  initialAdmin,
  children,
}: {
  initialAdmin: AdminUserProfile;
  children: ReactNode;
}) {
  const sites = initialAdmin.sites;
  const defaultKey =
    sites.find((s) => s.key === 'skd-empire')?.key ?? sites[0]?.key ?? '';

  const [selectedSiteKey, setSelectedSiteKey] = useState<string>(defaultKey);

  const setActiveSiteKey = useCallback(
    (key: string) => {
      if (sites.some((s) => s.key === key)) {
        setSelectedSiteKey(key);
      }
    },
    [sites],
  );

  const activeSite = useMemo(
    () => sites.find((s) => s.key === selectedSiteKey) ?? sites[0] ?? null,
    [sites, selectedSiteKey],
  );

  const value = useMemo(
    () => ({
      admin: initialAdmin,
      sites,
      activeSite,
      setActiveSiteKey,
    }),
    [initialAdmin, sites, activeSite, setActiveSiteKey],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error('useAdmin must be used inside AdminProvider');
  }
  return ctx;
}

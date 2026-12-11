'use client';

import { createContext, useContext, type ReactNode } from 'react';

interface PublicConfigContextValue {
  whatsappNumber?: string;
}

const PublicConfigContext = createContext<PublicConfigContextValue>({});

export function PublicConfigProvider({
  whatsappNumber,
  children,
}: {
  whatsappNumber?: string;
  children: ReactNode;
}) {
  return (
    <PublicConfigContext.Provider value={{ whatsappNumber }}>
      {children}
    </PublicConfigContext.Provider>
  );
}

export function usePublicConfig() {
  return useContext(PublicConfigContext);
}

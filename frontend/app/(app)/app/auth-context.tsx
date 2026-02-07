"use client";

import * as React from "react";

export interface AppAuthValue {
  accessToken: string | null;
  organizationId: string | null;
  getDashboardHeaders: () => Record<string, string>;
}

const AppAuthContext = React.createContext<AppAuthValue | null>(null);

export function useAppAuth(): AppAuthValue {
  const ctx = React.useContext(AppAuthContext);
  if (!ctx) {
    return {
      accessToken: null,
      organizationId: null,
      getDashboardHeaders: () => ({}),
    };
  }
  return ctx;
}

export function AppAuthProvider({
  children,
  accessToken,
  organizationId,
}: {
  children: React.ReactNode;
  accessToken: string | null;
  organizationId: string | null;
}) {
  const value = React.useMemo<AppAuthValue>(() => ({
    accessToken,
    organizationId,
    getDashboardHeaders: () => {
      const headers: Record<string, string> = {};
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
      }
      if (organizationId) {
        headers["X-Organization-Id"] = organizationId;
      }
      return headers;
    },
  }), [accessToken, organizationId]);

  return (
    <AppAuthContext.Provider value={value}>
      {children}
    </AppAuthContext.Provider>
  );
}

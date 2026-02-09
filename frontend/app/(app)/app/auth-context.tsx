"use client";

import * as React from "react";

export interface AppAuthValue {
  accessToken: string | null;
  organizationId: string | null;
  getDashboardHeaders: () => Record<string, string>;
  /** Call when a dashboard API returns 401 to sign out and redirect to login */
  onUnauthorized: () => void;
}

const AppAuthContext = React.createContext<AppAuthValue | null>(null);

export function useAppAuth(): AppAuthValue {
  const ctx = React.useContext(AppAuthContext);
  if (!ctx) {
    return {
      accessToken: null,
      organizationId: null,
      getDashboardHeaders: () => ({}),
      onUnauthorized: () => {},
    };
  }
  return ctx;
}

export function AppAuthProvider({
  children,
  accessToken,
  organizationId,
  onUnauthorized,
}: {
  children: React.ReactNode;
  accessToken: string | null;
  organizationId: string | null;
  onUnauthorized: () => void;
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
    onUnauthorized,
  }), [accessToken, organizationId, onUnauthorized]);

  return (
    <AppAuthContext.Provider value={value}>
      {children}
    </AppAuthContext.Provider>
  );
}

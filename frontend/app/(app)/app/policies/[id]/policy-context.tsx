"use client";

import * as React from "react";

interface PolicyVersion {
  id: string;
  version_number: number;
  is_active: boolean;
  content: Record<string, unknown>;
  created_by: string | null;
  created_at: string;
}

export interface PolicyData {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  versions: PolicyVersion[];
  active_version: PolicyVersion | null;
}

export interface PolicyContextValue {
  policy: PolicyData | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const PolicyContext = React.createContext<PolicyContextValue>({
  policy: null,
  loading: true,
  error: null,
  refetch: () => {},
});

export function usePolicy() {
  return React.useContext(PolicyContext);
}

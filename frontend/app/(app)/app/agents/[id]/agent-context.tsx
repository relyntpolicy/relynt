"use client";

import * as React from "react";

interface AgentData {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  policy_id: string | null;
  policies?: { id: string; name: string } | null;
  created_at: string;
  updated_at: string;
  agent_credentials: Array<{
    id: string;
    name: string;
    is_active: boolean;
    last_used_at: string | null;
    expires_at: string | null;
    created_at: string;
    revoked_at: string | null;
  }>;
}

interface AgentContextValue {
  agent: AgentData | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const AgentContext = React.createContext<AgentContextValue>({
  agent: null,
  loading: true,
  error: null,
  refetch: () => {},
});

export function useAgent() {
  return React.useContext(AgentContext);
}

export type { AgentData };

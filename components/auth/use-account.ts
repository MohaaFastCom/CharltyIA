"use client";

import { useCallback, useEffect, useState } from "react";
import type { AccountResponse, UsageInfo } from "@/lib/analysis";

export type AccountState = { status: "loading" | "ready"; user: AccountResponse["user"]; usage: UsageInfo | null };

/** État du compte (visiteur, inscrit, abonné) et quota restant, lus depuis /api/usage. */
export function useAccount() {
  const [state, setState] = useState<AccountState>({ status: "loading", user: null, usage: null });

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/usage", { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as AccountResponse;
      setState({ status: "ready", user: data.user, usage: data.usage });
      return data;
    } catch {
      setState((s) => ({ ...s, status: "ready" }));
      return null;
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setUsage = useCallback((usage: UsageInfo) => setState((s) => ({ ...s, usage })), []);

  return { ...state, refresh, setUsage };
}

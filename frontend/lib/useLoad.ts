"use client";
// Load data from the API once, and give back { data, error, reload }.
// Every page needs this, so it lives in one hook instead of being copied around.

import { useCallback, useEffect, useState } from "react";
import { getUserId } from "./api";

export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);

  const reload = useCallback(async () => {
    if (!getUserId()) {
      setNeedsLogin(true);
      return;
    }
    try {
      setData(await load());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
    // `load` is a new function every render; we only want to run on mount or reload().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, needsLogin, reload };
}

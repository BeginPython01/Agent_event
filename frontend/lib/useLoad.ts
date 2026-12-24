"use client";
// Load data from the API and give back { data, error, needsLogin, reload }.
// Every page needs this, so it lives in one hook instead of being copied around.
//
//   const { data } = useLoad("events", "watched");   // data.events, data.watched
//
// A page names what it needs. If those answers are still in memory (lib/cache.ts) they are shown at
// once, and the fresh ones replace them when they arrive. Two pages that use the same name share the
// answer, so opening an event from Home needs no loading screen.

import { useCallback, useEffect, useState } from "react";
import { api, ApiError, isSignedIn } from "./api";
import { currentVisitor, recall, remember } from "./cache";

const LOADERS = {
  events: () => api.events(),
  watched: () => api.watched(),
  applications: () => api.applications(),
  calendar: () => api.calendar(60),
  briefing: () => api.briefing(),
  decisions: () => api.decisions(),
  actions: () => api.actions(8),
  profile: () => api.profile(),
};

type Name = keyof typeof LOADERS;
type Loaded = { [K in Name]: Awaited<ReturnType<(typeof LOADERS)[K]>> };

function fromMemory<K extends Name>(names: K[]): Pick<Loaded, K> | null {
  if (names.some((n) => recall(n) === undefined)) return null; // something is missing: load it all first
  return Object.fromEntries(names.map((n) => [n, recall(n)])) as Pick<Loaded, K>;
}

export function useLoad<K extends Name>(...names: K[]) {
  const [data, setData] = useState<Pick<Loaded, K> | null>(() => fromMemory(names));
  const [error, setError] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);

  const reload = useCallback(async () => {
    if (!(await isSignedIn())) {
      setNeedsLogin(true);
      return;
    }
    const visitor = currentVisitor();
    setError(null);
    try {
      // All at the same time, so the page waits for the slowest one, not for the sum.
      const answers = await Promise.all(names.map((n) => LOADERS[n]()));
      if (visitor !== currentVisitor()) return; // signed out while we were waiting
      names.forEach((n, i) => remember(n, answers[i]));
      setData(fromMemory(names));
    } catch (e) {
      // 401 = the login expired or was refused: go back to the login page.
      if (e instanceof ApiError && e.status === 401) setNeedsLogin(true);
      else setError(e instanceof Error ? e.message : String(e));
    }
    // `names` is a new array every render but always holds the same words; run on mount or reload().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, needsLogin, reload };
}

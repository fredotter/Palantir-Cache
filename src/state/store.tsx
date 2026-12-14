"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import { tourSteps } from "@/data/seed";
import type { Decision, Decisions } from "@/logic/review";

const KEY = "cache.v1";

interface State { hydrated: boolean; decisions: Decisions; tour: { active: boolean; step: number; seen: boolean } }
type Action =
  | { type: "hydrate"; decisions: Decisions; seen: boolean }
  | { type: "decide"; lotId: string; decision: Decision }
  | { type: "reset" }
  | { type: "tourStart" }
  | { type: "tourGo"; step: number }
  | { type: "tourEnd" };

const initial: State = { hydrated: false, decisions: {}, tour: { active: false, step: 1, seen: false } };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "hydrate":
      return { ...s, hydrated: true, decisions: a.decisions, tour: { ...s.tour, seen: a.seen } };
    case "decide":
      // A destroy is final. Any other choice can be replaced; the last one wins.
      if (s.decisions[a.lotId]?.kind === "destroy") return s;
      return { ...s, decisions: { ...s.decisions, [a.lotId]: a.decision } };
    case "reset":
      return { ...initial, hydrated: true };
    case "tourStart":
      return { ...s, tour: { ...s.tour, active: true, step: 1 } };
    case "tourGo":
      return { ...s, tour: { ...s.tour, step: Math.min(tourSteps.length, Math.max(1, a.step)) } };
    case "tourEnd":
      return { ...s, tour: { active: false, step: 1, seen: true } };
  }
}

interface Store extends State {
  decide: (lotId: string, d: Omit<Decision, "at">) => void;
  reset: () => void;
  tourStart: () => void;
  tourGo: (step: number) => void;
  tourEnd: () => void;
}

const Context = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("reset")) {
      try { window.localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
      dispatch({ type: "reset" });
      router.replace(params.has("tour") ? "/?tour=1" : "/");
      return;
    }
    let decisions: Decisions = {};
    let seen = false;
    try {
      const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
      decisions = saved?.decisions ?? {};
      seen = Boolean(saved?.seen);
    } catch { /* storage unavailable or corrupt: start clean */ }
    dispatch({ type: "hydrate", decisions, seen });
  }, [router]);

  useEffect(() => {
    if (!state.hydrated) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ decisions: state.decisions, seen: state.tour.seen }));
    } catch { /* storage unavailable */ }
  }, [state.hydrated, state.decisions, state.tour.seen]);

  const decide = useCallback<Store["decide"]>((lotId, d) => dispatch({ type: "decide", lotId, decision: { ...d, at: Date.now() } }), []);
  const reset = useCallback(() => dispatch({ type: "reset" }), []);
  const tourStart = useCallback(() => dispatch({ type: "tourStart" }), []);
  const tourGo = useCallback((step: number) => dispatch({ type: "tourGo", step }), []);
  const tourEnd = useCallback(() => dispatch({ type: "tourEnd" }), []);

  const value = useMemo(() => ({ ...state, decide, reset, tourStart, tourGo, tourEnd }), [state, decide, reset, tourStart, tourGo, tourEnd]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}

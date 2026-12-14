"use client";

import { useSearchParams } from "next/navigation";

export type From = "transfers" | "tests";
const back = { transfers: "Back to transfers", tests: "Back to tests" } as const;

/**
 * Where a step outside the review started: the "New transfer" or "Request testing" picker.
 * Those steps show no review progress and lead back to the page they came from.
 */
export function useFrom(): { from: From | null; query: string; href: string; label: string } | { from: null; query: ""; href: null; label: null } {
  const raw = useSearchParams().get("from");
  if (raw === "transfers" || raw === "tests") return { from: raw, query: `?from=${raw}`, href: `/${raw}`, label: back[raw] };
  return { from: null, query: "", href: null, label: null };
}

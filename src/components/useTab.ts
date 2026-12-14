"use client";

import { usePathname, useSearchParams } from "next/navigation";

/** The selected tab lives in `?tab=`. */
export function useTab<T extends string>(ids: readonly T[]): [T, (id: T) => void] {
  const path = usePathname();
  const raw = useSearchParams().get("tab") as T | null;
  const active = raw && ids.includes(raw) ? raw : ids[0]!;
  return [active, (id) => window.history.replaceState(null, "", `${path}?tab=${id}`)];
}

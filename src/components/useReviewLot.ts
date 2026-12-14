"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/state/store";
import { findLot } from "./lot";

/**
 * The at-risk lot behind a review step. Sends the user away when the step makes no sense:
 * no such lot, or the lot is already destroyed (which cannot be changed).
 */
export function useReviewLot() {
  const { lotId } = useParams<{ lotId: string }>();
  const router = useRouter();
  const { decisions, hydrated } = useStore();
  const found = findLot(lotId);
  const lot = found && found.dosesAtRisk > 0 ? found : undefined;
  const destroyed = decisions[lotId]?.kind === "destroy";
  useEffect(() => {
    if (!lot) router.replace(`/review/${lotId}`);
    else if (hydrated && destroyed) router.replace(`/review/${lotId}/done`);
  }, [lot, destroyed, hydrated, lotId, router]);
  return lot;
}

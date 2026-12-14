"use client";

import { lots, type Lot } from "@/data/seed";
import { atRiskLots } from "@/logic/review";
import { useStore } from "@/state/store";
import { StepHeader } from "./ui";

const started = { transfers: ["New transfer", "/transfers"], tests: ["Request testing", "/tests"] } as const;

export function LotReviewHeader({ lot, done, from }: { lot: Lot; done?: boolean; from?: "transfers" | "tests" | null }) {
  const { decisions } = useStore();
  if (from) return <StepHeader label={started[from][0]} exit={started[from][1]} />;
  if (lot.inReview === false) return <StepHeader label="Returned lot" exit="/transfers" />;
  const order = atRiskLots(lots);
  const count = order.filter((l) => decisions[l.id]).length;
  const label = done ? `${count} of ${order.length} lots done` : `Lot ${order.findIndex((l) => l.id === lot.id) + 1} of ${order.length}`;
  return <StepHeader label={label} done={count} total={order.length} />;
}

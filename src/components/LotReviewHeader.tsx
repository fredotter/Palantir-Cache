"use client";

import { lots, type Lot } from "@/data/seed";
import { atRiskLots } from "@/logic/review";
import { useStore } from "@/state/store";
import { StepHeader } from "./ui";

export function LotReviewHeader({ lot, done }: { lot: Lot; done?: boolean }) {
  const { decisions } = useStore();
  const order = atRiskLots(lots);
  const count = order.filter((l) => decisions[l.id]).length;
  const label = done ? `${count} of ${order.length} lots done` : `Lot ${order.findIndex((l) => l.id === lot.id) + 1} of ${order.length}`;
  return <StepHeader label={label} done={count} total={order.length} />;
}

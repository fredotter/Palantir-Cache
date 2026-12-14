import { allLots } from "@/data/seed";
import type { DecisionKind } from "@/logic/review";
import { Tag } from "./ui";

export const findLot = (id: string) => allLots.find((l) => l.id === id);

const tags = {
  transfer: ["transfer", "Transferred"], test: ["test", "Testing"], keep: ["neutral", "Kept"], destroy: ["risk", "Destroyed"],
} as const;

export const decisionTag = (kind: DecisionKind) => <Tag key="tag" tone={tags[kind][0]}>{tags[kind][1]}</Tag>;

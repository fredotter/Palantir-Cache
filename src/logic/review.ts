import { settings, type Candidate, type Lot } from "../data/seed";

export type DecisionKind = "transfer" | "test" | "keep" | "destroy";
export interface Decision { kind: DecisionKind; unit?: string; reason?: string; at: number }
export type Decisions = Record<string, Decision>;
export interface Evaluated extends Candidate { lost: number; usedUp: number }

export const neededPerDay = (lot: Lot) => Math.ceil(lot.onHand / lot.expiresInDays);

export const evaluate = (lot: Lot, c: Candidate): Evaluated => ({
  ...c,
  lost: Math.max(0, lot.onHand - c.perDay * (lot.expiresInDays - c.travelDays)),
  usedUp: Math.round(c.travelDays + lot.onHand / c.perDay),
});

export const candidates = (lot: Lot): Evaluated[] => lot.transferCandidates.map((c) => evaluate(lot, c));

/** A refrigerated lot can only go to a unit with cold storage. */
export const canTake = (lot: Lot, c: Candidate) => lot.storage !== "refrigerated" || c.coldStorage !== false;

export const bestTransfer = (lot: Lot): Evaluated | undefined =>
  candidates(lot).filter((c) => canTake(lot, c)).sort((a, b) => a.lost - b.lost || a.travelDays - b.travelDays)[0];

export const testInTime = (lot: Lot) => settings.testResultDays < lot.expiresInDays;

/** ", estimated" while the test turnaround is our estimate rather than a sourced figure. */
export const estimated = settings.testResultDaysIsEstimate ? ", estimated" : "";

export const lotValue = (lot: Lot) => Math.round(lot.onHand * lot.unitPriceUsd);
const dollars = (n: number) => n.toLocaleString("en-US");

export interface Check { ok: boolean; text: string; reason: string }

/** DHA-PM 6430.05: expiry within three months, lot value at least 10,000 dollars, no test in the last 12 months. */
export function testChecks(lot: Lot): Check[] {
  const months = Math.round(settings.testWindowDays / 30);
  const value = lotValue(lot);
  const min = settings.testMinValueUsd;
  const soon = lot.expiresInDays <= settings.testWindowDays;
  const enough = value >= min;
  const untested = lot.monthsSinceLastTest === null || lot.monthsSinceLastTest > 12;
  return [
    { ok: soon, text: soon ? `Expires within ${months} months` : `Expires in more than ${months} months`, reason: `expiry more than ${months} months away` },
    { ok: enough, text: enough ? `Lot value ${dollars(value)} dollars` : `Lot value ${dollars(value)} dollars, under ${dollars(min)}`, reason: `lot value under ${dollars(min)} dollars` },
    { ok: untested, text: untested ? "No test in the last 12 months" : `Tested ${lot.monthsSinceLastTest} months ago`, reason: "tested in the last 12 months" },
  ];
}

export const eligible = (lot: Lot) => testChecks(lot).every((c) => c.ok);

export const ineligibleReason = (lot: Lot) =>
  `This lot is not eligible for testing: ${testChecks(lot).filter((c) => !c.ok).map((c) => c.reason).join(" and ")}`;

export const displayDoses = (n: number) => (Math.round(n / 10) * 10).toLocaleString("en-US");
export const exactDoses = (n: number) => n.toLocaleString("en-US");

/** PRD section 7. Destroy is never suggested. */
export function suggestion(lot: Lot): Exclude<DecisionKind, "destroy"> {
  const best = bestTransfer(lot);
  if (best && best.lost === 0) return "transfer";
  if (lot.dosesAtRisk < settings.smallLossThreshold) return "keep";
  if (eligible(lot) && testInTime(lot)) return "test";
  return best && best.lost < lot.dosesAtRisk ? "transfer" : "keep";
}

export const atRiskLots = (all: Lot[]) =>
  all.filter((l) => l.dosesAtRisk > 0).sort((a, b) => b.dosesAtRisk - a.dosesAtRisk);

export const byRisk = (all: Lot[]) => [...all].sort((a, b) => b.dosesAtRisk - a.dosesAtRisk);

/** The next undecided lot after `currentId` in review order, wrapping to the start. */
export function nextUndecided(order: Lot[], decisions: Decisions, currentId?: string): Lot | undefined {
  const start = order.findIndex((l) => l.id === currentId) + 1;
  return [...order.slice(start), ...order.slice(0, start)].find((l) => l.id !== currentId && !decisions[l.id]);
}

export interface Outcome { saved: number; testing: number; loss: number; remaining: number; total: number }

export function outcome(order: Lot[], decisions: Decisions): Outcome {
  const o: Outcome = { saved: 0, testing: 0, loss: 0, remaining: 0, total: 0 };
  for (const lot of order) {
    o.total += lot.dosesAtRisk;
    o[bucket(decisions[lot.id]?.kind)] += lot.dosesAtRisk;
  }
  return o;
}

export function bucket(kind?: DecisionKind): "saved" | "testing" | "loss" | "remaining" {
  if (!kind) return "remaining";
  if (kind === "transfer") return "saved";
  return kind === "test" ? "testing" : "loss";
}

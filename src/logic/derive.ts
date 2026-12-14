import { allLots, history, settings, tests, transfers, user, type HistoryRow, type TestRow, type TransferRow } from "../data/seed";
import type { Decisions } from "./review";

/** Newest decision first, limited to lots that exist. */
const decided = (d: Decisions) =>
  Object.entries(d)
    .sort(([, a], [, b]) => b.at - a.at)
    .flatMap(([id, decision]) => {
      const lot = allLots.find((l) => l.id === id);
      return lot ? [{ lot, decision }] : [];
    });

export function testRows(d: Decisions): TestRow[] {
  const added = decided(d)
    .filter((x) => x.decision.kind === "test")
    .map<TestRow>(({ lot }) => ({
      lotId: lot.id, medicine: lot.medicine, form: lot.form, depot: lot.depot,
      expiresInDays: lot.expiresInDays, resultDueInDays: settings.testResultDays,
      status: "requested",
    }));
  return [...tests, ...added];
}

export function transferRows(d: Decisions): TransferRow[] {
  const added = decided(d)
    .filter((x) => x.decision.kind === "transfer")
    .map<TransferRow>(({ lot, decision }) => ({
      lotId: lot.id, medicine: lot.medicine, form: lot.form, from: lot.depot, to: decision.unit ?? "",
      stage: "requested", statusText: `Waiting for ${decision.unit} to accept`,
    }));
  // A declined transfer stays on the list, but once its lot has another step it no longer needs action.
  const seeded = transfers.map((t) => (t.stage === "declined" && d[t.lotId] ? { ...t, resolved: true } : t));
  return [...added, ...seeded];
}

const labels = { transfer: "Transferred", test: "Testing requested", keep: "Kept", destroy: "Destroyed" } as const;

export function historyRows(d: Decisions): HistoryRow[] {
  const added = decided(d).map<HistoryRow>(({ lot, decision }) => ({
    when: "Today", lotId: lot.id, decision: labels[decision.kind], kind: decision.kind, by: user.name,
    detail: decision.kind === "transfer" ? decision.unit ?? "" : decision.kind === "destroy" ? decision.reason ?? ""
      : decision.kind === "keep" ? "Next review" : "",
  }));
  return [...added, ...history];
}

/** Declined transfers are not open: they have nowhere to go until someone chooses another step. */
export const openTransfers = (rows: TransferRow[]) => rows.filter((r) => r.stage !== "received" && r.stage !== "declined");

export const needsAction = (rows: TransferRow[]) => rows.filter((r) => r.stage === "declined" && !r.resolved);

export function toCsv(rows: HistoryRow[]): string {
  const cell = (v: string) => `"${v.replace(/"/g, '""')}"`;
  return [["When", "Lot", "Decision", "Detail", "By"], ...rows.map((r) => [r.when, r.lotId, r.decision, r.detail, r.by])]
    .map((line) => line.map(cell).join(","))
    .join("\r\n");
}

import { describe, expect, it } from "vitest";
import { lots } from "../data/seed";
import { historyRows, openTransfers, testRows, transferRows } from "./derive";
import {
  atRiskLots, bestTransfer, candidates, displayDoses, neededPerDay, nextUndecided, outcome, suggestion, type Decisions,
} from "./review";

const lot = (id: string) => lots.find((l) => l.id === id)!;
const order = atRiskLots(lots);
const demo: Decisions = {
  "4471": { kind: "transfer", unit: "Unit Alpha", at: 1 },
  "2210": { kind: "transfer", unit: "Unit Bravo", at: 2 },
  "1029": { kind: "test", at: 3 },
  "5520": { kind: "keep", at: 4 },
};

describe("PRD section 10", () => {
  it("overview totals and order", () => {
    expect(order.map((l) => l.id)).toEqual(["4471", "2210", "1029", "5520"]);
    expect(outcome(order, {}).total).toBe(2570);
    expect(order.map((l) => displayDoses(l.dosesAtRisk))).toEqual(["1,760", "490", "290", "30"]);
    expect(testRows({})).toHaveLength(3);
    expect(openTransfers(transferRows({}))).toHaveLength(2);
  });
  it("lot 4471", () => {
    expect(neededPerDay(lot("4471"))).toBe(64);
    expect(candidates(lot("4471")).map((c) => [c.usedUp, c.lost])).toEqual([[33, 0], [50, 600], [82, 1320]]);
    expect(bestTransfer(lot("4471"))?.unit).toBe("Unit Alpha");
  });
  it("suggestions", () => {
    expect(order.map(suggestion)).toEqual(["transfer", "transfer", "test", "keep"]);
    expect(bestTransfer(lot("2210"))?.unit).toBe("Unit Bravo");
  });
  it("progress after 4471", () => {
    const o = outcome(order, { "4471": demo["4471"]! });
    expect([o.saved, o.remaining]).toEqual([1760, 810]);
  });
  it("after the demo path", () => {
    const o = outcome(order, demo);
    expect([o.saved, o.testing, o.loss, o.remaining]).toEqual([2250, 290, 30, 0]);
    expect(testRows(demo)).toHaveLength(4);
    expect(openTransfers(transferRows(demo))).toHaveLength(4);
    expect(historyRows(demo)).toHaveLength(10);
  });
  it("next lot wraps to the start", () => {
    expect(nextUndecided(order, {}, "5520")?.id).toBe("4471");
    expect(nextUndecided(order, demo, "5520")).toBeUndefined();
  });
});

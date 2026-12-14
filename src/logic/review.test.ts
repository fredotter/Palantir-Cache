import { describe, expect, it } from "vitest";
import { lots, type Lot } from "../data/seed";
import { historyRows, openTransfers, testRows, transferRows } from "./derive";
import {
  atRiskLots, bestTransfer, candidates, displayDoses, eligible, evaluate, ineligibleReason, lotValue, neededPerDay, nextUndecided,
  outcome, suggestion, testChecks, testInTime, type Decisions,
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

describe("PRD v2", () => {
  it("testing eligibility (C1 table)", () => {
    const table = { "4471": [23520, true, false], "2210": [12600, true, false], "1029": [10780, true, true], "5520": [1200, false, true] } as const;
    for (const [id, [value, ok, inTime]] of Object.entries(table)) {
      expect([lotValue(lot(id)), eligible(lot(id)), testInTime(lot(id))]).toEqual([value, ok, inTime]);
    }
    expect(testChecks(lot("1029")).map((c) => c.text)).toEqual(["Expires within 3 months", "Lot value 10,780 dollars", "No test in the last 12 months"]);
    expect(testChecks(lot("5520"))[1]!.text).toBe("Lot value 1,200 dollars, under 10,000");
    expect(ineligibleReason(lot("5520"))).toBe("This lot is not eligible for testing: lot value under 10,000 dollars");
  });
  it("suggestions under the new rule 3", () => {
    expect(Object.fromEntries(order.map((l) => [l.id, suggestion(l)]))).toEqual({ "4471": "transfer", "2210": "transfer", "1029": "test", "5520": "keep" });
    // An eligible lot whose result arrives in time is no longer suggested for testing once it fails a check.
    expect(suggestion({ ...lot("1029"), monthsSinceLastTest: 6 })).not.toBe("test");
  });
  it("lot 4402 numbers (section 6)", () => {
    const l4402: Lot = {
      id: "4402", medicine: "Antiemetic D", form: "tablets", depot: "West depot", onHand: 400, perDay: 4, perDayLabel: "About 4",
      expiresInDays: 80, runsOutInDays: 100, dosesAtRisk: 80, unitPriceUsd: 4, monthsSinceLastTest: null, rateWindowDays: 90, storage: "room",
      consumers: [], transferCandidates: [{ unit: "Unit Echo", perDay: 6, travelDays: 4 }],
    };
    expect(l4402.onHand - l4402.perDay * l4402.expiresInDays).toBe(80);
    expect(evaluate(l4402, l4402.transferCandidates[0]!)).toMatchObject({ lost: 0, usedUp: 71 });
    expect([lotValue(l4402), eligible(l4402), suggestion(l4402)]).toEqual([1600, false, "transfer"]);
  });
});

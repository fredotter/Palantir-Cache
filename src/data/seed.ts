import raw from "../../data/seed.json";

export interface Consumer { name: string; perDay: number; isHere?: boolean }
export interface Candidate { unit: string; perDay: number; travelDays: number }
export interface Lot {
  id: string; medicine: string; form: string; depot: string; onHand: number; perDay: number; perDayLabel: string;
  expiresInDays: number; runsOutInDays: number; dosesAtRisk: number;
  unitPriceUsd: number; monthsSinceLastTest: number | null; rateWindowDays: number; storage: "room" | "refrigerated";
  consumers: Consumer[]; transferCandidates: Candidate[];
}
export type TestStatus = "late" | "onTrack" | "passed" | "requested";
export interface TestRow {
  lotId: string; medicine: string; form: string; depot: string;
  expiresInDays: number | null; resultDueInDays: number | null; status: TestStatus; detail?: string;
}
export type Stage = "requested" | "accepted" | "shipped" | "received";
export interface TransferRow {
  lotId: string; medicine: string; form: string; from: string; to: string; stage: Stage; statusText: string;
}
export type HistoryKind = "transfer" | "test" | "keep" | "destroy";
export interface HistoryRow { when: string; lotId: string; decision: string; kind: HistoryKind; detail: string; by: string }
export interface TourStep {
  step: number; route: string; target: string | null; section: string; text: string;
  placement?: string; title?: string; primary?: string; secondary?: string;
}

export const user = raw.user;
export const credit = raw.credit;
export const settings = raw.settings;
export const lots = raw.lots as Lot[];
export const tests = raw.tests as TestRow[];
export const transfers = raw.transfers as TransferRow[];
export const stages = raw.transferStages as Stage[];
export const history = raw.history as HistoryRow[];
export const destroyReasons: string[] = raw.destroyReasons;
export const tourSteps = raw.tour as TourStep[];

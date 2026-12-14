"use client";

import { Suspense } from "react";
import { DataTable } from "@/components/DataTable";
import { Fade, PageHeader, Tabs, Tag, btn } from "@/components/ui";
import { useTab } from "@/components/useTab";
import type { HistoryRow } from "@/data/seed";
import { historyRows, toCsv } from "@/logic/derive";
import { useStore } from "@/state/store";

const tones = { transfer: "transfer", test: "test", keep: "neutral", destroy: "risk" } as const;

function download(rows: HistoryRow[]) {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "cache-history.csv" });
  a.click();
  URL.revokeObjectURL(url);
}

function History() {
  const { decisions } = useStore();
  const [tab, setTab] = useTab(["all", "transfer", "test", "destroy"] as const);
  const rows = historyRows(decisions);
  const of = (id: string) => rows.filter((r) => id === "all" || r.kind === id);
  return (
    <div className="stack">
      <PageHeader title="History" action={<button type="button" className={btn.main} onClick={() => download(of(tab))}>Export record</button>} />
      <Tabs active={tab} onChange={setTab} tabs={([["all", "All"], ["transfer", "Transfers"], ["test", "Tests"], ["destroy", "Destroyed"]] as const)
        .map(([id, label]) => ({ id, label, count: of(id).length }))} />
      <Fade key={tab}>
        <DataTable label="History" tour="history-table"
          columns={[{ label: "When", width: "146px" }, { label: "Lot", width: "146px" }, { label: "Decision", width: "244px" }, { label: "Detail", width: "1fr" }, { label: "By", width: "200px" }]}
          rows={of(tab).map((r) => ({
            key: `${r.lotId}-${r.when}-${r.kind}`,
            cells: [
              <span key="w" className="muted">{r.when}</span>, <span key="l" className="label">Lot {r.lotId}</span>,
              <Tag key="d" tone={tones[r.kind]}>{r.decision}</Tag>, <span key="x" className="muted">{r.detail}</span>, r.by,
            ],
          }))} />
      </Fade>
    </div>
  );
}

export default function Page() {
  return <Suspense><History /></Suspense>;
}

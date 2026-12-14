"use client";

import Link from "next/link";
import { Suspense } from "react";
import { DataTable } from "@/components/DataTable";
import { Icon } from "@/components/icons";
import { Fade, LotCell, PageHeader, Tabs, btn } from "@/components/ui";
import { useTab } from "@/components/useTab";
import { stages, type Stage, type TransferRow } from "@/data/seed";
import { transferRows } from "@/logic/derive";
import { useStore } from "@/state/store";
import p from "../pages.module.css";

const name = (s: Stage) => s[0]!.toUpperCase() + s.slice(1);

function Progress({ stage }: { stage: Stage }) {
  const at = stages.indexOf(stage);
  // A shipped lot is between "Shipped" and "Received".
  const position = stage === "shipped" ? at + 0.5 : at;
  return (
    <div className={p.track} role="img" aria-label={`Stage: ${name(stage)}`}>
      <div className={p.rail}><div className={p.railDone} style={{ transform: `scaleX(${position / 3})` }} /></div>
      {stages.map((s, i) => (
        <span key={s} className={`${p.stop} ${i <= at ? p.reached : ""}`}><i />{name(s)}</span>
      ))}
      <div className={p.carrier} style={{ transform: `translateX(${12.5 + position * 25}%)` }}>
        <span className={p.truck}><Icon name={stage === "received" ? "check" : "truck"} size={14} /></span>
      </div>
    </div>
  );
}

const views = {
  all: () => true,
  transit: (r: TransferRow) => r.stage === "shipped",
  waiting: (r: TransferRow) => r.stage === "requested" || r.stage === "accepted",
  received: (r: TransferRow) => r.stage === "received",
};

function Transfers() {
  const { decisions } = useStore();
  const [tab, setTab] = useTab(["all", "transit", "waiting", "received"] as const);
  const rows = transferRows(decisions);
  return (
    <div className="stack">
      <PageHeader title="Transfers" action={<Link href="/transfers/new" className={btn.main}>New transfer</Link>} />
      <Tabs active={tab} onChange={setTab} tabs={([["all", "All"], ["transit", "In transit"], ["waiting", "Waiting to ship"], ["received", "Received"]] as const)
        .map(([id, label]) => ({ id, label, count: rows.filter(views[id]).length }))} />
      <Fade key={tab}>
        <DataTable label="Transfers" chevron firstRowTour="transfers-first-row"
          columns={[{ label: "Lot", width: "260px" }, { label: "To", width: "130px" }, { label: "Progress", width: "1fr" }, { label: "Status", width: "160px", right: true }]}
          rows={rows.filter(views[tab]).map((r) => ({
            key: r.lotId, href: `/review/${r.lotId}`, name: `Lot ${r.lotId}, ${r.medicine}`,
            cells: [
              <LotCell key="l" name={`${r.medicine}, ${r.form}`} lot={r.lotId} depot={r.from} />,
              r.to, <Progress key="p" stage={r.stage} />, r.statusText,
            ],
          }))} />
      </Fade>
    </div>
  );
}

export default function Page() {
  return <Suspense><Transfers /></Suspense>;
}

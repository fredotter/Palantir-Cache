"use client";

import Link from "next/link";
import { Suspense } from "react";
import { aboveHit, DataTable } from "@/components/DataTable";
import { Icon } from "@/components/icons";
import { Fade, LotCell, PageHeader, Tabs, btn } from "@/components/ui";
import { useTab } from "@/components/useTab";
import { stages, type Stage, type TransferRow } from "@/data/seed";
import { transferRows } from "@/logic/derive";
import { useStore } from "@/state/store";
import p from "../pages.module.css";

const name = (s: Stage) => s[0]!.toUpperCase() + s.slice(1);

/** Requested, then an outlined "Declined" end stop. Muted, not red: no waste has been decided. */
function Declined() {
  return (
    <div className={p.track} role="img" aria-label="Stage: Declined after request">
      <div className={`${p.rail} ${p.railDeclined}`} />
      <span className={`${p.stop} ${p.reached}`}><i />Requested</span>
      <span className={`${p.stop} ${p.declined}`}><i />Declined</span>
    </div>
  );
}

function Progress({ stage }: { stage: Stage }) {
  if (stage === "declined") return <Declined />;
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
  action: (r: TransferRow) => r.stage === "declined" && !r.resolved,
  transit: (r: TransferRow) => r.stage === "shipped",
  waiting: (r: TransferRow) => r.stage === "requested" || r.stage === "accepted",
  received: (r: TransferRow) => r.stage === "received",
};

function Transfers() {
  const { decisions } = useStore();
  const [tab, setTab] = useTab(["all", "action", "transit", "waiting", "received"] as const);
  const rows = transferRows(decisions);
  return (
    <div className="stack">
      <PageHeader title="Transfers" action={<Link href="/transfers/new" className={btn.main}>New transfer</Link>} />
      <Tabs active={tab} onChange={setTab} tabs={([["all", "All"], ["action", "Needs action"], ["transit", "In transit"], ["waiting", "Waiting to ship"], ["received", "Received"]] as const)
        .map(([id, label]) => ({ id, label, count: rows.filter(views[id]).length }))} />
      <Fade key={tab}>
        <DataTable label="Transfers" chevron firstRowTour="transfers-first-row"
          columns={[{ label: "Lot", width: "260px" }, { label: "To", width: "130px" }, { label: "Progress", width: "1fr" }, { label: "Status", width: "190px", right: true }]}
          rows={rows.filter(views[tab]).map((r) => ({
            key: `${r.lotId}-${r.stage}`, href: `/review/${r.lotId}`, name: `Lot ${r.lotId}, ${r.medicine}`,
            cells: [
              <LotCell key="l" name={`${r.medicine}, ${r.form}`} lot={r.lotId} depot={r.from} />,
              r.to, <Progress key="p" stage={r.stage} />,
              r.stage === "declined" && !r.resolved
                ? <span key="s" className={`${aboveHit} ${p.statusAction}`}>{r.statusText}
                    <Link href={`/review/${r.lotId}/options`} className={btn.second}>Choose another step</Link></span>
                : r.stage === "declined" ? `${r.statusText}. Another step chosen` : r.statusText,
            ],
          }))} />
      </Fade>
    </div>
  );
}

export default function Page() {
  return <Suspense><Transfers /></Suspense>;
}

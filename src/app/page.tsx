"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DataTable } from "@/components/DataTable";
import { Axis, Legend, LotTimeline } from "@/components/Timeline";
import { LotCell, PageHeader, btn } from "@/components/ui";
import { lots, settings } from "@/data/seed";
import { needsAction, openTransfers, testRows, transferRows } from "@/logic/derive";
import { atRiskLots, byRisk, displayDoses, outcome } from "@/logic/review";
import { decisionTag } from "@/components/lot";
import { useStore } from "@/state/store";
import p from "./pages.module.css";

export default function Overview() {
  const { decisions } = useStore();
  const [draw, setDraw] = useState(false);
  useEffect(() => {
    try {
      if (!sessionStorage.getItem("cache.drawn")) setDraw(true);
      sessionStorage.setItem("cache.drawn", "1");
    } catch { /* storage unavailable */ }
  }, []);

  const order = atRiskLots(lots);
  const open = order.filter((l) => !decisions[l.id]);
  const atRisk = outcome(order, decisions).remaining;
  const tests = testRows(decisions);
  const late = tests.filter((t) => t.status === "late").length;
  const transfers = openTransfers(transferRows(decisions));
  const moving = transfers.filter((t) => t.stage === "shipped").length;
  const blocked = needsAction(transferRows(decisions)).length;

  return (
    <div className="stack">
      <PageHeader title="Overview" sub={`Synced from ${settings.syncedFrom} ${settings.syncedMinutesAgo} min ago`} />
      <div className={p.kpis}>
        <section className={`card ${p.hero}`} data-tour="overview-hero">
          <div>
            <span className={p.kpiLabel}>Doses at risk</span>
            <span className={p.big}>{displayDoses(atRisk)}</span>
            <div className={p.miniBar}>
              {open.map((l) => <div key={l.id} title={`Lot ${l.id}: ${displayDoses(l.dosesAtRisk)} doses`} style={{ flex: l.dosesAtRisk }} />)}
            </div>
            <span className="caption">
              {open.length === 0 ? "Every lot at risk has a next step"
                : `Across ${open.length} ${open.length === 1 ? "lot that expires before it is" : "lots that expire before they are"} used`}
            </span>
          </div>
          {open[0]
            ? <Link href={`/review/${open[0].id}`} className={btn.main}>Review {open.length} {open.length === 1 ? "lot" : "lots"}</Link>
            : <Link href="/review/complete" className={btn.main}>See review summary</Link>}
        </section>
        <Link href="/tests" className={`card ${p.kpi}`}>
          <span className={p.kpiLabel}>Tests waiting</span><strong>{tests.length}</strong>
          <span className="caption">{late} {late === 1 ? "result is" : "results are"} late</span>
        </Link>
        <Link href="/transfers" className={`card ${p.kpi}`}>
          <span className={p.kpiLabel}>Transfers open</span><strong>{transfers.length}</strong>
          <span className="caption">{moving} in transit{blocked ? `, ${blocked} ${blocked === 1 ? "needs" : "need"} action` : ""}</span>
        </Link>
      </div>
      <DataTable
        label="Expiring soon" title="Expiring soon, most doses lost first" tour="overview-chart"
        legend={<Legend entries={[["used", "Used before expiry"], ["shelf", "Expires on the shelf"], ["expiry", "Expiry date"]]} />}
        columns={[{ label: "Lot", width: "260px" }, { label: "Next 150 days", width: "1fr" }, { label: "Doses lost", width: "110px", right: true }]}
        rows={byRisk(lots).map((lot, i) => {
          const decision = decisions[lot.id];
          return {
            key: lot.id, href: `/review/${lot.id}`, name: `Lot ${lot.id}, ${lot.medicine}`,
            cells: [
              <LotCell key="l" name={`${lot.medicine}, ${lot.form}`} lot={lot.id} depot={lot.depot} />,
              <LotTimeline key="t" lot={lot} draw={draw} delay={i * 30} />,
              decision ? decisionTag(decision.kind)
                : lot.dosesAtRisk ? <span key="n" className="label redText">{displayDoses(lot.dosesAtRisk)}</span>
                : <span key="n" className="label muted">None</span>,
            ],
          };
        })}
        foot={[null, <Axis key="a" />, null]}
      />
    </div>
  );
}

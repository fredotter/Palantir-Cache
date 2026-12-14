"use client";

import Link from "next/link";
import { Suspense } from "react";
import { DataTable } from "@/components/DataTable";
import { decisionTag } from "@/components/lot";
import { Axis, Legend, LotTimeline } from "@/components/Timeline";
import { Fade, LotCell, PageHeader, Tabs, btn } from "@/components/ui";
import { useTab } from "@/components/useTab";
import { lots } from "@/data/seed";
import { atRiskLots, byRisk, displayDoses } from "@/logic/review";
import { useStore } from "@/state/store";

function Review() {
  const { decisions } = useStore();
  const [tab, setTab] = useTab(["needs", "used", "all"] as const);
  const views = {
    needs: atRiskLots(lots).filter((l) => !decisions[l.id]),
    used: byRisk(lots).filter((l) => l.dosesAtRisk === 0),
    all: byRisk(lots),
  };
  const first = views.needs[0];
  return (
    <div className="stack">
      <PageHeader title="Expiry review" action={
        <Link href={first ? `/review/${first.id}` : "/review/complete"} className={btn.main} data-tour="page-cta">
          {first ? "Start review" : "See review summary"}
        </Link>
      } />
      <Tabs active={tab} onChange={setTab} tabs={[
        { id: "needs", label: "Needs a step", count: views.needs.length },
        { id: "used", label: "Used in time", count: views.used.length },
        { id: "all", label: "All", count: views.all.length },
      ]} />
      <Fade key={tab}>
        <DataTable
          label="Lots" title="Most doses lost first" chevron firstRowTour="review-first-row"
          legend={<Legend entries={[["used", "Used before expiry"], ["shelf", "Expires on the shelf"], ["expiry", "Expiry date"]]} />}
          columns={[{ label: "Lot", width: "260px" }, { label: "Timeline", width: "1fr" }, { label: "Doses at risk", width: "110px", right: true }]}
          rows={views[tab].map((lot) => {
            const d = decisions[lot.id];
            return {
              key: lot.id, href: `/review/${lot.id}`, name: `Lot ${lot.id}, ${lot.medicine}`,
              cells: [
                <LotCell key="l" name={`${lot.medicine}, ${lot.form}`} lot={lot.id} depot={lot.depot} />,
                <LotTimeline key="t" lot={lot} labels />,
                d ? decisionTag(d.kind)
                  : lot.dosesAtRisk ? <span key="n" className="label redText">{displayDoses(lot.dosesAtRisk)}</span>
                  : <span key="n" className="label muted">None</span>,
              ],
            };
          })}
          foot={[null, <Axis key="a" />, null]}
        />
      </Fade>
    </div>
  );
}

export default function Page() {
  return <Suspense><Review /></Suspense>;
}

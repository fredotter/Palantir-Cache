"use client";

import Link from "next/link";
import { DataTable } from "@/components/DataTable";
import { decisionTag } from "@/components/lot";
import { OutcomeBar } from "@/components/OutcomeBar";
import { CheckBox, LotCell, PageHeader, Tag, btn } from "@/components/ui";
import { lots, settings } from "@/data/seed";
import { atRiskLots, displayDoses, estimated, outcome, type Decision } from "@/logic/review";
import { useStore } from "@/state/store";

const detail = (d: Decision) =>
  d.kind === "transfer" ? d.unit : d.kind === "test" ? `Result in about ${settings.testResultDays} days${estimated}` : d.kind === "keep" ? "Next review" : d.reason;

export default function Complete() {
  const { decisions } = useStore();
  const order = atRiskLots(lots);
  const done = order.filter((l) => decisions[l.id]).length;
  const result = outcome(order, decisions);
  return (
    <div className="stack">
      <PageHeader title="Review complete"
        badge={<>{done === order.length && <CheckBox />}<Tag>{done} of {order.length} lots have a step</Tag></>}
        action={<Link href="/" className={btn.main}>Back to overview</Link>} />
      <OutcomeBar title={`What happened to the ${displayDoses(result.total)} doses at risk`} outcome={result} />
      <DataTable label="Decisions"
        columns={[{ label: "Lot", width: "396px" }, { label: "Step", width: "173px" }, { label: "Detail", width: "1fr" }, { label: "Doses saved", width: "110px", right: true }]}
        rows={order.map((lot) => {
          const d = decisions[lot.id];
          return {
            key: lot.id,
            cells: [
              <LotCell key="l" name={`${lot.medicine}, ${lot.form}`} lot={lot.id} depot={lot.depot} />,
              d ? decisionTag(d.kind) : <Link key="s" href={`/review/${lot.id}`} className={btn.text}>Needs a step</Link>,
              d ? detail(d) : "",
              <span key="v" className="label">{d?.kind === "transfer" ? displayDoses(lot.dosesAtRisk) : d?.kind === "test" ? "Pending" : "None"}</span>,
            ],
          };
        })} />
    </div>
  );
}

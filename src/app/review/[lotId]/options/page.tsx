"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DataTable } from "@/components/DataTable";
import { LotReviewHeader } from "@/components/LotReviewHeader";
import { LotLine, PageHeader, Tag, btn } from "@/components/ui";
import { Legend } from "@/components/Timeline";
import { useReviewLot } from "@/components/useReviewLot";
import { settings } from "@/data/seed";
import { bestTransfer, displayDoses, exactDoses, suggestion, type DecisionKind } from "@/logic/review";
import { useStore } from "@/state/store";
import p from "../../../pages.module.css";

export default function Options() {
  const lot = useReviewLot();
  const router = useRouter();
  const { decide } = useStore();
  if (!lot) return null;

  const best = bestTransfer(lot)!;
  const suggested = suggestion(lot);
  const base = `/review/${lot.id}`;
  const act = (kind: DecisionKind) => {
    if (kind === "transfer" || kind === "destroy") return router.push(`${base}/${kind}`);
    decide(lot.id, { kind });
    router.push(`${base}/done`);
  };
  const names = { transfer: `Transfer to ${best.unit}`, test: "Nominate for testing", keep: "Keep and review later", destroy: "Destroy" };
  const rows = [
    { kind: "transfer", used: lot.onHand - best.lost, lost: best.lost, hatched: false, result: `${displayDoses(best.lost)} lost`, takes: `${best.travelDays} days` },
    { kind: "test", used: lot.onHand - lot.dosesAtRisk, lost: lot.dosesAtRisk, hatched: true, result: `Up to ${displayDoses(lot.dosesAtRisk)}`, takes: `About ${settings.testResultDays} days` },
    { kind: "keep", used: lot.onHand - lot.dosesAtRisk, lost: lot.dosesAtRisk, hatched: false, result: `${displayDoses(lot.dosesAtRisk)} lost`, takes: "None" },
    { kind: "destroy", used: 0, lost: lot.onHand, hatched: false, result: `${exactDoses(lot.onHand)} lost`, takes: "Today" },
  ] as const;

  return (
    <div className="stack">
      <LotReviewHeader lot={lot} />
      <PageHeader title="Pick a next step" sub={<LotLine lot={lot.id} depot={lot.depot} />}
        action={suggested === "transfer"
          ? <Link href={`${base}/transfer`} className={btn.main}>{names.transfer}</Link>
          : <button type="button" className={btn.main} onClick={() => act(suggested)}>{names[suggested]}</button>} />
      <DataTable
        label="Next steps"
        columns={[
          { label: "Step", width: "230px" }, { label: `What happens to ${exactDoses(lot.onHand)} doses`, width: "1fr" },
          { label: "", width: "100px", right: true }, { label: "Takes", width: "134px" }, { label: "Can undo", width: "80px" }, { label: "", width: "90px", right: true },
        ]}
        rows={rows.map((r) => ({
          key: r.kind, highlight: r.kind === suggested,
          name: names[r.kind], onSelect: () => act(r.kind),
          cells: [
            <span key="s" className={p.stepName}><span className="label">{names[r.kind]}</span>{r.kind === suggested && <Tag>Suggested</Tag>}</span>,
            <div key="b" className={p.split}>
              {r.used > 0 && <div className={p.used} style={{ flex: r.used }} />}
              {r.lost > 0 && <div className={r.hatched ? p.hatch : p.lost} style={{ flex: r.lost }} />}
            </div>,
            <span key="r" className={`label ${r.lost > 0 ? "redText" : ""}`}>{r.result}</span>,
            r.takes,
            r.kind === "destroy" ? <span key="u" className="redText">No</span> : "Yes",
            <button key="c" type="button" className={`${r.kind === suggested ? btn.main : btn.second} ${p.choose}`}
              style={r.kind === suggested ? { height: 34, fontSize: 13, padding: "0 14px" } : undefined}
              aria-label={`Choose: ${names[r.kind]}`} onClick={() => act(r.kind)}>Choose</button>,
          ],
        }))}
      />
      <Legend entries={[["used", "Used"], ["shelf", "Lost"], ["test", "Lost unless the test extends the date"]]} />
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DataTable } from "@/components/DataTable";
import { Icon } from "@/components/icons";
import { LotReviewHeader } from "@/components/LotReviewHeader";
import { Legend } from "@/components/Timeline";
import { LotLine, PageHeader, Tag, btn } from "@/components/ui";
import { useReviewLot } from "@/components/useReviewLot";
import { settings } from "@/data/seed";
import {
  bestTransfer, displayDoses, estimated, exactDoses, ineligibleReason, suggestion, testChecks, type DecisionKind,
} from "@/logic/review";
import { useStore } from "@/state/store";
import p from "../../../pages.module.css";

export default function Options() {
  const lot = useReviewLot();
  const router = useRouter();
  const { decide } = useStore();
  const [notice, setNotice] = useState("");
  if (!lot) return null;

  const best = bestTransfer(lot)!;
  const suggested = suggestion(lot);
  const checks = testChecks(lot);
  const canTest = checks.every((c) => c.ok);
  const base = `/review/${lot.id}`;
  const act = (kind: DecisionKind) => {
    // An ineligible lot explains why and records nothing.
    if (kind === "test" && !canTest) return setNotice(ineligibleReason(lot));
    if (kind === "transfer" || kind === "destroy") return router.push(`${base}/${kind}`);
    decide(lot.id, { kind });
    router.push(`${base}/done`);
  };
  const names = { transfer: `Transfer to ${best.unit}`, test: "Request testing", keep: "Keep and review later", destroy: "Destroy" };
  const rows = [
    { kind: "transfer", used: lot.onHand - best.lost, lost: best.lost, hatched: false, result: `${displayDoses(best.lost)} lost`, takes: `${best.travelDays} days` },
    { kind: "test", used: lot.onHand - lot.dosesAtRisk, lost: lot.dosesAtRisk, hatched: true, result: `Up to ${displayDoses(lot.dosesAtRisk)}`, takes: `About ${settings.testResultDays} days${estimated}` },
    { kind: "keep", used: lot.onHand - lot.dosesAtRisk, lost: lot.dosesAtRisk, hatched: false, result: `${displayDoses(lot.dosesAtRisk)} lost`, takes: "None" },
    { kind: "destroy", used: 0, lost: lot.onHand, hatched: false, result: `${exactDoses(lot.onHand)} lost`, takes: "Today" },
  ] as const;

  const choose = (kind: DecisionKind) => {
    if (kind === "test" && !canTest) {
      return (
        <button key="c" type="button" className={`${btn.second} ${p.choose} ${p.ineligible}`} aria-disabled="true"
          aria-label="Not eligible: Request testing" onClick={() => act(kind)}>Not eligible</button>
      );
    }
    return (
      <button key="c" type="button" className={`${kind === suggested ? btn.main : btn.second} ${p.choose}`}
        style={kind === suggested ? { height: 34, fontSize: 13, padding: "0 14px" } : undefined}
        aria-label={`Choose: ${names[kind]}`} onClick={() => act(kind)}>Choose</button>
    );
  };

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
          { label: "Step", width: "264px" }, { label: `What happens to ${exactDoses(lot.onHand)} doses`, width: "1fr" },
          { label: "", width: "100px", right: true }, { label: "Takes", width: "178px" }, { label: "Can undo", width: "70px" }, { label: "", width: "104px", right: true },
        ]}
        rows={rows.map((r) => ({
          key: r.kind, highlight: r.kind === suggested,
          name: names[r.kind], onSelect: () => act(r.kind),
          cells: [
            <span key="s" className={p.stepName}>
              <span className="label">{names[r.kind]}</span>
              {r.kind === suggested && <Tag>Suggested</Tag>}
              {r.kind === "test" && (
                <span className={p.checks}>
                  {checks.map((c) => (
                    <span key={c.text} className={p.check}>
                      <Icon name={c.ok ? "check" : "close"} size={14} />
                      <span className="srOnly">{c.ok ? "Met:" : "Not met:"}</span>{c.text}
                    </span>
                  ))}
                </span>
              )}
            </span>,
            <div key="b" className={p.split}>
              {r.used > 0 && <div className={p.used} style={{ flex: r.used }} />}
              {r.lost > 0 && <div className={r.hatched ? p.hatch : p.lost} style={{ flex: r.lost }} />}
            </div>,
            <span key="r" className={`label ${r.lost > 0 ? "redText" : ""}`}>{r.result}</span>,
            r.takes,
            r.kind === "destroy" ? <span key="u" className="redText">No</span> : "Yes",
            choose(r.kind),
          ],
        }))}
      />
      <div role="alert" className={p.notice}>{notice}</div>
      <Legend entries={[["used", "Used"], ["shelf", "Lost"], ["test", "Lost unless the test extends the date"]]} />
    </div>
  );
}

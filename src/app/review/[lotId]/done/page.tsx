"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { DataTable } from "@/components/DataTable";
import { findLot } from "@/components/lot";
import { LotReviewHeader } from "@/components/LotReviewHeader";
import { OutcomeBar } from "@/components/OutcomeBar";
import { LotTimeline } from "@/components/Timeline";
import { Callout, CheckBox, LotCell, LotLine, PageHeader, btn } from "@/components/ui";
import { lots, settings } from "@/data/seed";
import { atRiskLots, bucket, candidates, displayDoses, estimated, nextUndecided, outcome, testInTime } from "@/logic/review";
import { useStore } from "@/state/store";

const titles = { transfer: "Transfer requested", test: "Testing requested", keep: "Kept for next review", destroy: "Destroyed" };

export default function Done() {
  const { lotId } = useParams<{ lotId: string }>();
  const router = useRouter();
  const { decisions, hydrated } = useStore();
  const lot = findLot(lotId);
  const decision = decisions[lotId];

  useEffect(() => {
    if (hydrated && (!lot || !decision)) router.replace(lot?.dosesAtRisk ? `/review/${lotId}/options` : `/review/${lotId}`);
  }, [hydrated, lot, decision, lotId, router]);
  if (!lot || !decision) return null;

  const order = atRiskLots(lots);
  const next = nextUndecided(order, decisions, lot.id);
  const nextHref = next ? `/review/${next.id}` : "/review/complete";
  const risk = displayDoses(lot.dosesAtRisk);
  const callout =
    decision.kind === "test" && !testInTime(lot)
      ? `The result takes about ${settings.testResultDays} days${estimated}. This lot expires in ${lot.expiresInDays}.`
      : decision.kind === "keep" && candidates(lot).some((c) => c.lost < lot.dosesAtRisk)
        ? `About ${risk} doses will expire at the current rate of use.`
        : null;

  return (
    <div className="stack">
      <LotReviewHeader lot={lot} done />
      <PageHeader title={titles[decision.kind]} badge={<CheckBox />} sub={<LotLine lot={lot.id} depot={lot.depot} />}
        action={<Link href={nextHref} className={btn.main}>{next ? "Next lot" : "Finish review"}</Link>} />
      <OutcomeBar key={lot.id} title={`Review progress, ${displayDoses(outcome(order, decisions).total)} doses at risk`}
        outcome={outcome(order, decisions)} payoff={{ kind: bucket(decision.kind) as "saved" | "testing" | "loss", doses: lot.dosesAtRisk }} />
      {callout && (
        <Callout>
          <span>{callout}</span>
          <Link href={`/review/${lot.id}/transfer`} className={btn.text}>Transfer instead</Link>
        </Callout>
      )}
      {next && (
        <DataTable label="Next lot" chevron
          columns={[{ label: "Next lot", width: "260px" }, { label: "Timeline", width: "1fr" }, { label: "Doses at risk", width: "110px", right: true }]}
          rows={[{
            key: next.id, href: nextHref, name: `Next lot, ${next.id}`,
            cells: [
              <LotCell key="l" name={`${next.medicine}, ${next.form}`} lot={next.id} depot={next.depot} />,
              <LotTimeline key="t" lot={next} labels />,
              <span key="n" className="label redText">{displayDoses(next.dosesAtRisk)}</span>,
            ],
          }]} />
      )}
    </div>
  );
}

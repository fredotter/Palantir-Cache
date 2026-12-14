"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import { useFrom } from "@/components/useFrom";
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

export default function Page() {
  return <Suspense><Done /></Suspense>;
}

function Done() {
  const started = useFrom();
  const { lotId } = useParams<{ lotId: string }>();
  const router = useRouter();
  const { decisions, hydrated } = useStore();
  const lot = findLot(lotId);
  const decision = decisions[lotId];

  useEffect(() => {
    if (hydrated && (!lot || !decision)) router.replace(lot?.dosesAtRisk ? `/review/${lotId}/options` : `/review/${lotId}`);
  }, [hydrated, lot, decision, lotId, router]);
  if (!lot || !decision) return null;

  // A returned lot, or a step started from a picker, is outside the review:
  // no progress, and the way out is back to where it started.
  const returnedLot = lot.inReview === false;
  const returned = returnedLot || started.from !== null;
  const backHref = started.href ?? "/transfers";
  const backLabel = started.label ?? "Back to transfers";
  const order = atRiskLots(lots);
  const next = returned ? undefined : nextUndecided(order, decisions, lot.id);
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
      <LotReviewHeader lot={lot} done from={started.from} />
      <PageHeader title={titles[decision.kind]} badge={<CheckBox />} sub={<LotLine lot={lot.id} depot={lot.depot} />}
        action={returned
          ? <Link href={backHref} className={btn.main}>{backLabel}</Link>
          : <Link href={nextHref} className={btn.main}>{next ? "Next lot" : "Finish review"}</Link>} />
      {!returned && <OutcomeBar key={lot.id} title={`Review progress, ${displayDoses(outcome(order, decisions).total)} doses at risk`}
        outcome={outcome(order, decisions)} payoff={{ kind: bucket(decision.kind) as "saved" | "testing" | "loss", doses: lot.dosesAtRisk }} />}
      {returned && (
        <Callout info>
          <span>
            {decision.kind === "transfer" ? `Sent to ${decision.unit}. Their supply officer accepts before it ships.`
              : decision.kind === "keep" ? `About ${risk} doses will expire at the current rate of use.`
              : decision.kind === "destroy" ? "This lot is recorded as destroyed."
              : `The result takes about ${settings.testResultDays} days${estimated}.`}
            {returnedLot && ` ${lot.returnedFrom} declined it, so it no longer needs action.`}
          </span>
        </Callout>
      )}
      {/* After a transfer the stay-put timeline would show waste that no longer happens. */}
      {returned && decision.kind !== "transfer" && <section className="card" style={{ padding: "20px 24px" }}><LotTimeline lot={lot} labels /></section>}
      {!returned && callout && (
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

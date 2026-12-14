import Link from "next/link";
import { tests, transfers } from "@/data/seed";
import { Timeline } from "./Timeline";
import { LotLine, PageHeader, btn } from "./ui";
import p from "@/app/pages.module.css";

/** Lots that appear only on the Tests or Transfers lists. */
export function OtherLot({ lotId }: { lotId: string }) {
  const test = tests.find((t) => t.lotId === lotId);
  const move = transfers.find((t) => t.lotId === lotId);
  const lot = test ?? move;
  if (!lot) {
    return <PageHeader title="Lot not found" action={<Link href="/" className={btn.main}>Back to overview</Link>} />;
  }
  const depot = test ? test.depot : move!.from;
  const facts = test
    ? [["Status", test.status === "late" ? `Result ${-test.resultDueInDays!} days late` : test.status === "passed" ? "Passed" : "On track"],
       ["Expiry", test.expiresInDays === null ? test.detail! : `In ${test.expiresInDays} days`]]
    : [["Going to", move!.to], ["Status", move!.statusText]];
  return (
    <div className="stack">
      <PageHeader title={`${lot.medicine}, ${lot.form}`} sub={<LotLine lot={lot.lotId} depot={depot} />}
        action={<Link href={test ? "/tests" : "/transfers"} className={btn.main}>{test ? "Back to tests" : "Back to transfers"}</Link>} />
      <dl className={`card ${p.summary}`}>
        {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {test?.expiresInDays != null && (
        <section className={`card ${p.figure}`}>
          <Timeline segments={[{ from: 0, to: test.expiresInDays, kind: "grey" }]} tick={test.expiresInDays}
            diamond={{ day: test.resultDueInDays!, late: test.status === "late" }}
            above={{ at: test.expiresInDays, text: `Expires ${test.expiresInDays} d` }}
            label={`Expires in ${test.expiresInDays} days. Result due in ${test.resultDueInDays} days.`} />
        </section>
      )}
    </div>
  );
}

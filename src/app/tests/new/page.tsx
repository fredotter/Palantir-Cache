"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DataTable } from "@/components/DataTable";
import { decisionTag } from "@/components/lot";
import { LotCell, PageHeader, btn } from "@/components/ui";
import { lots, settings } from "@/data/seed";
import { atRiskLots, eligible, estimated, testChecks, testInTime } from "@/logic/review";
import { useStore } from "@/state/store";

/** "Request testing": pick an eligible lot; the request is recorded straight away, as on the options screen. */
export default function NewTest() {
  const { decisions, decide } = useStore();
  const router = useRouter();
  return (
    <div className="stack">
      <PageHeader title="Choose a lot to test" sub={`Testing can extend a lot's shelf life. The result takes about ${settings.testResultDays} days${estimated}.`}
        action={<Link href="/tests" className={btn.second}>Back to tests</Link>} />
      <DataTable
        label="Lots you can test" title="Lots that will expire before they are used" chevron
        columns={[{ label: "Lot", width: "260px" }, { label: "Eligibility", width: "1fr" }, { label: "Result", width: "220px" }, { label: "Step", width: "120px", right: true }]}
        rows={atRiskLots(lots).map((lot) => {
          const decision = decisions[lot.id];
          const ok = eligible(lot);
          const open = ok && decision?.kind !== "destroy" && decision?.kind !== "test";
          const failed = testChecks(lot).filter((c) => !c.ok);
          return {
            key: lot.id,
            onSelect: open ? () => { decide(lot.id, { kind: "test" }); router.push(`/review/${lot.id}/done?from=tests`); } : undefined,
            name: `Request testing for lot ${lot.id}, ${lot.medicine}`,
            cells: [
              <LotCell key="l" name={`${lot.medicine}, ${lot.form}`} lot={lot.id} depot={lot.depot} />,
              ok ? <span key="e">Eligible</span>
                : <span key="e" className="lotCell"><span>Not eligible</span><span className="caption">{failed.map((c) => c.text).join(". ")}</span></span>,
              testInTime(lot) ? <span key="r">Back before it expires</span> : <span key="r" className="muted">Back after it expires in {lot.expiresInDays} days</span>,
              decision ? decisionTag(decision.kind) : <span key="s" className="muted">No step yet</span>,
            ],
          };
        })}
      />
      <p className="caption">Eligible means it expires within 3 months, is worth at least 10,000 dollars and had no test in the last 12 months.</p>
    </div>
  );
}

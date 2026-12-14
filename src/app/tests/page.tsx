"use client";

import Link from "next/link";
import { Suspense } from "react";
import { DataTable } from "@/components/DataTable";
import { Axis, Legend, Timeline } from "@/components/Timeline";
import { Fade, LotCell, PageHeader, Tabs, Tag, btn } from "@/components/ui";
import { useTab } from "@/components/useTab";
import { settings, type TestRow } from "@/data/seed";
import { testRows } from "@/logic/derive";
import { useStore } from "@/state/store";

function Bar({ t }: { t: TestRow }) {
  if (t.expiresInDays === null || t.resultDueInDays === null) {
    return <Timeline segments={[{ from: 0, to: settings.axisDays, kind: "grey" }]} label={`Passed. ${t.detail}.`}
      below={{ at: settings.axisDays, text: t.detail ?? "", align: "end" }} />;
  }
  return <Timeline segments={[{ from: 0, to: t.expiresInDays, kind: "grey" }]} tick={t.expiresInDays}
    // Red when the result arrives too late to save the lot.
    diamond={{ day: t.resultDueInDays, late: t.status === "late" || t.resultDueInDays >= t.expiresInDays }}
    above={{ at: t.expiresInDays, text: `Expires ${t.expiresInDays} d` }}
    below={t.resultDueInDays <= 0 ? undefined : t.status === "requested"
      ? { at: t.resultDueInDays, text: `Result ${settings.testResultDaysIsEstimate ? "estimated in" : "in"} ${t.resultDueInDays} days` }
      : { at: t.resultDueInDays, text: `Result ${t.resultDueInDays} d` }}
    label={`Expires in ${t.expiresInDays} days. ${t.resultDueInDays < 0 ? `Result ${-t.resultDueInDays} days late.` : `Result due in ${t.resultDueInDays} days.`}`} />;
}

const status = (t: TestRow) =>
  t.status === "late" ? <Tag tone="risk">{-t.resultDueInDays!} days late</Tag>
  : <Tag>{{ passed: "Passed", onTrack: "On track", requested: "Requested" }[t.status]}</Tag>;

function Tests() {
  const { decisions } = useStore();
  const [tab, setTab] = useTab(["all", "late", "onTrack", "passed", "requested"] as const);
  const rows = testRows(decisions);
  const of = (id: string) => rows.filter((r) => id === "all" || r.status === id);
  return (
    <div className="stack">
      <PageHeader title="Tests waiting" action={<Link href="/tests/new" className={btn.main}>Request testing</Link>} />
      <Tabs active={tab} onChange={setTab} tabs={([["all", "All"], ["late", "Late"], ["onTrack", "On track"], ["passed", "Passed"], ["requested", "Requested"]] as const)
        .map(([id, label]) => ({ id, label, count: of(id).length }))} />
      <Fade key={tab}>
        <DataTable label="Tests" title="A result must arrive before the lot expires" chevron tour="tests-table"
          legend={<Legend entries={[["used", "Time until expiry"], ["expiry", "Expiry date"], ["result", "Result due"]]} />}
          columns={[{ label: "Lot", width: "260px" }, { label: "Result due vs expiry", width: "1fr" }, { label: "Status", width: "158px" }]}
          rows={of(tab).map((t) => ({
            key: t.lotId, href: `/review/${t.lotId}`, name: `Lot ${t.lotId}, ${t.medicine}`,
            cells: [<LotCell key="l" name={`${t.medicine}, ${t.form}`} lot={t.lotId} depot={t.depot} />, <Bar key="b" t={t} />, <span key="s">{status(t)}</span>],
          }))}
          foot={[null, <Axis key="a" />, null]} />
      </Fade>
    </div>
  );
}

export default function Page() {
  return <Suspense><Tests /></Suspense>;
}

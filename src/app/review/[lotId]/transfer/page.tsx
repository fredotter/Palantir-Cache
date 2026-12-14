"use client";

import { useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { useFrom } from "@/components/useFrom";
import { DataTable } from "@/components/DataTable";
import { LotReviewHeader } from "@/components/LotReviewHeader";
import { Axis, Legend, LotTimeline, Timeline } from "@/components/Timeline";
import { LotLine, PageHeader, Tag, btn } from "@/components/ui";
import { useReviewLot } from "@/components/useReviewLot";
import type { Lot } from "@/data/seed";
import { bestTransfer, candidates, canTake, displayDoses, type Evaluated } from "@/logic/review";
import { useStore } from "@/state/store";
import p from "../../../pages.module.css";

function Trip({ lot, c }: { lot: Lot; c: Evaluated }) {
  const usedUp = c.travelDays + lot.onHand / c.perDay;
  return (
    <Timeline tick={lot.expiresInDays}
      segments={[
        { from: 0, to: c.travelDays, kind: "travel" },
        { from: c.travelDays, to: Math.min(usedUp, lot.expiresInDays), kind: "grey" },
        { from: lot.expiresInDays, to: usedUp, kind: "red" },
      ]}
      label={`${c.unit}: arrives in ${c.travelDays} days, used up on day ${c.usedUp}, expiry on day ${lot.expiresInDays}.`} />
  );
}

export default function Page() {
  return <Suspense><Transfer /></Suspense>;
}

function Transfer() {
  const { from, query } = useFrom();
  const lot = useReviewLot();
  const router = useRouter();
  const { decide } = useStore();
  const [picked, setPicked] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  if (!lot) return null;

  const all = candidates(lot);
  const best = bestTransfer(lot)!;
  const chosen = all.find((c) => c.unit === picked) ?? best;
  const request = () => {
    decide(lot.id, { kind: "transfer", unit: chosen.unit });
    router.push(`/review/${lot.id}/done${query}`);
  };
  // A unit that cannot take the lot is never selected; clicking it says why.
  const select = (c: Evaluated) => {
    if (canTake(lot, c)) { setPicked(c.unit); setNotice(""); }
    else setNotice(`${c.unit} has no cold storage for this lot`);
  };

  return (
    <div className="stack">
      <LotReviewHeader lot={lot} from={from} />
      <PageHeader title="Check the transfer" sub={<LotLine lot={lot.id} depot={lot.depot} />}
        action={<button type="button" className={btn.main} onClick={request}>{chosen.unit === best.unit ? "Request transfer" : `Request transfer to ${chosen.unit}`}</button>} />
      <section className={`card ${p.compare}`} aria-label="Before and after">
        <div className={p.compareRow}>
          <span>Stays at {lot.depot}</span><LotTimeline lot={lot} tall />
          <span className="redText">{displayDoses(lot.dosesAtRisk)} lost</span>
        </div>
        <div className={p.compareRow}>
          <span>Goes to {chosen.unit}</span><Trip lot={lot} c={chosen} />
          <span className={chosen.lost ? "redText" : undefined}>{displayDoses(chosen.lost)} lost</span>
        </div>
      </section>
      <DataTable
        label="Units" title="Who can use it in time"
        legend={<Legend entries={[["travel", "Travel"], ["used", "In use"], ["shelf", "After expiry"], ["expiry", `Expiry, day ${lot.expiresInDays}`]]} />}
        columns={[{ label: "Unit", width: "276px" }, { label: "Used up vs expiry", width: "1fr" }, { label: "Used up", width: "90px" }, { label: "Doses lost", width: "100px", right: true }]}
        rows={all.map((c) => {
          const ok = canTake(lot, c);
          return {
            key: c.unit, highlight: c.unit === chosen.unit, selected: c.unit === chosen.unit,
            name: ok ? `Select ${c.unit}` : `${c.unit} cannot take this lot`, onSelect: () => select(c),
            cells: [
              <span key="u" className="lotCell">
                <span className="label" style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {c.unit}{c.unit === best.unit && <Tag>Suggested</Tag>}{!ok && <Tag>No cold storage</Tag>}
                </span>
                <span className="caption">{c.perDay} a day, arrives in {c.travelDays} days</span>
              </span>,
              ok ? <Trip key="t" lot={lot} c={c} /> : <span key="t" />,
              ok ? `Day ${c.usedUp}` : "",
              !ok ? <span key="l" className="label muted">Cannot take</span>
                : c.lost ? <span key="l" className="label redText">{displayDoses(c.lost)}</span> : <span key="l" className="label muted">None</span>,
            ],
          };
        })}
        foot={[null, <Axis key="a" />, null, null]}
      />
      <div role="alert" className={p.notice}>{notice}</div>
      <p className="caption">{chosen.unit}&apos;s supply officer accepts before it ships.</p>
    </div>
  );
}

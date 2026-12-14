"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DataTable } from "@/components/DataTable";
import { findLot } from "@/components/lot";
import { LotReviewHeader } from "@/components/LotReviewHeader";
import { OtherLot } from "@/components/OtherLot";
import { Legend, LotTimeline } from "@/components/Timeline";
import { LotLine, PageHeader, Tag, btn } from "@/components/ui";
import { exactDoses, displayDoses, neededPerDay } from "@/logic/review";
import p from "../../pages.module.css";

export default function LotProfile() {
  const { lotId } = useParams<{ lotId: string }>();
  const lot = findLot(lotId);
  if (!lot) return <OtherLot lotId={lotId} />;

  const risk = lot.dosesAtRisk > 0;
  const needed = neededPerDay(lot);
  const scale = Math.max(needed, ...lot.consumers.map((c) => c.perDay)) * 1.125;

  return (
    <div className="stack">
      {risk && <LotReviewHeader lot={lot} />}
      <PageHeader
        title={`${lot.medicine}, ${lot.form}`}
        badge={risk ? <Tag tone="risk">Expires before use</Tag> : <Tag>Used in time. No action needed</Tag>}
        sub={<LotLine lot={lot.id} depot={lot.depot} />}
        action={risk
          ? <Link href={`/review/${lot.id}/options`} className={btn.main}>See options</Link>
          : <Link href="/" className={btn.main}>Back to overview</Link>}
      />
      <section className={`card ${p.figure}`}>
        <div className={p.figureTop}>
          <div>
            <div className="muted">Doses that expire on the shelf</div>
            <span className={p.big} style={risk ? undefined : { color: "var(--text)" }}>{risk ? displayDoses(lot.dosesAtRisk) : "None"}</span>
            <span className={p.of}>of {exactDoses(lot.onHand)}</span>
          </div>
          <dl className={p.stats}>
            <div><dt className="caption">On hand</dt><dd>{exactDoses(lot.onHand)} doses</dd></div>
            <div><dt className="caption">Used per day</dt><dd>{lot.perDayLabel}</dd><dd className={p.statNote}>{lot.rateWindowDays} day average</dd></div>
            <div><dt className="caption">Storage</dt><dd>{lot.storage === "refrigerated" ? "Refrigerated, 2 to 8 C" : "Room temperature"}</dd></div>
          </dl>
        </div>
        <LotTimeline lot={lot} labels tall />
        <Legend entries={[["used", "Used before expiry"], ["shelf", "Expires on the shelf"], ["expiry", "Expiry date"]]} />
      </section>
      {lot.consumers.length > 0 && (
        <DataTable
          label="Who could use it in time" title="Who could use it in time"
          legend={<span className={p.neededKey}><i />{needed} a day needed to use {exactDoses(lot.onHand)} doses in {lot.expiresInDays} days</span>}
          columns={[{ label: `Who uses ${lot.medicine}`, width: "200px" }, { label: "Doses per day", width: "1fr" }, { label: "", width: "90px", right: true }, { label: "", width: "150px", right: true }]}
          rows={lot.consumers.map((c) => ({
            key: c.name, highlight: c.isHere,
            cells: [
              <span key="n" className="label">{c.name}</span>,
              <div key="b" className={p.rate} role="img" aria-label={`${c.perDay} a day, ${needed} needed`}>
                <div className={`${p.rateFill} ${c.isHere ? p.here : ""}`} style={{ width: `${(c.perDay / scale) * 100}%` }} />
                <div className={p.needed} style={{ left: `${(needed / scale) * 100}%` }} />
              </div>,
              <span key="r" className="label">{Math.round(c.perDay)} a day</span>,
              c.perDay >= needed ? <Tag key="s">Uses it all in time</Tag> : <span key="s" className="muted">Too slow</span>,
            ],
          }))}
        />
      )}
    </div>
  );
}

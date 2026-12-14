"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { HoldButton } from "@/components/HoldButton";
import { LotReviewHeader } from "@/components/LotReviewHeader";
import { Callout, LotLine, PageHeader, Tag, btn } from "@/components/ui";
import { useReviewLot } from "@/components/useReviewLot";
import { destroyReasons } from "@/data/seed";
import { bestTransfer, exactDoses } from "@/logic/review";
import { useStore } from "@/state/store";
import p from "../../../pages.module.css";

export default function Destroy() {
  const lot = useReviewLot();
  const { decide } = useStore();
  const [reason, setReason] = useState("");
  const [warn, setWarn] = useState(false);
  const select = useRef<HTMLSelectElement>(null);
  if (!lot) return null;
  const best = bestTransfer(lot)!;

  return (
    <div className="stack">
      <LotReviewHeader lot={lot} />
      <PageHeader title="Destroy this lot?" badge={<Tag tone="risk">Cannot be undone</Tag>} sub={<LotLine lot={lot.id} depot={lot.depot} />} />
      <div className={p.destroy}>
        <dl className={`card ${p.summary}`}>
          <div><dt>Medicine</dt><dd>{lot.medicine}, {lot.form.replace(" tablets", "")}</dd></div>
          <div><dt>Quantity</dt><dd className="redText">{exactDoses(lot.onHand)} doses</dd></div>
          <div><dt>Expires in</dt><dd>{lot.expiresInDays} days</dd></div>
          <div><dt>Used per day</dt><dd>{lot.perDayLabel}</dd></div>
        </dl>
        <div className={`card ${p.form}`}>
          {best.lost === 0 && (
            <Callout info>
              <span>{best.unit} could use all {exactDoses(lot.onHand)} doses</span>
              <Link href={`/review/${lot.id}/transfer`} className={btn.text}>Transfer instead</Link>
            </Callout>
          )}
          <label htmlFor="reason">Reason for the record</label>
          <select id="reason" ref={select} className={p.select} value={reason} onChange={(e) => { setReason(e.target.value); setWarn(false); }}>
            <option value="" disabled>Choose a reason</option>
            {destroyReasons.map((r) => <option key={r}>{r}</option>)}
          </select>
          {warn && <span role="alert" className="redText">Choose a reason first</span>}
          <HoldButton ready={reason !== ""} onBlocked={() => { setWarn(true); requestAnimationFrame(() => select.current?.focus()); }}
            onComplete={() => decide(lot.id, { kind: "destroy", reason })} />
          <span id="hold-hint" className="srOnly">Hold for 2 seconds</span>
          <Link href={`/review/${lot.id}/options`} className={`${btn.text} ${p.cancel}`}>Cancel</Link>
        </div>
      </div>
    </div>
  );
}

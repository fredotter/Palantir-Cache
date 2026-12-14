"use client";

import Link from "next/link";
import { DataTable } from "@/components/DataTable";
import { decisionTag } from "@/components/lot";
import { LotCell, PageHeader, btn } from "@/components/ui";
import { lots } from "@/data/seed";
import { atRiskLots, bestTransfer, displayDoses } from "@/logic/review";
import { useStore } from "@/state/store";

/** "New transfer": pick the lot to move, then the transfer screen picks the unit. */
export default function NewTransfer() {
  const { decisions } = useStore();
  const movable = atRiskLots(lots).filter((l) => bestTransfer(l));
  return (
    <div className="stack">
      <PageHeader title="Choose a lot to transfer" sub="Then choose the unit that receives it."
        action={<Link href="/transfers" className={btn.second}>Back to transfers</Link>} />
      <DataTable
        label="Lots you can transfer" title="Lots that will expire before they are used" chevron
        columns={[{ label: "Lot", width: "260px" }, { label: "Best unit", width: "1fr" }, { label: "Lost if kept", width: "120px", right: true }, { label: "Lost if moved", width: "120px", right: true }, { label: "Step", width: "120px", right: true }]}
        rows={movable.map((lot) => {
          const best = bestTransfer(lot)!;
          const decision = decisions[lot.id];
          const destroyed = decision?.kind === "destroy";
          return {
            key: lot.id,
            href: destroyed ? undefined : `/review/${lot.id}/transfer?from=transfers`,
            name: `Transfer lot ${lot.id}, ${lot.medicine}`,
            cells: [
              <LotCell key="l" name={`${lot.medicine}, ${lot.form}`} lot={lot.id} depot={lot.depot} />,
              <span key="u" className="lotCell"><span className="label">{best.unit}</span><span className="caption">Arrives in {best.travelDays} days</span></span>,
              <span key="k" className="label redText">{displayDoses(lot.dosesAtRisk)}</span>,
              best.lost ? <span key="m" className="label redText">{displayDoses(best.lost)}</span> : <span key="m" className="label muted">None</span>,
              decision ? decisionTag(decision.kind) : <span key="s" className="muted">No step yet</span>,
            ],
          };
        })}
      />
      <p className="caption">A destroyed lot cannot be moved.</p>
    </div>
  );
}

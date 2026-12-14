"use client";

import { useRouter } from "next/navigation";
import { useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { allLots as lots, type Lot } from "@/data/seed";
import { LotTimeline } from "./Timeline";
import { LotCell } from "./ui";
import s from "./Shell.module.css";

export function SearchPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const found = lots.filter((l) => `${l.id} ${l.medicine} ${l.form}`.toLowerCase().includes(q));

  const choose = (lot: Lot) => {
    if (lot.dosesAtRisk > 0) {
      onClose();
      router.push(`/review/${lot.id}`);
    } else setOpen(open === lot.id ? null : lot.id);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(found.length - 1, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === "Enter" && found[active]) choose(found[active]);
  };

  // Portal: the sticky sidebar makes its own stacking context, which would let the page paint over the panel.
  return createPortal(
    <div className={s.scrim} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={s.panel} role="dialog" aria-modal="true" aria-label="Search lots">
        <input
          className={s.input} autoFocus value={query} placeholder="Lot number or medicine"
          role="combobox" aria-label="Lot number or medicine" aria-expanded="true" aria-controls="lot-results"
          aria-activedescendant={found[active] ? `lot-${found[active].id}` : undefined}
          onChange={(e) => { setQuery(e.target.value); setActive(0); setOpen(null); }} onKeyDown={onKey}
        />
        <div id="lot-results" role="listbox" aria-label="Lots">
          {found.map((lot, i) => (
            <div key={lot.id} id={`lot-${lot.id}`} role="option" aria-selected={i === active}>
              <div className={s.option} aria-selected={i === active} onMouseEnter={() => setActive(i)} onClick={() => choose(lot)}>
                <LotCell name={`${lot.medicine}, ${lot.form}`} lot={lot.id} depot={lot.depot} />
              </div>
              {open === lot.id && (
                <div className={s.extra}>
                  <p className="caption">No action needed</p>
                  <LotTimeline lot={lot} labels />
                </div>
              )}
            </div>
          ))}
        </div>
        {found.length === 0 && <p className="caption" style={{ padding: "0 16px" }}>No lot matches</p>}
      </div>
    </div>,
    document.body,
  );
}

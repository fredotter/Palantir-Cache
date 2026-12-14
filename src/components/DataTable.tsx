import Link from "next/link";
import type { ReactNode } from "react";
import s from "./DataTable.module.css";

export interface Column { label: string; width: string; right?: boolean }
export interface Row {
  key: string;
  cells: ReactNode[];
  /** Accessible name of the row's link or button. */
  name?: string;
  href?: string;
  onSelect?: () => void;
  selected?: boolean;
  highlight?: boolean;
}
interface Props {
  label: string;
  columns: Column[];
  rows: Row[];
  title?: string;
  legend?: ReactNode;
  foot?: ReactNode[];
  chevron?: boolean;
  tour?: string;
  firstRowTour?: string;
}

export function DataTable({ label, columns, rows, title, legend, foot, chevron, tour, firstRowTour }: Props) {
  const template = { gridTemplateColumns: [...columns.map((c) => c.width), ...(chevron ? ["22px"] : [])].join(" ") };
  return (
    <section className={s.card} data-tour={tour}>
      {title && <div className={s.caption}><h2>{title}</h2>{legend}</div>}
      <div role="table" aria-label={label}>
        <div role="row" className={s.head} style={template}>
          {columns.map((c, i) => (
            <span key={i} role="columnheader" className={c.right ? s.right : undefined}>{c.label}</span>
          ))}
          {chevron && <span role="columnheader" aria-label="Open" />}
        </div>
        {rows.map((r, i) => (
          <div key={r.key} role="row" data-tour={i === 0 ? firstRowTour : undefined} style={template}
            className={`${s.row} ${r.href || r.onSelect ? s.clickable : ""} ${r.highlight ? s.hi : ""}`}>
            {r.cells.map((cell, j) => (
              <div key={j} role="cell" className={columns[j]?.right ? s.right : undefined}>
                {j === 0 && r.href && <Link href={r.href} className={s.hit} aria-label={r.name} />}
                {j === 0 && r.onSelect && <button type="button" className={s.hit} aria-label={r.name} aria-pressed={r.selected} onClick={r.onSelect} />}
                {cell}
              </div>
            ))}
            {chevron && <span role="cell" className={s.chev} aria-hidden="true">{r.href || r.onSelect ? "›" : ""}</span>}
          </div>
        ))}
        {rows.length === 0 && <div role="row" className={s.row}><span role="cell" className="muted">Nothing here</span></div>}
      </div>
      {foot && <div className={s.foot} style={template}>{foot.map((f, i) => <div key={i}>{f}</div>)}</div>}
    </section>
  );
}
export const aboveHit = s.above!;

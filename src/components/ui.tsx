import Link from "next/link";
import type { ReactNode } from "react";
import s from "./ui.module.css";
import { Icon } from "./icons";

export const btn = { main: s.btnMain!, second: s.btnSecond!, text: s.btnText! };

export function Tag({ tone = "neutral", children }: { tone?: "neutral" | "risk" | "transfer" | "test"; children: ReactNode }) {
  return <span className={`${s.tag} ${s[tone]}`}>{children}</span>;
}

export function LotLine({ lot, depot }: { lot: string; depot: string }) {
  return (
    <span className="lotLine">
      <span>Lot {lot}</span>
      <span><Icon name="pin" size={12} />{depot}</span>
    </span>
  );
}

export function LotCell({ name, lot, depot }: { name: string; lot: string; depot: string }) {
  return (
    <span className="lotCell">
      <span className="label">{name}</span>
      <LotLine lot={lot} depot={depot} />
    </span>
  );
}

export function PageHeader({ title, badge, sub, action }: { title: string; badge?: ReactNode; sub?: ReactNode; action?: ReactNode }) {
  return (
    <div className={s.header}>
      <div>
        <div className={s.titleRow}>
          <h1 className={s.title}>{title}</h1>
          {badge}
        </div>
        {sub && <p className={`${s.sub} caption`}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export const CheckBox = () => <span className={s.checkBox}><Icon name="check" size={16} /></span>;

/** Without `total` there is no progress line: used for a lot outside the review. */
export function StepHeader({ label, done = 0, total, exit = "/review" }: { label: string; done?: number; total?: number; exit?: string }) {
  return (
    <div className={s.step}>
      <span>{label}</span>
      {total ? (
        <div className={s.stepTrack} role="progressbar" aria-label="Lots with a step" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total}>
          <div className={s.stepFill} style={{ transform: `scaleX(${done / total})` }} />
        </div>
      ) : <span className={s.stepGap} />}
      <Link href={exit} className={s.btnText}>{exit === "/review" ? "Exit review" : "Exit"}</Link>
    </div>
  );
}

export function Tabs<T extends string>({ tabs, active, onChange }: { tabs: { id: T; label: string; count: number }[]; active: T; onChange: (id: T) => void }) {
  return (
    <div className={s.tabs} role="tablist">
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={t.id === active} className={s.tab} onClick={() => onChange(t.id)}>
          {t.label} <span className={s.count}>{t.count}</span>
        </button>
      ))}
    </div>
  );
}

export const Fade = ({ children }: { children: ReactNode }) => <div className={s.fade}>{children}</div>;

export function Callout({ info, children }: { info?: boolean; children: ReactNode }) {
  return <div className={`${s.callout} ${info ? s.info : ""}`}>{children}</div>;
}

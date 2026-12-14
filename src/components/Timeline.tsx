import type { CSSProperties } from "react";
import { settings, type Lot } from "@/data/seed";
import { displayDoses } from "@/logic/review";
import s from "./Timeline.module.css";

/** One axis for the whole app: today to 150 days. */
export const pct = (day: number) => Math.min(1, Math.max(0, day / settings.axisDays)) * 100;

export interface Segment { from: number; to: number; kind: "grey" | "red" | "travel" }
interface Props {
  segments: Segment[];
  label: string;
  tick?: number;
  diamond?: { day: number; late?: boolean };
  above?: { at: number; text: string };
  below?: { at: number; text: string; align?: "center" | "end" };
  tall?: boolean;
  draw?: boolean;
  delay?: number;
}

const anchor = (day: number, align: "center" | "end"): CSSProperties => {
  const at = pct(day);
  const shift = at < 5 ? 0 : align === "end" || at > 95 ? -100 : -50;
  return { left: `${at}%`, transform: `translateX(${shift}%)` };
};

export function Timeline({ segments, label, tick, diamond, above, below, tall, draw, delay }: Props) {
  return (
    <div className={`${s.wrap} ${above || below ? s.labelled : ""} ${draw ? s.draw : ""}`} role="img" aria-label={label}>
      {above && <span className={`${s.label} ${s.above}`} style={anchor(above.at, "center")}>{above.text}</span>}
      <div className={`${s.track} ${tall ? s.tall : ""}`} style={{ animationDelay: `${delay ?? 0}ms` }}>
        {segments.filter((g) => pct(g.to) > pct(g.from)).map((g) => (
          <div key={`${g.kind}-${g.from}`} className={`${s.seg} ${s[g.kind]}`} style={{ left: `${pct(g.from)}%`, width: `${pct(g.to) - pct(g.from)}%` }} />
        ))}
        {tick !== undefined && <div className={s.tick} style={{ left: `${pct(tick)}%` }} />}
        {diamond && <div className={`${s.diamond} ${diamond.late ? s.late : ""}`} style={{ left: `${pct(diamond.day)}%` }} />}
      </div>
      {below && <span className={`${s.label} ${s.below}`} style={anchor(below.at, below.align ?? "center")}>{below.text}</span>}
    </div>
  );
}

export function LotTimeline({ lot, labels, tall, draw, delay }: { lot: Lot; labels?: boolean; tall?: boolean; draw?: boolean; delay?: number }) {
  const used = Math.min(lot.expiresInDays, lot.runsOutInDays);
  const waste = lot.dosesAtRisk > 0 ? `${displayDoses(lot.dosesAtRisk)} doses expire on the shelf.` : "Used in time.";
  return (
    <Timeline
      tall={tall} draw={draw} delay={delay} tick={lot.expiresInDays}
      segments={[{ from: 0, to: used, kind: "grey" }, { from: lot.expiresInDays, to: lot.runsOutInDays, kind: "red" }]}
      label={`Expires in ${lot.expiresInDays} days. Runs out in ${lot.runsOutInDays} days. ${waste}`}
      above={labels ? { at: lot.expiresInDays, text: `Expires ${lot.expiresInDays} d` } : undefined}
      below={labels ? { at: lot.runsOutInDays, text: `Runs out ${lot.runsOutInDays} d`, align: "end" } : undefined}
    />
  );
}

export function Axis() {
  return (
    <div className={s.axis} aria-hidden="true">
      {settings.axisTicks.map((d) => (
        <span key={d} style={anchor(d, d === settings.axisDays ? "end" : "center")}>
          {d === 0 ? "Today" : d === settings.axisDays ? `${d} days` : `${d} d`}
        </span>
      ))}
    </div>
  );
}

const items = {
  used: [s.sw, "var(--bar-grey)"], shelf: [s.sw, "var(--red-bar)"], expiry: [s.swTick], result: [s.swDiamond],
  travel: [s.sw, "var(--hatch-travel)"], test: [`${s.sw} ${s.hatch}`],
} as const;

export function Legend({ entries }: { entries: [keyof typeof items, string][] }) {
  return (
    <div className={s.legend}>
      {entries.map(([kind, text]) => (
        <span key={text}><i className={items[kind][0]} style={{ background: items[kind][1] }} />{text}</span>
      ))}
    </div>
  );
}

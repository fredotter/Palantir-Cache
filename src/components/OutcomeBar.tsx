"use client";

import { useEffect, useState } from "react";
import { displayDoses, type Outcome } from "@/logic/review";
import p from "@/app/pages.module.css";

const kinds = [
  ["saved", "saved"], ["testing", "waiting on a test"], ["loss", "accepted loss"], ["remaining", "still to review"],
] as const;

/** Counts down from `from` to `to` once the red slice has collapsed. */
function useCountDown(from: number, to: number) {
  const [value, setValue] = useState(from);
  useEffect(() => {
    if (from === to || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setValue(to); return; }
    setValue(from);
    let frame = 0;
    const timer = window.setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 300);
        setValue(from + (to - from) * (1 - (1 - t) ** 3));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, 750);
    return () => { clearTimeout(timer); cancelAnimationFrame(frame); };
  }, [from, to]);
  return value;
}

/** `payoff` is the lot just decided: its slice moves from "still to review" into its outcome. */
export function OutcomeBar({ title, outcome, payoff }: { title: string; outcome: Outcome; payoff?: { kind: "saved" | "testing" | "loss"; doses: number } }) {
  const before = outcome.remaining + (payoff?.doses ?? 0);
  const remaining = useCountDown(before, outcome.remaining);
  return (
    <section className={`card ${p.progress}`}>
      <h2>{title}</h2>
      <div className={p.stacked} aria-hidden="true">
        {kinds.map(([kind]) => {
          const value = outcome[kind];
          if (!value) return null;
          const moved = payoff?.kind === kind ? payoff.doses : 0;
          if (!moved) return <div key={kind} className={p[kind]} style={{ flex: value }} />;
          return [
            value > moved && <div key={`${kind}-old`} className={p[kind]} style={{ flex: value - moved, marginRight: -3 }} />,
            <div key={kind} style={{ flex: moved }}>
              <div className={`${p[kind]} ${p.grow}`} style={{ position: "absolute", inset: 0 }} />
              <div className={p.ghost} />
            </div>,
          ];
        })}
      </div>
      <div className={p.keys}>
        {kinds.map(([kind, label]) => {
          const value = kind === "remaining" ? remaining : outcome[kind];
          if (!outcome[kind] && !(kind === "remaining" && payoff && value > 0)) return null;
          return <span key={kind}><i className={p[kind]} /><b className={kind === "loss" ? "redText" : undefined}>{displayDoses(value)}</b>{label}</span>;
        })}
      </div>
      {payoff && <p className={`caption ${p.reduced}`}>{displayDoses(before)} → {displayDoses(outcome.remaining)} still to review</p>}
    </section>
  );
}

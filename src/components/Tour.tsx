"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { tourSteps } from "@/data/seed";
import { useStore } from "@/state/store";
import { Icon, Mark } from "./icons";
import s from "./Tour.module.css";

const sections = [...new Set(tourSteps.map((t) => t.section))];
const PAD = 6;
const WIDTH = 300;
interface Box { x: number; y: number; w: number; h: number }

export function TourHost() {
  const { hydrated, tour, tourStart, tourGo, tourEnd } = useStore();
  const path = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const forced = params.get("tour") === "1" && !params.has("reset");
  const checked = useRef(false);

  // ?tour=1 always starts it; otherwise only the first visit does.
  useEffect(() => {
    if (!hydrated) return;
    if (forced) tourStart();
    else if (!checked.current && !tour.seen && path === "/" && !params.has("reset")) tourStart();
    checked.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, forced]);

  const step = tourSteps[tour.step - 1]!;
  const total = tourSteps.length;

  const end = useCallback((goHome: boolean) => {
    tourEnd();
    if (goHome || forced) router.replace("/");
  }, [tourEnd, router, forced]);
  const next = useCallback(() => (tour.step === total ? end(true) : tourGo(tour.step + 1)), [tour.step, total, end, tourGo]);
  const back = useCallback(() => tourGo(tour.step - 1), [tour.step, tourGo]);

  // Move to the step's route when the step changes.
  useEffect(() => {
    if (tour.active && window.location.pathname !== step.route) router.push(step.route);
  }, [tour.active, step.route, router]);

  useEffect(() => {
    if (!tour.active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") end(false);
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") back();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [tour.active, end, next, back]);

  const [box, setBox] = useState<Box | null>(null);
  const [popHeight, setPopHeight] = useState(120);
  const pop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!tour.active || !step.target) { setBox(null); return; }
    let frame = 0;
    const measure = () => {
      const el = path === step.route ? document.querySelector(`[data-tour="${step.target}"]`) : null;
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const next = { x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 };
      setBox((old) => (old && old.x === next.x && old.y === next.y && old.w === next.w && old.h === next.h ? old : next));
      return true;
    };
    const wait = () => { if (!measure()) frame = requestAnimationFrame(wait); };
    wait();
    // Measure again once the page's enter animation has finished.
    const timers = [250, 500].map((ms) => window.setTimeout(measure, ms));
    window.addEventListener("resize", measure);
    return () => { cancelAnimationFrame(frame); timers.forEach(clearTimeout); window.removeEventListener("resize", measure); };
  }, [tour.active, step, path]);

  const ready = tour.active && (!step.target || box !== null);
  useLayoutEffect(() => { if (pop.current) setPopHeight(pop.current.offsetHeight); }, [ready, tour.step, box]);
  useEffect(() => { if (ready) pop.current?.focus({ preventScroll: true }); }, [ready, tour.step]);

  if (!tour.active) return null;

  let place = { left: 0, top: 0, caretLeft: 30, above: false };
  if (box) {
    const [, align] = (step.placement ?? "bottom-start").split("-");
    const above = step.placement?.startsWith("top") ?? false;
    const inner = { left: box.x + PAD, right: box.x + box.w - PAD, top: box.y + PAD, bottom: box.y + box.h - PAD };
    const left = Math.max(8, Math.min(window.innerWidth - WIDTH - 8, align === "end" ? inner.right - WIDTH : inner.left));
    const wanted = above ? inner.top - 20 - popHeight : inner.bottom + 20;
    const top = Math.max(8, Math.min(window.innerHeight - popHeight - 8, wanted));
    place = { left, top, above, caretLeft: align === "end" ? WIDTH - 52 : 40 };
  }

  const percent = Math.floor(((tour.step - 1) / total) * 100);
  const current = sections.indexOf(step.section);

  return (
    <>
      <div className={s.block} aria-hidden="true">
        {box ? <div className={s.spot} style={{ transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h }} /> : <div className={s.dim} />}
      </div>

      {!step.target && (
        <div ref={pop} className={s.welcome} role="dialog" aria-modal="true" aria-labelledby="tour-title" tabIndex={-1}>
          <Mark width={24} height={36} />
          <h2 id="tour-title">{step.title}</h2>
          <p>{step.text}</p>
          <div className={s.actions}>
            <button type="button" className={s.link} onClick={() => end(false)}>{step.secondary}</button>
            <button type="button" className={s.dark} onClick={next}>{step.primary}</button>
          </div>
        </div>
      )}

      {step.target && box && (
        <div key={tour.step} ref={pop} className={s.pop} style={{ left: place.left, top: place.top }} role="dialog" aria-modal="true" aria-label={`Tour step ${tour.step} of ${total}`} tabIndex={-1}>
          <span className={s.caret} style={place.above ? { left: place.caretLeft, bottom: -6 } : { left: place.caretLeft, top: -6 }} />
          <p>{step.text}</p>
          <div className={s.actions}>
            <span className={s.num}>{tour.step} of {total}</span>
            <div>
              <button type="button" className={s.link} onClick={back}>Back</button>
              <button type="button" className={s.dark} onClick={next}>{step.primary ?? "Next"}</button>
            </div>
          </div>
        </div>
      )}

      <aside className={s.list} aria-label="Tour progress">
        <div className={s.listHead}><span>Cache tour</span><span>{percent}%</span></div>
        <div className={s.bar}><div style={{ transform: `scaleX(${percent / 100})` }} /></div>
        <ul>
          {sections.map((name, i) => (
            <li key={name} className={i < current ? s.done : i === current ? s.current : undefined} aria-current={i === current ? "step" : undefined}>
              <span className={s.box}>{i < current && <Icon name="check" size={12} />}</span>{name}
            </li>
          ))}
        </ul>
        <button type="button" className={s.listSkip} onClick={() => end(false)}>Skip tour</button>
      </aside>
    </>
  );
}

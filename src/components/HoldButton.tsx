"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { settings } from "@/data/seed";
import p from "@/app/pages.module.css";

/** Press and hold for the full duration to confirm. Releasing early cancels. */
export function HoldButton({ ready, onBlocked, onComplete }: { ready: boolean; onBlocked: () => void; onComplete: () => void }) {
  const [holding, setHolding] = useState(false);
  const [countdown, setCountdown] = useState("");
  const timers = useRef<number[]>([]);

  const cancel = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setHolding(false);
    setCountdown("");
  }, []);
  useEffect(() => cancel, [cancel]);

  const start = () => {
    if (!ready) return onBlocked();
    cancel();
    setHolding(true);
    const total = settings.holdToDestroyMs;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCountdown("2…");
      timers.current.push(window.setTimeout(() => setCountdown("2… 1…"), total / 2));
    }
    timers.current.push(window.setTimeout(() => { cancel(); onComplete(); }, total));
  };

  const isKey = (e: KeyboardEvent) => e.key === " " || e.key === "Enter";

  return (
    <button
      type="button" className={`${p.hold} ${holding ? p.holding : ""}`} aria-disabled={!ready} aria-describedby="hold-hint"
      onPointerDown={(e) => { if (e.button === 0) start(); }}
      onPointerUp={cancel} onPointerLeave={cancel} onPointerCancel={cancel} onBlur={cancel}
      onKeyDown={(e) => { if (isKey(e)) { e.preventDefault(); if (!e.repeat) start(); } }}
      onKeyUp={(e) => { if (isKey(e)) { e.preventDefault(); cancel(); } }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className={p.holdFill} style={{ position: "absolute" }} aria-hidden="true" />
      <span>Press and hold to destroy {countdown}</span>
    </button>
  );
}

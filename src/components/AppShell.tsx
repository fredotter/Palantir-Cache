"use client";

import { usePathname } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { useStore } from "@/state/store";
import { Sidebar } from "./Sidebar";
import { TourHost } from "./Tour";
import s from "./Shell.module.css";

/** Depth inside the review flow, used to pick the slide direction. */
function depth(path: string): number | null {
  if (!path.startsWith("/review/")) return path === "/review" ? 0 : null;
  if (path === "/review/complete") return 6;
  const parts = path.split("/");
  return parts.length === 3 ? 1 : ({ options: 2, transfer: 3, destroy: 3, done: 4 }[parts[3] ?? ""] ?? 1);
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { tour } = useStore();
  const [nav, setNav] = useState({ path, motion: s.fade });
  if (nav.path !== path) {
    const from = depth(nav.path);
    const to = depth(path);
    // Lot done to the next lot is still "forward".
    const forward = from !== null && to !== null && (to > from || from === 4);
    setNav({ path, motion: from === null || to === null ? s.fade : forward ? s.forward : s.back });
  }
  return (
    <>
      <div className={s.shell} inert={tour.active}>
        <a href="#content" className="skip">Skip to content</a>
        <Sidebar />
        <main id="content" className={s.main}>
          <div key={path} className={`${s.content} ${nav.motion}`}>{children}</div>
        </main>
      </div>
      <Suspense><TourHost /></Suspense>
    </>
  );
}

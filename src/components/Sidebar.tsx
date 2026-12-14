"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { allLots, credit, lots, user } from "@/data/seed";
import { openTransfers, testRows, transferRows } from "@/logic/derive";
import { atRiskLots } from "@/logic/review";
import { useStore } from "@/state/store";
import { Icon, Mark } from "./icons";
import { SearchPanel } from "./SearchPanel";
import s from "./Shell.module.css";

export function Sidebar() {
  const path = usePathname();
  // A step started from "New transfer" or "Request testing" belongs to that page. Read after mount: no hydration mismatch.
  const [from, setFrom] = useState<string | null>(null);
  useEffect(() => setFrom(new URLSearchParams(window.location.search).get("from")), [path]);
  const router = useRouter();
  const { decisions, reset, tourStart } = useStore();
  const [search, setSearch] = useState(false);
  const [menu, setMenu] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const closeSearch = useCallback(() => { setSearch(false); searchButton.current?.focus(); }, []);

  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !bottom.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("pointerdown", close); };
  }, [menu]);

  // A returned lot's screens belong to Transfers, where its row lives.
  const returned = allLots.some((l) => l.inReview === false && path.startsWith(`/review/${l.id}`));
  const here = returned ? "/transfers" : from === "transfers" || from === "tests" ? `/${from}` : path;
  const nav = [
    { href: "/", label: "Home", icon: "home" },
    { href: "/review", label: "Expiry review", icon: "clock", count: atRiskLots(lots).filter((l) => !decisions[l.id]).length },
    { href: "/tests", label: "Tests waiting", icon: "flask", count: testRows(decisions).length },
    { href: "/transfers", label: "Transfers", icon: "swap", count: openTransfers(transferRows(decisions)).length },
    { href: "/history", label: "History", icon: "list" },
  ] as const;

  return (
    <nav className={s.side} aria-label="Main">
      <Link href="/" className={s.brand} aria-label="Cache home"><Mark /><span>Cache</span></Link>
      <button ref={searchButton} type="button" className={s.search} onClick={() => setSearch(true)}>
        <Icon name="search" size={14} />Search lots
      </button>
      {nav.map((n) => (
        <Link key={n.href} href={n.href} className={s.nav}
          aria-current={(n.href === "/" ? here === "/" : here.startsWith(n.href)) ? "page" : undefined}>
          <span><Icon name={n.icon} />{n.label}</span>
          <span className={s.navCount}>{"count" in n ? n.count : ""}</span>
        </Link>
      ))}
      <div className={s.bottom} ref={bottom}>
        {menu && (
          <div className={s.menu}>
            <button type="button" onClick={() => { setMenu(false); tourStart(); router.push("/?tour=1"); }}>
              Replay tour<span className="caption">Starts the tour from step 1</span>
            </button>
            <button type="button" onClick={() => { setMenu(false); reset(); router.push("/"); }}>
              Reset demo<span className="caption">Clears saved decisions and goes home</span>
            </button>
          </div>
        )}
        <button type="button" className={s.user} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
          <span className={s.avatar}>{user.initials}</span>
          <span className={s.userText}><span>{user.name}</span><span className="caption">{user.scope}</span></span>
        </button>
      </div>
      <p className={`caption ${s.credit}`}>{credit}</p>
      {search && <SearchPanel onClose={closeSearch} />}
    </nav>
  );
}

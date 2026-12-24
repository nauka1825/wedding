"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { goTo } from "./data";

/** Id of the section currently in the middle of the screen. */
export function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join(",");
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

/** True once the page is scrolled further than `px` (default: most of the first screen). */
export function useScrolledPast(px?: number): boolean {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const limit = () => px ?? window.innerHeight * 0.75;
    const on = () => setPast(window.scrollY > limit());
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [px]);
  return past;
}

export type NavItem = { id: string; label: string };

/** Floating section menu pinned to the top of the 480px column. It appears
 *  after the first screen and follows the section being read. */
export function TopDock({
  items,
  theme,
}: {
  items: NavItem[];
  theme: {
    background: string;
    color: string;
    activeBackground: string;
    activeColor: string;
    border: string;
    font: string;
    shadow?: string;
    blur?: boolean;
  };
}) {
  const shown = useScrolledPast();
  const active = useActiveSection(items.map((i) => i.id));
  const bar = useRef<HTMLDivElement>(null);

  // Keep the active chip visible inside the horizontally scrolling bar.
  useEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    const box = bar.current;
    if (!el || !box) return;
    box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2, behavior: "smooth" });
  }, [active]);

  const wrap: CSSProperties = {
    position: "fixed",
    top: 10,
    left: "50%",
    width: "min(calc(100vw - 20px), 460px)",
    transform: `translate(-50%, ${shown ? "0" : "-140%"})`,
    transition: "transform .45s cubic-bezier(.2,.8,.2,1), opacity .3s",
    opacity: shown ? 1 : 0,
    zIndex: 60,
    background: theme.background,
    border: `1px solid ${theme.border}`,
    borderRadius: 999,
    boxShadow: theme.shadow ?? "0 10px 30px rgba(0,0,0,0.12)",
    backdropFilter: theme.blur === false ? undefined : "blur(14px) saturate(1.3)",
    WebkitBackdropFilter: theme.blur === false ? undefined : "blur(14px) saturate(1.3)",
    fontFamily: theme.font,
  };

  return (
    <nav aria-label="Бөлімдер" style={wrap} aria-hidden={!shown}>
      <div ref={bar} className="flex gap-1 overflow-x-auto p-1" style={{ scrollbarWidth: "none" }}>
        {items.map((it) => {
          const on = it.id === active;
          return (
            <button
              key={it.id}
              data-id={it.id}
              type="button"
              tabIndex={shown ? 0 : -1}
              onClick={() => goTo(it.id)}
              className="shrink-0 rounded-full px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap transition-colors"
              style={{ background: on ? theme.activeBackground : "transparent", color: on ? theme.activeColor : theme.color }}
            >
              {it.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/** Full-screen cover when the invitation is not paid yet. */
export function PaymentLock({ text, font }: { text: string; font?: string }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ background: "#0b0b0b", zIndex: 9999 }}>
      <p style={{ color: "#fff", fontSize: 22, fontFamily: font }}>{text}</p>
    </div>
  );
}

/** ҚАЗ / МОН switch used by the bilingual designs. */
export function LangSwitch({
  lang,
  onChange,
  color,
  activeColor,
  activeBackground,
  border,
  font,
  className = "",
}: {
  lang: "kk" | "mn";
  onChange: (l: "kk" | "mn") => void;
  color: string;
  activeColor: string;
  activeBackground: string;
  border: string;
  font: string;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex rounded-full p-0.5 ${className}`}
      style={{ border: `1px solid ${border}`, fontFamily: font }}
      role="group"
      aria-label="Тіл / Хэл"
    >
      {(["kk", "mn"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => onChange(l)}
          aria-pressed={lang === l}
          className="rounded-full px-2.5 py-1 text-[10.5px] font-bold tracking-[0.14em]"
          style={{ background: lang === l ? activeBackground : "transparent", color: lang === l ? activeColor : color }}
        >
          {l === "kk" ? "ҚАЗ" : "МОН"}
        </button>
      ))}
    </div>
  );
}

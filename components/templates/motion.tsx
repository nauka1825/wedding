"use client";

/**
 * Scroll-in motion shared by every template.
 *
 * Mark any element with `data-reveal="<effect>"` (optionally `data-rv-delay="200"`, in ms)
 * and it stays hidden until it scrolls into view, then animates in once. The look of each
 * effect lives in app/globals.css ("Scroll reveal"). <RevealObserver/> is mounted once by
 * TemplateRenderer and also picks up elements that appear later (language switch, preview).
 *
 * Put data-reveal on a wrapper, not on an element with its own `transition`/`opacity`
 * styles (buttons with hover effects, carousel slides): those would override the motion.
 */
import { Fragment, useEffect, type CSSProperties, type ElementType } from "react";

export type RevealEffect = "fade" | "rise" | "zoom" | "blur" | "left" | "right" | "curtain" | "words"
  | "write" | "drop" | "unveil" | "unfold" | "tilt-left" | "tilt-right" | "pop" | "float" | "grow"
  /** The direct children arrive one by one; each sets `--i` (and the parent may set `--st`, the step). */
  | "cascade" | "flips";

/** Spread on an element: `<div {...rv("zoom", 150)}>`. */
export function rv(effect: RevealEffect = "rise", delay = 0) {
  return delay
    ? ({ "data-reveal": effect, "data-rv-delay": String(delay) } as const)
    : ({ "data-reveal": effect } as const);
}

export function RevealObserver() {
  useEffect(() => {
    // Marked with an attribute React never renders, so a re-render can't hide it again.
    const show = (el: Element) => el.setAttribute("data-shown", "");
    const pending = () => document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-shown])");

    if (!("IntersectionObserver" in window)) {
      pending().forEach(show);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            show(e.target);
            io.unobserve(e.target);
          }
        }
      },
      // threshold 0 + a bottom margin: fires as soon as the top edge is ~8% into the
      // screen, which also works for sections taller than the screen.
      { threshold: 0, rootMargin: "0px 0px -8% 0px" },
    );

    const watched = new WeakSet<Element>();
    // Blocks of one section come in from alternating sides: left, right, left…
    const SIDEWAYS = new Set(["rise", "fade", "zoom", "blur"]);
    const sideCount = new WeakMap<Element, number>();
    const scan = () => {
      pending().forEach((el) => {
        if (watched.has(el)) return;
        watched.add(el);
        const d = el.dataset.rvDelay;
        if (d) el.style.setProperty("--rv-delay", `${d}ms`);
        if (SIDEWAYS.has(el.dataset.reveal ?? "") && !el.dataset.rvSide) {
          const box = el.closest("section, header, footer") ?? document.body;
          const n = sideCount.get(box) ?? 0;
          sideCount.set(box, n + 1);
          el.dataset.rvSide = n % 2 ? "right" : "left";
        }
        io.observe(el);
      });
    };
    scan();

    let queued = false;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return null;
}

/**
 * Text that appears word by word (soft blur + rise) when scrolled into view.
 * Keeps "\n" line breaks. The stagger shrinks for long texts so the last word
 * never arrives more than ~1.6s after the first.
 */
export function RevealWords({
  text,
  as: Tag = "span",
  className,
  style,
  delay = 0,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  delay?: number;
}) {
  const count = text.split(/\s+/).filter(Boolean).length || 1;
  const stagger = Math.round(Math.max(22, Math.min(80, 1600 / count)));
  let i = 0;
  return (
    <Tag
      {...rv("words", delay)}
      className={className}
      style={{ ...style, ["--st" as string]: `${stagger}ms` }}
    >
      {text.split("\n").map((line, li) => (
        <Fragment key={li}>
          {li > 0 && <br />}
          {line.split(/(\s+)/).map((part, pi) =>
            !part ? null : /^\s+$/.test(part) ? (
              " "
            ) : (
              <span key={pi} className="rv-w" style={{ ["--i" as string]: i++ }}>
                {part}
              </span>
            ),
          )}
        </Fragment>
      ))}
    </Tag>
  );
}

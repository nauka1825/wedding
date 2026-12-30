"use client";

/* The strip every invitation ends with, the same in all designs: a wish of
   happiness, the invitation service's phone number and the site's address on
   one low band of frosted glass. It stands after the design's own <footer> and
   lies over its last 102px, so the design shows through: that footer needs a
   bottom padding of 102px plus its own space (pb-[150px]). */

import { useSyncExternalStore } from "react";
import { SITE_PHONE, SITE_TEL } from "@/lib/site";
import type { InviteTexts } from "./data";

const HEART = "M12 21.2l-1.45-1.32C5.4 15.2 2 12.12 2 8.35 2 5.27 4.42 2.85 7.5 2.85c1.74 0 3.41.81 4.5 2.09 1.09-1.28 2.76-2.09 4.5-2.09 3.08 0 5.5 2.42 5.5 5.5 0 3.77-3.4 6.85-8.55 11.54L12 21.2z";

const noChange = () => () => {};

/** `color` is the text colour; `dark` when the footer behind is dark. */
export function FooterNote({ t, color, dark = false }: { t: InviteTexts; color: string; dark?: boolean }) {
  // The address the invitation was opened on (the site runs on more than one);
  // known only in the browser.
  const host = useSyncExternalStore(noChange, () => window.location.host.replace(/^www\./, ""), () => "");
  return (
    <div
      className="relative -mt-[102px] h-[102px] px-5 py-3 text-center text-[13px] leading-[26px] max-[370px]:pr-12"
      style={{
        color,
        background: dark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.42)",
        boxShadow: `inset 0 1px 0 ${dark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.07)"}`,
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        fontFamily: "var(--font-inter), system-ui, sans-serif",
      }}
    >
      <p className="flex items-center justify-center gap-2 text-[14.5px] font-semibold">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 heart-beat" fill="currentColor" aria-hidden>
          <path d={HEART} />
        </svg>
        {t.wishHappy}
      </p>
      <p>
        <span className="opacity-85">{t.contactUs}: </span>
        <a href={SITE_TEL} className="whitespace-nowrap font-semibold">{SITE_PHONE}</a>
      </p>
      <p className="min-h-[26px]">
        {host && <a href="/" className="font-medium underline decoration-1 underline-offset-[3px]">{host}</a>}
      </p>
    </div>
  );
}

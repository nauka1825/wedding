"use client";

/* The closing note every invitation ends with: a beating heart, a wish of
   happiness, the invitation service's phone number and the site's address.
   Each design passes its own colours and fonts. */

import { useSyncExternalStore, type CSSProperties } from "react";
import { SITE_PHONE, SITE_TEL } from "@/lib/site";
import { rv } from "../motion";
import type { InviteTexts } from "./data";

export type FooterNoteTheme = {
  /** Main text colour. */
  color: string;
  /** Small labels. */
  muted: string;
  /** Heart colour. */
  accent: string;
  /** Thin divider. */
  line: string;
  font: string;
  /** Font of the wish line (defaults to `font`). */
  display?: string;
  displayStyle?: CSSProperties;
  button: CSSProperties;
};

function Heart({ color }: { color: string }) {
  return (
    <span className="relative mx-auto flex h-14 w-14 items-center justify-center" aria-hidden>
      <span className="absolute inset-0 rounded-full heart-ring" style={{ background: color, opacity: 0.18 }} />
      <svg viewBox="0 0 24 24" className="relative h-8 w-8 heart-beat" fill={color}>
        <path d="M12 21.2l-1.45-1.32C5.4 15.2 2 12.12 2 8.35 2 5.27 4.42 2.85 7.5 2.85c1.74 0 3.41.81 4.5 2.09 1.09-1.28 2.76-2.09 4.5-2.09 3.08 0 5.5 2.42 5.5 5.5 0 3.77-3.4 6.85-8.55 11.54L12 21.2z" />
      </svg>
    </span>
  );
}

const noChange = () => () => {};

/** The address the invitation was opened on (the site runs on more than one),
 *  leading to its home page. Known only in the browser. */
function SiteLink({ color }: { color: string }) {
  const host = useSyncExternalStore(noChange, () => window.location.host.replace(/^www\./, ""), () => "");
  return (
    <p className="mt-2 min-h-[44px]">
      {host && (
        <a href="/" className="inline-flex min-h-[44px] items-center px-3 text-[14px] font-medium underline decoration-1 underline-offset-4" style={{ color, textDecorationColor: "currentColor" }}>
          {host}
        </a>
      )}
    </p>
  );
}

export function FooterNote({ t, theme, className = "mt-10" }: { t: InviteTexts; theme: FooterNoteTheme; className?: string }) {
  return (
    <div {...rv("zoom")} className={`relative text-center ${className}`} style={{ fontFamily: theme.font, color: theme.color }}>
      <Heart color={theme.accent} />
      <p className="mt-3" style={{ fontFamily: theme.display ?? theme.font, fontSize: 24, lineHeight: 1.2, ...theme.displayStyle }}>
        {t.wishHappy}
      </p>
      <span className="mx-auto mt-6 block h-px w-16" style={{ background: theme.line }} />
      <p className="mt-6 text-[10.5px] font-semibold uppercase tracking-[0.26em]" style={{ color: theme.muted }}>
        {t.contactUs}
      </p>
      <a
        href={SITE_TEL}
        className="mt-3 inline-flex items-center gap-2.5 px-5 py-3 text-[14px] font-semibold tracking-[0.04em] transition-transform active:scale-95"
        style={{ borderRadius: 999, ...theme.button }}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
          <path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.6a1 1 0 01-.25 1l-2.2 2.2z" />
        </svg>
        {SITE_PHONE}
      </a>
      <SiteLink color={theme.color} />
    </div>
  );
}

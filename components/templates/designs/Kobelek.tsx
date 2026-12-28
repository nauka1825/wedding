"use client";

/**
 * Көбелек — қыз ұзату, quiet and clean. Near-white paper with a breath of
 * lavender, aubergine ink and thin mauve rules; photos run edge to edge and
 * nothing sits in a card. The butterfly is a single fine line drawing that
 * draws itself above the bride's name and once more at the end. Light Noto
 * Serif Display for names and headings, Golos Text for the body. Kazakh only.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, goTo, monthMatrix, pad2, SECTION_IDS as S, WEEK_SHORT } from "../kit/data";
import { useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { LiveCountdown, StaticCss } from "../kit/static";
import { HeroPhoto } from "../kit/hero";
import { FooterNote } from "../kit/footer";
import { EM, fitFont } from "../kit/fit";
import { burstConfetti } from "../kit/canvas";
import { PaymentLock, useScrolledPast } from "../kit/nav";
import { Pile } from "../kit/gallery";

const PAPER = "#FBFAFC";
const MIST = "#F1EEF5";
const WHITE = "#FFFFFF";
const MAUVE = "#75658A"; // small text and line drawings
const LILAC = "#C6BAD4";
const PLUM = "#33263F";
const INK = "#2B2433";
const MUTED = "#635A6E";
const LINE = "rgba(117,101,138,0.28)";
const OFF = "#C9C3D1";

const DISPLAY = "'Noto Serif Display', Georgia, serif";
const SANS = "'Golos Text', system-ui, sans-serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Noto+Serif+Display:wght@300;400&family=Golos+Text:wght@400;500;600&display=swap');" +
  // the butterfly draws itself, then its wings move very slowly
  "@keyframes kob-draw { from { stroke-dashoffset: 1.1; } }" +
  ".kob-line { stroke-dasharray: 1 1.2; stroke-dashoffset: 0; }" +
  ".kob-in .kob-line { animation: kob-draw 2.4s cubic-bezier(0.45, 0, 0.2, 1) 500ms both; }" +
  "[data-reveal] .kob-line { transition: stroke-dashoffset 2.4s cubic-bezier(0.45, 0, 0.2, 1) 200ms; }" +
  "[data-reveal]:not([data-shown]) .kob-line { stroke-dashoffset: 1.1; }" +
  "@keyframes kob-wing { from { transform: scaleX(1); } to { transform: scaleX(0.72); } }" +
  ".kob-l, .kob-r { transform-box: fill-box; animation: kob-wing 3.4s ease-in-out 3s infinite alternate; }" +
  ".kob-l { transform-origin: 100% 50%; } .kob-r { transform-origin: 0% 50%; }" +
  "@media (prefers-reduced-motion: reduce) { .kob-line, .kob-l, .kob-r { animation: none !important; transition: none !important; stroke-dashoffset: 0 !important; } }";

const nums: CSSProperties = { fontVariantNumeric: "lining-nums tabular-nums" };
const display: CSSProperties = { fontFamily: DISPLAY, fontWeight: 300 };
const label: CSSProperties = { fontFamily: SANS, fontSize: 13.5, fontWeight: 500, color: MAUVE };
const field: CSSProperties = { fontFamily: SANS, fontSize: 16, color: INK, background: "transparent", borderBottom: `1px solid ${MAUVE}`, borderRadius: 0 };
const PHONE_ICON = "M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1l-2.2 2.2Z";

const WING = [
  "M0 -2 C-4 -16 -18 -30 -32 -28 C-39 -26 -34 -10 -24 -3 C-16 2 -6 2 0 0",
  "M0 1 C-10 2 -22 6 -23 15 C-23 24 -14 26 -9 19 C-5 13 -2 7 0 3",
  "M-2 -3 C-10 -9 -19 -17 -28 -23",
  "M-3 -1 C-11 -4 -19 -8 -27 -12",
  "M-2 3 C-8 6 -14 11 -17 18",
];

/** The one ornament: a butterfly in a single thin line. */
function Butterfly({ size = 56, color = MAUVE, onLoad = false }: { size?: number; color?: string; onLoad?: boolean }) {
  const wing = WING.map((d, i) => <path key={d} d={d} pathLength={1} className="kob-line" strokeWidth={i < 2 ? 1 : 0.6} />);
  return (
    <svg aria-hidden viewBox="-38 -31 76 57" width={size} height={(size * 57) / 76} fill="none" stroke={color} strokeLinecap="round" className={`mx-auto block overflow-visible ${onLoad ? "kob-in" : ""}`}>
      <g className="kob-l">{wing}</g>
      <g className="kob-r">
        <g transform="scale(-1 1)">{wing}</g>
      </g>
      <path d="M0 -6 L0 13" pathLength={1} className="kob-line" strokeWidth={1.5} />
      <path d="M0 -6 C-1 -14 -5 -20 -10 -22" pathLength={1} className="kob-line" strokeWidth={0.7} />
      <path d="M0 -6 C1 -14 5 -20 10 -22" pathLength={1} className="kob-line" strokeWidth={0.7} />
    </svg>
  );
}

function Head({ title }: { title: string }) {
  return (
    <RevealWords
      as="h2"
      text={title}
      className="mb-10 px-6 text-center"
      style={{ ...display, ...nums, fontSize: fitFont(title, "clamp(30px, 8.8vw, 38px)", EM.notoSerifDisplay), lineHeight: 1.18, color: PLUM, textWrap: "balance" } as CSSProperties}
    />
  );
}

function Button({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 transition-transform active:scale-[0.97]"
      style={{ ...nums, fontFamily: SANS, fontSize: 15, fontWeight: 500, color: WHITE, background: PLUM, borderRadius: 2 }}
    >
      {children}
    </a>
  );
}

export default function Kobelek({ wedding }: { wedding: Wedding; defaultLang?: "kk" | "mn" }) {
  const inv = buildInvite(wedding, "kk", "akhbosaga");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([LILAC, MIST, MAUVE, WHITE], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const scrolled = useScrolledPast();
  const [menu, setMenu] = useState(false);
  const heroName = inv.kind === "uzatu" ? inv.names[0] : inv.coupleLine;
  const jump = (id: string) => {
    setMenu(false);
    goTo(id);
  };

  return (
    <div className="relative min-h-screen overflow-x-clip" style={{ background: PAPER, color: INK, fontFamily: SANS }}>
      <StaticCss css={FONTS} />
      {inv.locked && <PaymentLock text={t.locked} font={DISPLAY} />}
      <FloatingMusic src={inv.song} color={WHITE} background={PLUM} />

      {/* ─── Menu button + sheet (after the hero) ─── */}
      <button
        type="button"
        onClick={() => setMenu(true)}
        aria-label={t.menu}
        className="fixed top-4 z-40 flex h-11 w-11 items-center justify-center rounded-full transition-opacity duration-500"
        style={{
          right: "max(16px, calc(50vw - 240px + 16px))",
          background: PAPER,
          border: `1px solid ${LINE}`,
          opacity: scrolled ? 1 : 0,
          pointerEvents: scrolled ? "auto" : "none",
        }}
      >
        <svg aria-hidden viewBox="0 0 18 10" width={18} height={10} stroke={PLUM} strokeWidth={1.2} strokeLinecap="round">
          <path d="M1 1.5H17M1 8.5H17" />
        </svg>
      </button>
      {menu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-8" style={{ background: PAPER }} onClick={() => setMenu(false)}>
          <nav aria-label={t.menu} className="w-full max-w-[340px] text-center hero-in" onClick={(e) => e.stopPropagation()}>
            {inv.sections.map((s) => (
              <button key={s.id} type="button" onClick={() => jump(s.id)} className="block w-full py-2.5" style={{ ...display, fontSize: 26, color: PLUM }}>
                {s.label}
              </button>
            ))}
            <button type="button" onClick={() => setMenu(false)} className="mt-7 px-4 py-2" style={label}>{t.close}</button>
          </nav>
        </div>
      )}

      {/* ─── HERO: the photo, the drawn butterfly, the name ─── */}
      <header id={S.hero} className="relative overflow-hidden pb-16 text-center">
        <HeroPhoto src={inv.mainPhoto} fallback={MIST} fade fadeHeight={26} />
        <div className="relative px-6 pt-2">
          <Butterfly size={64} onLoad />
          <h1 className="mt-6 hero-in" style={{ ...display, fontSize: fitFont(heroName, "clamp(52px, 15.5vw, 74px)", EM.notoSerifDisplay), lineHeight: 1.05, letterSpacing: "-0.01em", color: PLUM, ["--d" as string]: "300ms" }}>
            {heroName}
          </h1>
          <p className="mt-4 hero-in" style={{ ...label, fontSize: 16, fontWeight: 400, ["--d" as string]: "450ms" }}>{t.eyebrow}</p>
          {inv.date && (
            <p className="mt-7 flex items-center justify-center gap-4 hero-in" style={{ ...nums, fontSize: 16, color: INK, ["--d" as string]: "600ms" }}>
              <span>{inv.dots.replace(/ · /g, ".")}</span>
              {inv.date.time && (
                <>
                  <span aria-hidden className="h-4 w-px" style={{ background: LILAC }} />
                  <span>{inv.date.time}</span>
                </>
              )}
            </p>
          )}
        </div>
      </header>

      {/* ─── INVITATION, then a photo from edge to edge ─── */}
      <section id={S.invite} className="relative pt-8 text-center scroll-mt-4">
        <Head title="Құрметті қонақтар!" />
        <div className={`mx-auto max-w-[400px] px-8 ${inv.extraPhoto ? "" : "pb-12"}`}>
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} {...rv("float", i * 100)} className={i ? "mt-3" : ""} style={{ fontSize: 17, lineHeight: 1.8, color: MUTED }}>
              {line}
            </p>
          ))}
          {inv.organizer && (
            <div {...rv("float", 120)} className="mt-10">
              <p style={label}>{t.hosts}</p>
              <p className="mt-1.5" style={{ ...display, fontSize: fitFont(inv.organizer, "27px", EM.notoSerifDisplay, 64), lineHeight: 1.25, color: PLUM }}>{inv.organizer}</p>
            </div>
          )}
        </div>
        {inv.extraPhoto && (
          <div {...rv("curtain")} className="mt-16">
            <img src={inv.extraPhoto} alt="" loading="lazy" className="block aspect-[4/5] w-full object-cover" />
          </div>
        )}
      </section>

      {/* ─── DATE: the month set as plain type ─── */}
      {inv.date && (
        <section id={S.date} className="relative py-20 scroll-mt-4">
          <Head title={inv.dateLong} />
          <div {...rv("cascade")} className="mx-auto grid max-w-[372px] grid-cols-7 gap-y-1 px-5 text-center" style={{ ["--st" as string]: "16ms" }}>
            {WEEK_SHORT.kk.map((d, i) => (
              <span key={d} className="pb-3" style={{ ...label, ["--i" as string]: i }}>{d}</span>
            ))}
            {monthMatrix(inv.date.year, inv.date.month).map((d, i) => {
              const on = d === inv.date!.day;
              return (
                <span key={i} className="relative flex h-11 items-center justify-center" style={{ ...nums, ["--i" as string]: i + 7, fontSize: 16, color: on ? WHITE : d ? INK : "transparent", fontWeight: on ? 600 : 400 }}>
                  {on && <span className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: PLUM }} />}
                  <span className="relative">{d ?? "·"}</span>
                </span>
              );
            })}
          </div>
          <p {...rv("float")} className="mt-7 text-center" style={{ ...nums, fontSize: 16, color: MUTED }}>
            <span className="capitalize">{inv.weekday}</span>
            {inv.date.time ? `, ${inv.date.time}` : ""}
          </p>
          <LiveCountdown date={inv.date?.date}>
            {(cd) => cd && cd.state !== "past" && (
              <div {...rv("float", 100)} className="mt-14 px-5 text-center">
                <p style={label}>{cd.state === "today" ? t.today : t.countdown}</p>
                {cd.state === "before" && (
                  <div className="mx-auto mt-5 grid max-w-[372px] grid-cols-4">
                    {cd.parts.map((v, i) => (
                      <div key={i} className="flex flex-col items-center gap-2 py-1" style={i ? { borderLeft: `1px solid ${LINE}` } : undefined}>
                        <span style={{ ...display, ...nums, fontSize: 38, lineHeight: 1, color: PLUM }}>{i ? pad2(v) : v}</span>
                        <span style={{ fontSize: 13, color: MUTED }}>{t.units[i]}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </LiveCountdown>
        </section>
      )}

      {/* ─── PROGRAM: times and titles between thin rules ─── */}
      {inv.has.program && (
        <section id={S.program} className="relative py-20 scroll-mt-4" style={{ background: MIST }}>
          <Head title={t.programFull} />
          <div className="mx-auto max-w-[400px] px-7">
            {inv.program.map((p, i) => (
              <div key={i} {...rv("float", i * 90)} className="grid grid-cols-[92px_1fr] items-baseline py-5" style={i ? { borderTop: `1px solid ${LINE}` } : undefined}>
                <span style={{ ...display, ...nums, fontSize: 25, lineHeight: 1.1, color: PLUM }}>{p.time || "—"}</span>
                <span style={{ fontSize: 16.5, lineHeight: 1.45, color: INK }}>{p.title}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <section id={S.venue} className={`relative pb-20 text-center scroll-mt-4 ${inv.venuePhoto ? "" : "pt-20"}`}>
          {inv.venuePhoto && (
            <div {...rv("curtain")} className="mb-14">
              <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-square w-full object-cover" />
            </div>
          )}
          <Head title={inv.venueName ?? t.venueFull} />
          {inv.venueAddress && <p {...rv("float")} className="-mt-5 px-8" style={{ fontSize: 16.5, lineHeight: 1.6, color: MUTED }}>{inv.venueAddress}</p>}
          {inv.location.mapsUrl && (
            <div {...rv("float", 100)} className="mt-8">
              <Button href={inv.location.mapsUrl} external>{t.route}</Button>
            </div>
          )}
        </section>
      )}

      {/* ─── GALLERY: photos slide over each other ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="relative pt-4 pb-20 scroll-mt-4">
          <Head title={t.galleryTitle} />
          <Pile photos={inv.gallery} onOpen={setView} />
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="relative pt-4 pb-20 scroll-mt-4">
          <Head title={t.infoTitle} />
          <div className="mx-auto max-w-[400px] px-7">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("float", i * 80)} className="py-5" style={i ? { borderTop: `1px solid ${LINE}` } : undefined}>
                <p style={label}>{it.title}</p>
                <p className="mt-1.5" style={{ fontSize: 16.5, lineHeight: 1.6, color: INK }}>{it.text}</p>
              </div>
            ))}
          </div>
          {inv.tel && (
            <div {...rv("float")} className="mt-8 text-center">
              <Button href={inv.tel}>
                <svg aria-hidden viewBox="0 0 24 24" width={15} height={15} fill="currentColor"><path d={PHONE_ICON} /></svg>
                {inv.phone}
              </Button>
            </div>
          )}
        </section>
      )}

      {/* ─── RSVP ─── */}
      <section id={S.rsvp} className="relative py-20 scroll-mt-4" style={{ background: MIST }}>
        <Head title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("float")} className="mx-auto max-w-[400px] px-7">
          {rsvp.done ? (
            <div className="py-4 text-center">
              <Butterfly size={60} onLoad />
              <p className="mt-6" style={{ ...display, fontSize: 38, lineHeight: 1.1, color: PLUM }}>{rsvp.t.thanks}</p>
              <p className="mt-2" style={{ color: MUTED }}>{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-5 underline underline-offset-4" style={label}>{rsvp.t.another}</button>
            </div>
          ) : (
            <>
              <p className="-mt-4 text-center" style={{ fontSize: 16, lineHeight: 1.65, color: MUTED }}>{t.rsvpHint}</p>
              <label className="mt-9 block" style={label}>
                {rsvp.t.name}
                <input
                  value={rsvp.name}
                  onChange={(e) => rsvp.setName(e.target.value)}
                  placeholder={rsvp.t.namePlaceholder}
                  className="mt-1 block w-full py-3 outline-none placeholder:text-[rgba(99,90,110,0.6)]"
                  style={{ ...field, fontWeight: 400 }}
                />
              </label>
              <p className="mt-9" style={label}>{rsvp.t.question}</p>
              <div role="radiogroup" className="mt-1">
                {rsvp.t.options.map((o, i) => {
                  const on = rsvp.status === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => rsvp.setStatus(o.value)}
                      className="flex w-full items-center gap-4 py-4 text-left"
                      style={i ? { borderTop: `1px solid ${LINE}` } : undefined}
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full" style={{ border: `1px solid ${on ? PLUM : MAUVE}` }}>
                        <span className="block h-2.5 w-2.5 rounded-full transition-transform duration-300" style={{ background: PLUM, transform: `scale(${on ? 1 : 0})` }} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[16.5px] leading-tight" style={{ color: on ? PLUM : INK, fontWeight: on ? 600 : 400 }}>{o.label}</span>
                        <span className="mt-1 block text-[14px] leading-snug" style={{ color: MUTED }}>{o.desc}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {rsvp.error && <p className="mt-3 text-center text-[14px] text-red-700">{rsvp.error}</p>}
              <button
                type="button"
                onClick={rsvp.submit}
                disabled={!rsvp.canSubmit}
                className="mt-6 w-full py-4 transition-colors duration-300"
                style={{ fontSize: 15.5, fontWeight: 500, color: WHITE, borderRadius: 2, background: rsvp.canSubmit || rsvp.loading ? PLUM : OFF }}
              >
                {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
              </button>
            </>
          )}
        </div>
      </section>

      {/* ─── WISHES ─── */}
      <section id={S.wishes} className="relative py-20 scroll-mt-4">
        <Head title={t.wishesTitle} />
        <div className="mx-auto max-w-[400px] px-7">
          {wishes.list.length === 0 && (
            <p {...rv("float")} className="-mt-4 text-center" style={{ fontSize: 16, color: MUTED }}>
              {wishes.t.empty}
            </p>
          )}
          {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
            <figure key={m.id} {...rv("float", Math.min(i, 3) * 70)} className="py-6" style={i ? { borderTop: `1px solid ${LINE}` } : undefined}>
              <p className="whitespace-pre-line break-words" style={{ fontSize: 16.5, lineHeight: 1.65, color: INK }}>{m.message}</p>
              <figcaption className="mt-3 flex items-baseline justify-between gap-3">
                <span style={{ ...display, fontWeight: 400, fontSize: 17, color: PLUM }}>{m.sender_name}</span>
                <span className="shrink-0 text-[13px]" style={{ ...nums, color: MUTED }}>{wishes.date(m.created_at)}</span>
              </figcaption>
            </figure>
          ))}
          {wishes.list.length > 4 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="block w-full pt-2 text-center underline underline-offset-4" style={{ ...label, color: PLUM }}>
              {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 4)}
            </button>
          )}
        </div>

        <div {...rv("float")} className="mx-auto mt-8 max-w-[400px] px-7">
          <input
            value={wishes.name}
            onChange={(e) => wishes.setName(e.target.value)}
            placeholder={wishes.t.namePlaceholder}
            aria-label={wishes.t.name}
            className="block w-full py-3 outline-none placeholder:text-[rgba(99,90,110,0.7)]"
            style={field}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={3}
            maxLength={WISH_MAX}
            className="mt-3 block w-full resize-none py-3 outline-none placeholder:text-[rgba(99,90,110,0.7)]"
            style={field}
          />
          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="text-[13.5px]" style={{ ...nums, color: wishes.error ? "#B4232F" : MUTED }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="px-7 py-3 transition-colors duration-300" style={{ fontSize: 15, fontWeight: 500, color: WHITE, borderRadius: 2, background: wishes.canSubmit || wishes.loading ? PLUM : OFF }}>
              {wishes.loading ? wishes.t.sending : wishes.t.send}
            </button>
          </div>
        </div>
      </section>

      {/* ─── FOOTER: aubergine, the butterfly once more ─── */}
      <footer className="relative overflow-hidden px-6 pt-20 pb-28 text-center" style={{ background: PLUM, color: PAPER }}>
        <div {...rv("float")}>
          <Butterfly size={64} color={LILAC} />
        </div>
        <p className="mt-9" style={{ fontSize: 15, color: LILAC }}>{t.withLove}</p>
        <p className="mt-2" style={{ ...display, fontSize: fitFont(inv.organizer ?? heroName, "34px", EM.notoSerifDisplay), lineHeight: 1.2 }}>{inv.organizer ?? heroName}</p>
        <p className="mt-3" style={{ fontSize: 16, color: LILAC }}>{t.footer}</p>
        <FooterNote
          t={t}
          className="mx-auto mt-12 max-w-[340px]"
          theme={{
            color: PAPER,
            muted: LILAC,
            accent: LILAC,
            line: "rgba(198,186,212,0.32)",
            font: SANS,
            display: DISPLAY,
            displayStyle: { fontWeight: 300, fontSize: 26 },
            button: { background: PAPER, color: PLUM, borderRadius: 2 },
          }}
        />
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}

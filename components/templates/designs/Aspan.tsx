"use client";

/**
 * Аспан — қыз ұзату, soft sky. Pale blue sky with drifting clouds (canvas),
 * photos on white mats with soft rounded corners, breeze-and-birds dividers
 * (a dashed gust over a soft line that draws itself, birds gliding in).
 * Alice with Golos Text, Kazakh only. RSVP as cloud pills, wishes (бата) as
 * speech bubbles, a sky dock on top. Small text uses the deeper SKY_TEXT and
 * MUTED blues so it stays readable on the pale sky.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, monthMatrix, pad2, SECTION_IDS as S, WEEK_SHORT } from "../kit/data";
import { useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { LiveCountdown, StaticCss } from "../kit/static";
import { HeroPhoto, softBottom } from "../kit/hero";
import { FooterNote } from "../kit/footer";
import { EM, fitFont } from "../kit/fit";
import { burstConfetti, CanvasFx } from "../kit/canvas";
import { PaymentLock, TopDock } from "../kit/nav";

const SKY = "#EAF4FB";
const SKY_TOP = "#C9E2F5";
const WHITE = "#FFFFFF";
const BLUE = "#6FA8DC";
const SKY_TEXT = "#2B6CB0";
const DEEP = "#1F4E79";
const MUTED = "#486680";
const BLUSH = "#F4D7DE";
const ROSE = "#E58FA4";
const CLOUD_ICON = "M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.8 8.1 4.5 4.5 0 0 1 17.5 18H7Z";
const PHONE_ICON = "M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1l-2.2 2.2Z";

/** Two breeze dividers: a dashed gust over a soft line, with birds. */
const BREEZES = [
  {
    gust: "M-10 38 C 65 14, 130 56, 205 32 C 275 10, 335 48, 405 26",
    line: "M20 46 C 95 26, 165 60, 245 36 C 310 18, 355 44, 400 32",
    birds: [
      { d: "M158 22 Q 165 14 172 22 Q 179 14 186 22", c: "deep", w: 1.8 },
      { d: "M214 16 Q 219 10 224 16 Q 229 10 234 16", c: "sky", w: 1.6 },
      { d: "M254 27 Q 258 22 262 27 Q 266 22 270 27", c: "deep", w: 1.4 },
    ],
  },
  {
    gust: "M-10 34 C 75 54, 145 14, 220 38 C 285 56, 340 18, 405 32",
    line: "M10 26 C 85 44, 160 12, 235 30 C 300 44, 355 20, 400 28",
    birds: [
      { d: "M126 20 Q 132 13 138 20 Q 144 13 150 20", c: "deep", w: 1.7 },
      { d: "M174 26 Q 178 21 182 26 Q 186 21 190 26", c: "sky", w: 1.5 },
    ],
  },
];

const SERIF = "'Alice', 'Cormorant Garamond', Georgia, serif";
const SANS = "'Golos Text', system-ui, sans-serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Alice&family=Golos+Text:wght@400;500;600;700&display=swap');" +
  // breeze divider: the line draws itself, the dashed gust fades in, birds glide in and float
  ".aspan-draw { stroke-dasharray: 1 1.2; stroke-dashoffset: 0; transition: stroke-dashoffset 1.8s cubic-bezier(0.4, 0, 0.2, 1); }" +
  "[data-reveal]:not([data-shown]) .aspan-draw { stroke-dashoffset: 1.1; }" +
  ".aspan-gust { transition: opacity 1.2s ease 300ms; }" +
  "[data-reveal]:not([data-shown]) .aspan-gust { opacity: 0; }" +
  ".aspan-bird { transition: opacity 0.8s ease calc(var(--i) * 180ms + 600ms), translate 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) calc(var(--i) * 180ms + 600ms); }" +
  "[data-reveal]:not([data-shown]) .aspan-bird { opacity: 0; translate: -12px 6px; }" +
  "@keyframes aspan-glide { 50% { translate: 0 -3px; } }" +
  ".aspan-bird > path { animation: aspan-glide 3.6s ease-in-out calc(var(--i) * -1.2s) infinite; }" +
  "@media (prefers-reduced-motion: reduce) { .aspan-draw, .aspan-gust, .aspan-bird { transition: none !important; stroke-dashoffset: 0 !important; opacity: 1 !important; translate: none !important; } .aspan-bird > path { animation: none !important; } }";

const BLOB = "62% 38% 56% 44% / 48% 58% 42% 52%";
const soft: CSSProperties = { background: "rgba(255,255,255,0.82)", boxShadow: "0 24px 50px -28px rgba(31,78,121,0.45)", border: "1px solid rgba(255,255,255,0.9)" };

function Breeze({ k = 0 }: { k?: number }) {
  const b = BREEZES[k];
  return (
    <div {...rv("fade")} data-rv-side="none" aria-hidden className="overflow-hidden py-1">
      <svg viewBox="0 0 390 64" fill="none" className="block h-auto w-full">
        <path d={b.gust} className="aspan-gust" stroke={BLUE} strokeWidth={1.5} strokeLinecap="round" strokeDasharray="4 4" opacity={0.7} />
        <path d={b.line} pathLength={1} className="aspan-draw" stroke={DEEP} strokeWidth={1.2} strokeLinecap="round" opacity={0.35} />
        {b.birds.map((bird, i) => (
          <g key={i} className="aspan-bird" style={{ ["--i" as string]: i } as CSSProperties}>
            <path d={bird.d} stroke={bird.c === "sky" ? BLUE : DEEP} strokeWidth={bird.w} strokeLinecap="round" opacity={i === 2 ? 0.7 : 1} />
          </g>
        ))}
      </svg>
    </div>
  );
}

function Head({ kicker, title }: { kicker?: string; title: string }) {
  return (
    <div className="mb-9 text-center">
      {kicker && (
        <p {...rv("fade")} className="text-[12px] font-semibold uppercase tracking-[0.24em]" style={{ color: SKY_TEXT }}>
          {kicker}
        </p>
      )}
      <RevealWords as="h2" text={title} style={{ fontFamily: SERIF, fontSize: fitFont(title, "38px", EM.alice), lineHeight: 1.1, color: DEEP, marginTop: 8 }} />
    </div>
  );
}

function Sec({ id, children, style }: { id: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <section id={id} className="relative px-5 py-14 scroll-mt-16" style={style}>
      {children}
    </section>
  );
}

function Pill({ href, children, external, filled = true }: { href: string; children: ReactNode; external?: boolean; filled?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[14px] font-semibold transition-transform active:scale-95"
      style={filled ? { background: DEEP, color: WHITE, boxShadow: "0 12px 26px -12px rgba(31,78,121,0.7)" } : { ...soft, color: DEEP }}
    >
      {children}
    </a>
  );
}

export default function Aspan({ wedding }: { wedding: Wedding; defaultLang?: "kk" | "mn" }) {
  const inv = buildInvite(wedding, "kk", "women");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([BLUE, SKY_TOP, WHITE, BLUSH], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const headline = inv.kind === "uzatu" ? inv.brideGenitive : inv.coupleLine;
  const heroName = inv.kind === "uzatu" ? inv.names[0] : inv.coupleLine;

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: SKY, color: DEEP, fontFamily: SANS }}>
      <StaticCss css={FONTS} />
      {inv.locked && <PaymentLock text={t.locked} font={SERIF} />}
      <FloatingMusic src={inv.song} color={DEEP} background="rgba(255,255,255,0.85)" />
      <TopDock items={inv.sections} theme={{ background: "rgba(255,255,255,0.75)", color: MUTED, activeBackground: DEEP, activeColor: WHITE, border: "rgba(255,255,255,0.95)", font: SANS }} />

      {/* ─── HERO ─── */}
      <header id={S.hero} className="relative overflow-hidden pb-12 text-center" style={{ background: `linear-gradient(180deg, ${SKY_TOP} 0%, ${SKY} 100%)` }}>
        <CanvasFx kind="clouds" colors={["#FFFFFF"]} density={1.2} style={softBottom} />
        <HeroPhoto src={inv.mainPhoto} fallback={SKY_TOP} fade fadeHeight={36} />
        <div className="relative -mt-6 px-6">
          <h1 className="relative hero-in" style={{ fontFamily: SERIF, fontSize: fitFont(heroName, "clamp(44px, 13vw, 60px)", EM.alice), lineHeight: 1.02, ["--d" as string]: "250ms" }}>
            {heroName}
          </h1>
          {inv.date && (
            <p className="relative mx-auto mt-6 w-fit rounded-full px-5 py-2 text-[13px] font-semibold tracking-[0.12em] hero-in" style={{ ...soft, ["--d" as string]: "450ms" }}>
              {inv.dateLong}
              {inv.date.time ? ` · ${inv.date.time}` : ""}
            </p>
          )}
        </div>
      </header>

      {/* ─── INVITATION ─── */}
      <Sec id={S.invite}>
        <Head title="Ардақты қонақтар!" />
        <div {...rv("rise")} className="mx-auto max-w-[400px] rounded-[36px] px-6 py-8 text-center" style={soft}>
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} className={i ? "mt-3" : ""} style={{ fontSize: 16.5, lineHeight: 1.75, color: i ? MUTED : DEEP }}>
              {line}
            </p>
          ))}
          {inv.organizer && (
            <div className="mt-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em]" style={{ color: SKY_TEXT }}>{t.hosts}</p>
              <p className="mt-1" style={{ fontFamily: SERIF, fontSize: 26 }}>{inv.organizer}</p>
            </div>
          )}
        </div>
        {inv.extraPhoto && (
          <div {...rv("zoom")} className="mx-auto mt-10 w-[80%] max-w-[320px] overflow-hidden rounded-[34px] p-2" style={{ background: WHITE, boxShadow: "0 24px 50px -26px rgba(31,78,121,0.5)" }}>
            <img src={inv.extraPhoto} alt="" loading="lazy" className="block aspect-[3/4] w-full rounded-[27px] object-cover" />
          </div>
        )}
      </Sec>

      <Breeze k={0} />

      {/* ─── DATE ─── */}
      {inv.date && (
        <Sec id={S.date}>
          <Head kicker={t.date} title={inv.dateLong} />
          <div {...rv("zoom")} className="mx-auto max-w-[380px] rounded-[36px] p-5" style={soft}>
            <div className="flex items-baseline justify-between px-1">
              <span className="capitalize" style={{ fontFamily: SERIF, fontSize: 28 }}>{inv.month}</span>
              <span className="text-[13px] font-semibold capitalize" style={{ color: MUTED }}>{inv.weekday}</span>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-y-1 text-center">
              {WEEK_SHORT.kk.map((d) => (
                <span key={d} className="text-[10.5px] font-semibold uppercase" style={{ color: SKY_TEXT }}>{d}</span>
              ))}
              {monthMatrix(inv.date.year, inv.date.month).map((d, i) => {
                const on = d === inv.date!.day;
                return (
                  <span key={i} className="relative flex h-9 items-center justify-center text-[14px]" style={{ color: on ? WHITE : d ? DEEP : "transparent", fontWeight: on ? 700 : 500 }}>
                    {on && <span className="absolute inset-0.5 deco-breathe" style={{ borderRadius: BLOB, background: DEEP }} />}
                    <span className="relative">{d ?? "·"}</span>
                  </span>
                );
              })}
            </div>
          </div>
          <LiveCountdown date={inv.date?.date}>
            {(cd) => cd && cd.state !== "past" && (
            <div {...rv("rise", 100)} className="mt-8 text-center tabular-nums">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em]" style={{ color: MUTED }}>{cd.state === "today" ? t.today : t.countdown}</p>
              {cd.state === "before" && (
                <div className="mx-auto mt-4 grid max-w-[360px] grid-cols-4 gap-2">
                  {cd.parts.map((v, i) => (
                    <div key={i} className="rounded-[24px] py-4" style={soft}>
                      <p style={{ fontFamily: SERIF, fontSize: 28, lineHeight: 1 }}>{i ? pad2(v) : v}</p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.1em]" style={{ color: SKY_TEXT }}>{t.unitsShort[i]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}
          </LiveCountdown>
        </Sec>
      )}

      {/* ─── PROGRAM ─── */}
      {inv.has.program && (
        <Sec id={S.program}>
          <Head kicker={t.program} title={t.programFull} />
          <ol className="relative mx-auto max-w-[360px]">
            <span className="absolute left-[27px] top-4 bottom-4 border-l-2 border-dashed" style={{ borderColor: BLUE }} />
            {inv.program.map((p, i) => (
              <li key={i} {...rv("rise", i * 90)} className="relative flex items-center gap-4 py-2.5">
                <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-[13px] font-bold" style={{ background: i % 2 ? WHITE : DEEP, color: i % 2 ? DEEP : WHITE, boxShadow: "0 10px 20px -12px rgba(31,78,121,0.6)" }}>
                  {p.time || "•"}
                </span>
                <span className="flex-1 rounded-[22px] px-4 py-3.5 text-[15.5px] font-medium" style={soft}>{p.title}</span>
              </li>
            ))}
          </ol>
        </Sec>
      )}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <Sec id={S.venue} style={{ background: `linear-gradient(180deg, ${SKY} 0%, ${SKY_TOP} 100%)` }}>
          <Head kicker={t.venue} title={inv.venueName ?? t.venueFull} />
          {inv.venuePhoto && (
            <div {...rv("zoom")} className="mx-auto w-[84%] max-w-[340px] overflow-hidden p-2" style={{ borderRadius: 40, background: WHITE }}>
              <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[4/3] w-full rounded-[32px] object-cover" />
            </div>
          )}
          {inv.venueAddress && <p {...rv("fade")} className="mt-6 text-center text-[16px]" style={{ color: MUTED }}>{inv.venueAddress}</p>}
          {inv.location.mapsUrl && (
            <div className="mt-7 text-center">
              <Pill href={inv.location.mapsUrl} external>{t.route} →</Pill>
            </div>
          )}
        </Sec>
      )}

      <Breeze k={1} />

      {/* ─── GALLERY ─── */}
      {inv.has.gallery && (
        <Sec id={S.gallery}>
          <Head kicker={t.gallery} title={t.galleryTitle} />
          <div className="grid grid-cols-2 gap-3">
            {inv.gallery.map((src, i) => (
              <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (i % 2) * 100)} className={`block overflow-hidden rounded-[28px] p-1.5 ${i % 2 ? "mt-6" : ""}`} style={{ background: WHITE, boxShadow: "0 18px 36px -26px rgba(31,78,121,0.5)" }}>
                <img src={src} alt="" loading="lazy" className="block aspect-[4/5] w-full rounded-[22px] object-cover" />
              </button>
            ))}
          </div>
        </Sec>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <Sec id={S.info}>
          <Head kicker={t.info} title={t.infoTitle} />
          <div className="mx-auto max-w-[400px] space-y-3">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("rise", i * 80)} className="rounded-[28px] px-5 py-4" style={soft}>
                <p className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.2em]" style={{ color: SKY_TEXT }}>
                  <svg aria-hidden viewBox="0 0 24 24" width={17} height={17} fill={BLUE}><path d={CLOUD_ICON} /></svg>
                  {it.title}
                </p>
                <p className="mt-1 text-[15.5px] leading-relaxed">{it.text}</p>
              </div>
            ))}
          </div>
          {inv.tel && (
            <div className="mt-7 text-center">
              <Pill href={inv.tel}>
                <svg aria-hidden viewBox="0 0 24 24" width={17} height={17} fill="currentColor"><path d={PHONE_ICON} /></svg>
                {t.call} · {inv.phone}
              </Pill>
            </div>
          )}
        </Sec>
      )}

      {/* ─── RSVP: cloud pills ─── */}
      <Sec id={S.rsvp} style={{ background: `linear-gradient(180deg, ${SKY} 0%, ${SKY_TOP} 100%)` }}>
        <Head kicker={t.rsvp} title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("rise")} className="mx-auto max-w-[400px] rounded-[40px] p-6" style={soft}>
          {rsvp.done ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-16 w-20 items-center justify-center text-2xl text-white" style={{ borderRadius: BLOB, background: DEEP }}>✓</div>
              <p className="mt-4" style={{ fontFamily: SERIF, fontSize: 36 }}>{rsvp.t.thanks}</p>
              <p className="mt-1" style={{ color: MUTED }}>{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-5 text-[13px] font-semibold underline" style={{ color: SKY_TEXT }}>{rsvp.t.another}</button>
            </div>
          ) : (
            <>
              <p className="text-center text-[14.5px]" style={{ color: MUTED }}>{t.rsvpHint}</p>
              <input
                value={rsvp.name}
                onChange={(e) => rsvp.setName(e.target.value)}
                placeholder={rsvp.t.namePlaceholder}
                aria-label={rsvp.t.name}
                className="mt-6 w-full rounded-full px-5 py-4 text-[16px] outline-none"
                style={{ background: SKY, color: DEEP }}
              />
              <p className="mt-6 text-center text-[11.5px] font-semibold uppercase tracking-[0.2em]" style={{ color: SKY_TEXT }}>{rsvp.t.question}</p>
              <div role="radiogroup" className="mt-3 flex flex-col gap-2.5">
                {rsvp.t.options.map((o) => {
                  const on = rsvp.status === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => rsvp.setStatus(o.value)}
                      className="flex items-center justify-between px-6 py-4 text-left transition-all"
                      style={{ borderRadius: BLOB, background: on ? DEEP : SKY, color: on ? WHITE : DEEP, transform: on ? "scale(1.02)" : "none" }}
                    >
                      <span className="text-[15.5px] font-semibold">{o.label}</span>
                      <span className="text-[12px] opacity-75">{o.desc}</span>
                    </button>
                  );
                })}
              </div>
              {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-600">{rsvp.error}</p>}
              <button
                type="button"
                onClick={rsvp.submit}
                disabled={!rsvp.canSubmit}
                className="mt-6 w-full rounded-full py-4 text-[15px] font-bold transition disabled:opacity-40"
                style={{ background: DEEP, color: WHITE, boxShadow: "0 14px 26px -12px rgba(31,78,121,0.7)" }}
              >
                {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
              </button>
            </>
          )}
        </div>
      </Sec>

      {/* ─── WISHES: speech bubbles ─── */}
      <Sec id={S.wishes}>
        <Head kicker={t.wishes} title={t.wishesTitle} />
        <div className="mx-auto max-w-[420px] space-y-4">
          {wishes.list.length === 0 && <p className="text-center" style={{ fontFamily: SERIF, fontSize: 20, color: MUTED }}>{wishes.t.empty}</p>}
          {(showAll ? wishes.list : wishes.list.slice(0, 5)).map((m, i) => (
            <figure key={m.id} className={`relative max-w-[88%] ${i % 2 ? "ml-auto" : ""}`}>
              <div className="rounded-[26px] px-5 py-4" style={{ ...soft, background: i % 2 ? WHITE : "rgba(255,255,255,0.7)" }}>
                <p className="whitespace-pre-line break-words text-[15px] leading-relaxed">{m.message}</p>
              </div>
              <span className={`absolute -bottom-2 h-5 w-5 rotate-45 ${i % 2 ? "right-8" : "left-8"}`} style={{ background: i % 2 ? WHITE : "rgba(255,255,255,0.7)" }} />
              <figcaption className={`mt-3 px-3 text-[12.5px] font-semibold ${i % 2 ? "text-right" : ""}`} style={{ color: DEEP }}>
                {m.sender_name} <span className="font-normal" style={{ color: MUTED }}>· {wishes.date(m.created_at)}</span>
              </figcaption>
            </figure>
          ))}
          {wishes.list.length > 5 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="mx-auto block text-[13px] font-semibold underline" style={{ color: SKY_TEXT }}>
              {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 5)}
            </button>
          )}
        </div>
        <div {...rv("rise")} className="mx-auto mt-10 max-w-[420px] rounded-[32px] p-5" style={soft}>
          <input
            value={wishes.name}
            onChange={(e) => wishes.setName(e.target.value)}
            placeholder={wishes.t.namePlaceholder}
            aria-label={wishes.t.name}
            className="w-full rounded-full px-5 py-3 text-[15px] outline-none"
            style={{ background: SKY }}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={3}
            maxLength={WISH_MAX}
            className="mt-3 w-full resize-none rounded-[22px] px-5 py-3 text-[15px] outline-none"
            style={{ background: SKY }}
          />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[12px] tabular-nums" style={{ color: wishes.error ? "#b91c1c" : SKY_TEXT }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-6 py-3 text-[14px] font-bold disabled:opacity-40" style={{ background: DEEP, color: WHITE }}>
              {wishes.loading ? wishes.t.sending : wishes.t.send}
            </button>
          </div>
        </div>
      </Sec>

      {/* ─── FOOTER ─── */}
      <footer className="relative overflow-hidden px-6 pt-14 pb-28 text-center" style={{ background: `linear-gradient(180deg, ${SKY} 0%, ${SKY_TOP} 100%)` }}>
        <CanvasFx kind="clouds" colors={["#FFFFFF"]} density={0.8} />
        <div className="relative">
          <p className="text-[12px] font-semibold uppercase tracking-[0.3em]" style={{ color: SKY_TEXT }}>{t.withLove}</p>
          <p className="mt-2" style={{ fontFamily: SERIF, fontSize: 38, lineHeight: 1.1 }}>{t.footer}</p>
          <p className="mt-2" style={{ fontFamily: SERIF, fontSize: 22, color: MUTED }}>{inv.organizer ?? headline}</p>
          <div className="mx-auto mt-10 max-w-[340px] rounded-[32px] px-5 pt-2 pb-7" style={soft}>
            <FooterNote
              t={t}
              className="mt-5"
              theme={{ color: DEEP, muted: MUTED, accent: ROSE, line: SKY_TOP, font: SANS, display: SERIF, displayStyle: { fontSize: 28 }, button: { background: DEEP, color: WHITE } }}
            />
          </div>
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}

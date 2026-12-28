"use client";

/**
 * Қызғалдақ — қыз ұзату, bright and warm like the steppe in spring. Peach
 * paper, tulip red and coral, a deep berry ink. Fine pen flourishes mark
 * the headings, one with a small tulip closes the hero and opens the footer;
 * coral petals drift down. The
 * bride's name in heavy Alegreya italic with Montserrat for the body.
 * Kazakh only.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, pad2, SECTION_IDS as S } from "../kit/data";
import { useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { LiveCountdown, StaticCss } from "../kit/static";
import { HeroPhoto, softBottom } from "../kit/hero";
import { FooterNote } from "../kit/footer";
import { EM, fitFont } from "../kit/fit";
import { burstConfetti, CanvasFx } from "../kit/canvas";
import { Flourish, FLOURISH_CSS, type FlourishKind } from "../kit/flourish";
import { PaymentLock, TopDock } from "../kit/nav";
import { Stagger } from "../kit/gallery";

const PEACH = "#FFF4EE";
const PEACH_DEEP = "#FFE6DB";
const WHITE = "#FFFFFF";
const TULIP = "#C93A55";
const CORAL = "#F29C8F";
const BERRY = "#7A1F3D";
const BERRY_DEEP = "#561429";
const INK = "#3B1F27";
const MUTED = "#80596A";
const LINE = "rgba(201,58,85,0.22)";
const OFF = "#E6C9C4";
const NIGHT_TEXT = "#FFF1EA";

const DISPLAY = "'Alegreya', Georgia, serif";
const SANS = "'Montserrat', system-ui, sans-serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@1,700;1,800&family=Montserrat:wght@400;500;600;700&display=swap');" + FLOURISH_CSS;

const nums: CSSProperties = { fontVariantNumeric: "lining-nums tabular-nums" };
const caps: CSSProperties = { fontFamily: SANS, fontSize: 10.5, fontWeight: 600, letterSpacing: "0.26em", textTransform: "uppercase" };
const display: CSSProperties = { fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 800 };
const PHONE_ICON = "M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1l-2.2 2.2Z";

function Head({ kicker, title, light = false, ornament }: { kicker?: string; title: string; light?: boolean; ornament?: FlourishKind }) {
  return (
    <div className="mb-10 px-6 text-center">
      {ornament && (
        <div {...rv("fade")} data-rv-side="none">
          <Flourish kind={ornament} color={light ? CORAL : TULIP} className="w-[82%] max-w-[270px]" />
        </div>
      )}
      {kicker && <p {...rv("fade", 80)} className="mt-5" style={{ ...caps, color: light ? CORAL : TULIP }}>{kicker}</p>}
      <RevealWords as="h2" text={title} style={{ ...display, fontSize: fitFont(title, "clamp(32px, 9vw, 40px)", EM.alegreyaItalicBold), lineHeight: 1.08, color: light ? NIGHT_TEXT : BERRY, marginTop: 8 }} />
    </div>
  );
}

function Button({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 transition-transform active:scale-[0.97]"
      style={{ ...caps, fontSize: 11.5, color: WHITE, background: TULIP, boxShadow: "0 14px 28px -14px rgba(201,58,85,0.85)" }}
    >
      {children}
    </a>
  );
}

const field: CSSProperties = { fontFamily: SANS, fontSize: 16, color: INK, background: WHITE, border: `1px solid ${LINE}` };

export default function Qyzgaldaq({ wedding }: { wedding: Wedding; defaultLang?: "kk" | "mn" }) {
  const inv = buildInvite(wedding, "kk", "women");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([TULIP, CORAL, "#F8B6C1", "#A3C493", WHITE], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const heroName = inv.kind === "uzatu" ? inv.names[0] : inv.coupleLine;
  const petals = ["#F29C8F", "#F7B2BE", "#E85D75", "#FFD3C2"];

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: PEACH, color: INK, fontFamily: SANS }}>
      <StaticCss css={FONTS} />
      {inv.locked && <PaymentLock text={t.locked} font={DISPLAY} />}
      <FloatingMusic src={inv.song} color={WHITE} background={TULIP} />
      <TopDock items={inv.sections} theme={{ background: "rgba(255,255,255,0.82)", color: MUTED, activeBackground: TULIP, activeColor: WHITE, border: "rgba(255,255,255,0.95)", font: SANS, shadow: "0 10px 26px -16px rgba(122,31,61,0.55)" }} />

      {/* ─── HERO: big photo, a tulip flourish under the name ─── */}
      <header id={S.hero} className="relative overflow-hidden text-center" style={{ background: `linear-gradient(180deg, ${PEACH_DEEP} 0%, ${PEACH} 100%)` }}>
        <CanvasFx kind="petals" colors={petals} density={0.7} style={softBottom} />
        <HeroPhoto src={inv.mainPhoto} fallback={PEACH_DEEP} fade fadeHeight={36} />
        <div className="relative -mt-8 px-6">
          <h1 className="hero-in" style={{ ...display, fontSize: fitFont(heroName, "clamp(56px, 17vw, 82px)", EM.alegreyaItalicBold), lineHeight: 1, color: BERRY, ["--d" as string]: "250ms" }}>
            {heroName}
          </h1>
          {inv.date && (
            <p className="mt-5 flex items-center justify-center gap-3 hero-in" style={{ ...caps, ...nums, fontSize: 12.5, color: TULIP, ["--d" as string]: "500ms" }}>
              <span className="h-px w-8" style={{ background: CORAL }} />
              {inv.dots}
              {inv.date.time ? ` · ${inv.date.time}` : ""}
              <span className="h-px w-8" style={{ background: CORAL }} />
            </p>
          )}
        </div>
        <div className="relative mt-7 pb-4 hero-in" style={{ ["--d" as string]: "700ms" }}>
          <Flourish kind="tulip" color={TULIP} />
        </div>
      </header>

      {/* ─── INVITATION ─── */}
      <section id={S.invite} className={`relative pt-12 scroll-mt-20 ${inv.extraPhoto ? "pb-4" : "pb-14"}`}>
        <Head title="Құрметті қонақтар!" />
        <div {...rv("blur")} className="mx-auto max-w-[400px] px-7 text-center">
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} className={i ? "mt-3" : ""} style={{ fontSize: 16, lineHeight: 1.85, fontWeight: i ? 400 : 500, color: i ? MUTED : INK }}>
              {line}
            </p>
          ))}
          {inv.organizer && (
            <div className="mt-9">
              <p style={{ ...caps, color: TULIP }}>{t.hosts}</p>
              <p className="mt-2" style={{ ...display, fontSize: fitFont(inv.organizer, "30px", EM.alegreyaItalicBold, 56), lineHeight: 1.15, color: BERRY }}>{inv.organizer}</p>
            </div>
          )}
        </div>
        {inv.extraPhoto && (
          <div {...rv("zoom")} className="mt-12 px-5">
            <img src={inv.extraPhoto} alt="" loading="lazy" className="block aspect-[4/5] w-full rounded-[24px] object-cover" style={{ boxShadow: "0 26px 50px -30px rgba(122,31,61,0.55)" }} />
          </div>
        )}
      </section>

      {/* ─── DATE: a berry band ─── */}
      {inv.date && (
        <section id={S.date} className="relative mt-6 overflow-hidden py-16 scroll-mt-20" style={{ background: `linear-gradient(180deg, ${BERRY} 0%, ${BERRY_DEEP} 100%)`, color: NIGHT_TEXT }}>
          <CanvasFx kind="petals" colors={["#F7B2BE", "#F29C8F", "#FFD3C2"]} density={0.5} />
          <div className="relative">
            <Head kicker={t.date} title={t.save} light ornament="wings" />
            <div {...rv("zoom")} className="px-6 text-center">
              <p style={{ ...caps, fontSize: 12.5, color: CORAL }}>{inv.month}</p>
              <p style={{ ...display, ...nums, fontSize: 132, lineHeight: 1, color: NIGHT_TEXT }}>{inv.date.day}</p>
              <p className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1" style={{ ...caps, ...nums, fontSize: 11.5, color: "rgba(255,241,234,0.8)" }}>
                <span>{inv.weekday}</span>
                <span style={{ color: CORAL }}>·</span>
                <span>{inv.date.year}</span>
                {inv.date.time && (
                  <>
                    <span style={{ color: CORAL }}>·</span>
                    <span style={{ color: NIGHT_TEXT }}>{inv.date.time}</span>
                  </>
                )}
              </p>
            </div>
            <LiveCountdown date={inv.date?.date}>
              {(cd) => cd && cd.state !== "past" && (
                <div {...rv("rise", 100)} className="mt-10 px-5 text-center">
                  <p style={{ ...caps, color: CORAL }}>{cd.state === "today" ? t.today : t.countdown}</p>
                  {cd.state === "before" && (
                    <div className="mx-auto mt-5 grid max-w-[360px] grid-cols-4 gap-2.5">
                      {cd.parts.map((v, i) => (
                        <div key={i} className="flex flex-col items-center gap-1 rounded-[18px] py-4" style={{ background: "rgba(255,241,234,0.08)", border: "1px solid rgba(255,241,234,0.2)" }}>
                          <span style={{ ...display, ...nums, fontSize: 34, lineHeight: 1, color: NIGHT_TEXT }}>{i ? pad2(v) : v}</span>
                          <span style={{ ...caps, fontSize: 8.5, letterSpacing: "0.12em", color: "rgba(255,241,234,0.7)" }}>{t.unitsShort[i]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </LiveCountdown>
          </div>
        </section>
      )}

      {/* ─── PROGRAM: times along a thin line ─── */}
      {inv.has.program && (
        <section id={S.program} className="relative py-14 scroll-mt-20">
          <Head kicker={t.program} title={t.programFull} ornament="swirl" />
          <div className="relative mx-auto max-w-[390px] px-5">
            <span aria-hidden className="absolute top-5 bottom-5 w-px" style={{ left: "calc(20px + 74px + 17.5px)", background: CORAL }} />
            {inv.program.map((p, i) => (
              <div key={i} {...rv("rise", i * 80)} className="relative grid grid-cols-[74px_36px_1fr] items-center py-3.5">
                <span className="text-right" style={{ ...display, ...nums, fontSize: 23, color: TULIP }}>{p.time || "—"}</span>
                <span className="flex justify-center">
                  <span className="relative block h-2.5 w-2.5 rounded-full" style={{ background: TULIP, boxShadow: `0 0 0 5px ${PEACH}` }} />
                </span>
                <span className="pl-1 text-[15.5px] font-medium leading-snug" style={{ color: INK }}>{p.title}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <section id={S.venue} className="relative py-14 scroll-mt-20" style={{ background: `linear-gradient(180deg, ${PEACH} 0%, ${PEACH_DEEP} 50%, ${PEACH} 100%)` }}>
          <Head kicker={t.venue} title={inv.venueName ?? t.venueFull} ornament="knot" />
          {inv.venuePhoto && (
            <div {...rv("fade")} className="px-5">
              <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[4/3] w-full rounded-[24px] object-cover" style={{ boxShadow: "0 26px 50px -30px rgba(122,31,61,0.55)" }} />
            </div>
          )}
          {inv.venueAddress && <p {...rv("fade")} className="mt-8 px-8 text-center text-[15.5px] font-medium leading-relaxed" style={{ color: MUTED }}>{inv.venueAddress}</p>}
          {inv.location.mapsUrl && (
            <div className="mt-8 text-center">
              <Button href={inv.location.mapsUrl} external>{t.route} →</Button>
            </div>
          )}
        </section>
      )}

      {/* ─── GALLERY ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="relative py-14 scroll-mt-20">
          <Head kicker={t.gallery} title={t.galleryTitle} ornament="wings" />
          <Stagger photos={inv.gallery} onOpen={setView} />
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="relative py-14 scroll-mt-20">
          <Head kicker={t.info} title={t.infoTitle} ornament="swirl" />
          <div className="mx-auto max-w-[400px] space-y-3 px-5">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("rise", i * 80)} className="rounded-[20px] px-5 py-5" style={{ background: WHITE, boxShadow: "0 16px 32px -26px rgba(122,31,61,0.5)" }}>
                <div className="min-w-0">
                  <p style={{ ...caps, color: TULIP }}>{it.title}</p>
                  <p className="mt-1.5 text-[15px] leading-relaxed" style={{ color: INK }}>{it.text}</p>
                </div>
              </div>
            ))}
          </div>
          {inv.tel && (
            <div className="mt-8 text-center">
              <Button href={inv.tel}>
                <svg aria-hidden viewBox="0 0 24 24" width={15} height={15} fill="currentColor"><path d={PHONE_ICON} /></svg>
                {inv.phone}
              </Button>
            </div>
          )}
        </section>
      )}

      {/* ─── RSVP ─── */}
      <section id={S.rsvp} className="relative py-16 scroll-mt-20" style={{ background: `linear-gradient(180deg, ${PEACH} 0%, ${PEACH_DEEP} 50%, ${PEACH} 100%)` }}>
        <Head kicker={t.rsvp} title={t.rsvpTitle} ornament="knot" />
        <div ref={rsvpBox} {...rv("rise")} className="px-5">
          <div className="mx-auto max-w-[400px] rounded-[26px] px-6 py-8" style={{ background: WHITE, boxShadow: "0 28px 56px -34px rgba(122,31,61,0.55)" }}>
            {rsvp.done ? (
              <div className="py-2 text-center">
                <Flourish kind="tulip" color={TULIP} />
                <p className="mt-4" style={{ ...display, fontSize: 40, lineHeight: 1.1, color: BERRY }}>{rsvp.t.thanks}</p>
                <p className="mt-2" style={{ color: MUTED }}>{rsvp.t.received}</p>
                <button type="button" onClick={rsvp.again} className="mt-5" style={{ ...caps, color: TULIP }}>{rsvp.t.another}</button>
              </div>
            ) : (
              <>
                <p className="text-center text-[14.5px] leading-relaxed" style={{ color: MUTED }}>{t.rsvpHint}</p>
                <label className="mt-7 block" style={{ ...caps, color: TULIP }}>
                  {rsvp.t.name}
                  <input
                    value={rsvp.name}
                    onChange={(e) => rsvp.setName(e.target.value)}
                    placeholder={rsvp.t.namePlaceholder}
                    className="mt-2 block w-full rounded-2xl px-4 py-3.5 outline-none placeholder:text-[rgba(128,89,106,0.55)]"
                    style={{ ...field, fontWeight: 500, letterSpacing: 0, textTransform: "none" }}
                  />
                </label>
                <p className="mt-7 text-center" style={{ ...caps, color: TULIP }}>{rsvp.t.question}</p>
                <div role="radiogroup" className="mt-4 grid grid-cols-3 gap-2">
                  {rsvp.t.options.map((o) => {
                    const on = rsvp.status === o.value;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => rsvp.setStatus(o.value)}
                        className="flex min-h-[56px] items-center justify-center rounded-2xl px-1.5 py-2.5 text-center transition-all duration-300"
                        style={{ background: on ? TULIP : PEACH, color: on ? WHITE : INK, boxShadow: on ? "0 12px 22px -12px rgba(201,58,85,0.9)" : undefined }}
                      >
                        <span className="block text-[12.5px] font-semibold leading-tight">{o.label}</span>
                      </button>
                    );
                  })}
                </div>
                {rsvp.status && <p className="mt-3 text-center text-[14.5px]" style={{ color: BERRY }}>{rsvp.t.options.find((o) => o.value === rsvp.status)?.desc}</p>}
                {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-700">{rsvp.error}</p>}
                <button
                  type="button"
                  onClick={rsvp.submit}
                  disabled={!rsvp.canSubmit}
                  className="mt-7 w-full rounded-full py-4 transition-colors duration-300"
                  style={{ ...caps, fontSize: 12, color: WHITE, background: rsvp.canSubmit || rsvp.loading ? BERRY : OFF }}
                >
                  {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ─── WISHES ─── */}
      <section id={S.wishes} className="relative py-14 scroll-mt-20">
        <Head kicker="Бата-тілек" title={t.wishesTitle} ornament="wings" />
        <div className="mx-auto max-w-[400px] space-y-3 px-5">
          {wishes.list.length === 0 && (
            <p {...rv("fade")} className="rounded-[20px] px-6 py-7 text-center" style={{ fontSize: 15.5, color: MUTED, background: PEACH_DEEP }}>
              {wishes.t.empty}
            </p>
          )}
          {(showAll ? wishes.list : wishes.list.slice(0, 4)).map((m, i) => (
            <figure key={m.id} {...rv("rise", Math.min(i, 3) * 70)} className="relative rounded-[20px] px-5 pt-5 pb-4" style={{ background: WHITE, boxShadow: "0 16px 32px -26px rgba(122,31,61,0.5)" }}>
              <p className="relative whitespace-pre-line break-words text-[15px] leading-relaxed" style={{ color: INK }}>{m.message}</p>
              <figcaption className="mt-3 flex items-center justify-between gap-3 text-[12.5px]">
                <span style={{ ...display, fontSize: 17, color: BERRY }}>{m.sender_name}</span>
                <span className="shrink-0" style={{ color: MUTED }}>{wishes.date(m.created_at)}</span>
              </figcaption>
            </figure>
          ))}
          {wishes.list.length > 4 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="block w-full pt-2 text-center text-[13px] font-semibold underline underline-offset-4" style={{ color: BERRY }}>
              {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 4)}
            </button>
          )}
        </div>

        <div {...rv("rise")} className="mx-auto mt-10 max-w-[400px] px-5">
          <input
            value={wishes.name}
            onChange={(e) => wishes.setName(e.target.value)}
            placeholder={wishes.t.namePlaceholder}
            aria-label={wishes.t.name}
            className="w-full rounded-2xl px-4 py-3.5 outline-none placeholder:text-[rgba(128,89,106,0.6)]"
            style={field}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={3}
            maxLength={WISH_MAX}
            className="mt-2.5 w-full resize-none rounded-2xl px-4 py-3.5 outline-none placeholder:text-[rgba(128,89,106,0.6)]"
            style={field}
          />
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-[12px]" style={{ color: wishes.error ? "#B4232F" : TULIP }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="rounded-full px-7 py-3 transition-colors duration-300" style={{ ...caps, fontSize: 11.5, color: WHITE, background: wishes.canSubmit || wishes.loading ? TULIP : OFF }}>
              {wishes.loading ? wishes.t.sending : wishes.t.send}
            </button>
          </div>
        </div>
      </section>

      {/* ─── FOOTER: berry dusk, the tulip once more ─── */}
      <footer className="relative overflow-hidden text-center" style={{ background: `linear-gradient(180deg, ${BERRY} 0%, ${BERRY_DEEP} 100%)`, color: NIGHT_TEXT }}>
        <CanvasFx kind="petals" colors={["#F7B2BE", "#F29C8F", "#FFD3C2"]} density={0.5} />
        <div className="relative px-6 pt-16 pb-28">
          <div {...rv("float")} className="mb-6">
            <Flourish kind="tulip" color={CORAL} />
          </div>
          <p {...rv("fade")} style={{ ...caps, color: CORAL }}>{t.withLove}</p>
          <p className="mt-3" style={{ ...display, fontSize: fitFont(inv.organizer ?? heroName, "38px", EM.alegreyaItalicBold), lineHeight: 1.1, color: NIGHT_TEXT }}>{inv.organizer ?? heroName}</p>
          <p className="mt-2 text-[15.5px]" style={{ color: "rgba(255,241,234,0.75)" }}>{t.footer}</p>
          <FooterNote
            t={t}
            className="mx-auto mt-10 max-w-[340px]"
            theme={{
              color: NIGHT_TEXT,
              muted: "rgba(255,241,234,0.66)",
              accent: CORAL,
              line: "rgba(242,156,143,0.32)",
              font: SANS,
              display: DISPLAY,
              displayStyle: { fontStyle: "italic", fontWeight: 800, fontSize: 28, color: "#FFD3C2" },
              button: { background: CORAL, color: BERRY_DEEP, borderRadius: 999 },
            }}
          />
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}

"use client";

/**
 * Polaroid — a warm scrapbook. Kraft paper with grain, taped polaroids,
 * notebook paper, sticky notes and a tear-off calendar. Caveat handwriting
 * with Lora and Shantell Sans. Paper confetti and hand-drawn scribbles are
 * canvas; RSVP is a ticked checklist, wishes a sticky-note wall, and the
 * footer menu is a row of notebook tabs.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv } from "../motion";
import { buildInvite, goTo, pad2, SECTION_IDS as S, type Lang } from "../kit/data";
import { useCountdown, useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { burstConfetti, CanvasDivider, CanvasFx, grainUrl, useTexture } from "../kit/canvas";
import { LangSwitch, PaymentLock } from "../kit/nav";

const KRAFT = "#EFE6D8";
const PAPER = "#FBF7F0";
const INK = "#2B2622";
const MUTED = "#6E6259";
const RED = "#C8553D";
const TAPES = ["rgba(233,196,106,0.78)", "rgba(183,201,168,0.85)", "rgba(227,155,123,0.78)", "rgba(173,196,230,0.8)"];
const NOTES = ["#FFF1A8", "#FFD6C9", "#D8ECD3", "#DDE6F6"];

const HAND = "'Caveat', cursive";
const SERIF = "'Lora', Georgia, serif";
const NOTE = "'Shantell Sans', 'Caveat', cursive";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=Shantell+Sans:wght@400;500;600&display=swap');";

const HELLO = { kk: "Біз үйленеміз!", mn: "Бид гэрлэнэ!" };

function Tape({ i = 0, style }: { i?: number; style?: CSSProperties }) {
  return <span aria-hidden className="absolute z-10 h-6 w-24" style={{ background: TAPES[i % TAPES.length], boxShadow: "0 1px 2px rgba(0,0,0,0.08)", ...style }} />;
}

function Polaroid({ src, caption, rotate = 0, tape = 0, onClick, aspect = "aspect-square" }: { src: string | null; caption?: ReactNode; rotate?: number; tape?: number; onClick?: () => void; aspect?: string }) {
  const body = (
    <>
      <Tape i={tape} style={{ top: -10, left: "50%", transform: `translateX(-50%) rotate(${tape % 2 ? 4 : -4}deg)` }} />
      {src ? <img src={src} alt="" loading="lazy" className={`block w-full object-cover ${aspect}`} /> : <div className={`w-full ${aspect}`} style={{ background: KRAFT }} />}
      {caption && (
        <span className="block pt-2 text-center" style={{ fontFamily: HAND, fontSize: 22, color: INK }}>
          {caption}
        </span>
      )}
    </>
  );
  const style: CSSProperties = { background: "#fff", padding: "10px 10px 14px", boxShadow: "0 10px 24px -10px rgba(60,40,20,0.35)", transform: `rotate(${rotate}deg)` };
  return onClick ? (
    <button type="button" onClick={onClick} className="relative block w-full text-left" style={style}>
      {body}
    </button>
  ) : (
    <div className="relative" style={style}>
      {body}
    </div>
  );
}

function Title({ children, kicker }: { children: ReactNode; kicker?: string }) {
  return (
    <div className="mb-8 text-center">
      {kicker && (
        <p {...rv("fade")} className="text-[12px] font-semibold uppercase tracking-[0.28em]" style={{ color: MUTED, fontFamily: SERIF }}>
          {kicker}
        </p>
      )}
      <h2 {...rv("zoom")} style={{ fontFamily: HAND, fontWeight: 700, fontSize: 46, lineHeight: 1, color: INK, marginTop: 4 }}>
        {children}
      </h2>
    </div>
  );
}

const lined: CSSProperties = {
  background: `linear-gradient(90deg, transparent 38px, rgba(200,85,61,0.45) 38px, rgba(200,85,61,0.45) 39.5px, transparent 39.5px), repeating-linear-gradient(${PAPER} 0 31px, rgba(80,120,170,0.25) 31px 32px)`,
  boxShadow: "0 14px 30px -14px rgba(60,40,20,0.4)",
};

export default function PolaroidTemplate({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  const [lang, setLang] = useState<Lang>(defaultLang);
  const inv = buildInvite(wedding, lang, "jasjubailar");
  const t = inv.t;
  const grain = useTexture(() => grainUrl(0.09, "#5a3c1e"), []);
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti(["#E9C46A", "#E39B7B", "#B7C9A8", "#ADC4E6", RED], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const cd = useCountdown(inv.date?.date);
  const bg: CSSProperties = { background: KRAFT, backgroundImage: grain ? `url(${grain})` : undefined };

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ ...bg, color: INK, fontFamily: SERIF }}>
      <style dangerouslySetInnerHTML={{ __html: FONTS }} />
      {inv.locked && <PaymentLock text={t.locked} font={HAND} />}
      <FloatingMusic src={inv.song} color={INK} background="rgba(251,247,240,0.92)" />

      {/* ─── HERO ─── */}
      <header id={S.hero} className="relative min-h-[100svh] overflow-hidden px-6 pt-5 pb-12">
        <CanvasFx kind="confetti" colors={["#E9C46A", "#E39B7B", "#B7C9A8", "#ADC4E6"]} density={0.8} />
        <div className="relative flex items-center justify-between hero-in">
          <span style={{ fontFamily: HAND, fontSize: 26, fontWeight: 700 }}>{inv.initials}</span>
          <LangSwitch lang={lang} onChange={setLang} color={INK} activeColor={PAPER} activeBackground={INK} border="rgba(43,38,34,0.25)" font={SERIF} />
        </div>

        <p className="relative mt-6 text-center hero-in" style={{ fontFamily: HAND, fontSize: 34, color: RED, ["--d" as string]: "150ms" }}>
          {inv.kind === "uzatu" ? t.eyebrow : HELLO[inv.lang]}
        </p>

        <div className="relative mx-auto mt-4 w-[82%] max-w-[330px] hero-in" style={{ ["--d" as string]: "300ms" }}>
          <Polaroid
            src={inv.mainPhoto}
            rotate={-3}
            tape={0}
            aspect="aspect-[4/5]"
            caption={
              <span className="block" style={{ fontSize: inv.coupleLine.length > 16 ? 26 : 30, fontWeight: 700, lineHeight: 1.15 }}>
                {inv.names.map((n, i) => (
                  <span key={i} className="inline-block">
                    {i > 0 && <>&nbsp;&amp;&nbsp;</>}
                    {n}
                  </span>
                ))}
              </span>
            }
          />
          {inv.date && (
            <div
              className="absolute -right-6 -top-8 z-20 flex h-28 w-28 flex-col items-center justify-center rounded-full text-center deco-sway"
              style={{ background: "rgba(251,247,240,0.95)", border: `2px dashed ${RED}`, color: RED, transform: "rotate(12deg)", boxShadow: "0 6px 16px -6px rgba(0,0,0,0.3)" }}
            >
              <span className="text-[9.5px] font-bold uppercase tracking-[0.2em]">{t.save}</span>
              <span style={{ fontFamily: HAND, fontSize: 30, fontWeight: 700, lineHeight: 1 }}>{inv.dots.replace(/ · /g, ".").slice(0, 5)}</span>
              <span className="text-[11px] font-bold">{inv.date.year}</span>
            </div>
          )}
        </div>

        <button type="button" onClick={() => goTo(S.invite)} className="relative mx-auto mt-16 flex flex-col items-center" style={{ fontFamily: HAND, fontSize: 22, color: MUTED }}>
          {t.scroll}
          <span className="scroll-cue text-2xl">↓</span>
        </button>
      </header>

      {/* ─── INVITATION on notebook paper ─── */}
      <section id={S.invite} className="relative px-5 py-12 scroll-mt-4">
        <div {...rv("rise")} className="relative mx-auto max-w-[400px] pl-12 pr-5 pt-10 pb-8" style={{ ...lined, transform: "rotate(-1deg)" }}>
          <Tape i={1} style={{ top: -10, left: 30, transform: "rotate(-6deg)" }} />
          <Tape i={2} style={{ top: -8, right: 20, transform: "rotate(5deg)" }} />
          <p style={{ fontFamily: HAND, fontSize: 30, fontWeight: 700, lineHeight: "32px", color: RED }}>{t.invite}!</p>
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} style={{ fontSize: 16.5, lineHeight: "32px", marginTop: i ? 0 : 0 }}>
              {line}
            </p>
          ))}
          {inv.organizer && (
            <p className="mt-4 text-right" style={{ fontFamily: HAND, fontSize: 26, lineHeight: "32px" }}>
              — {t.hosts}: {inv.organizer}
            </p>
          )}
        </div>
      </section>

      <CanvasDivider kind="scribble" colors={[INK]} height={56} />

      {/* ─── DATE: tear-off calendar ─── */}
      {inv.date && (
        <section id={S.date} className="relative px-6 py-12 scroll-mt-4">
          <Title kicker={t.date}>{t.save}</Title>
          <div {...rv("zoom")} className="relative mx-auto w-[78%] max-w-[300px]" style={{ transform: "rotate(2deg)" }}>
            <div className="flex justify-around rounded-t-xl px-6 py-3" style={{ background: RED }}>
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} className="h-3 w-3 rounded-full" style={{ background: KRAFT }} />
              ))}
            </div>
            <div className="rounded-b-xl px-6 pt-4 pb-6 text-center" style={{ background: PAPER, boxShadow: "0 18px 30px -16px rgba(60,40,20,0.5)" }}>
              <p className="text-[13px] font-semibold uppercase tracking-[0.3em]" style={{ color: RED }}>{inv.month}</p>
              <p style={{ fontFamily: HAND, fontWeight: 700, fontSize: 130, lineHeight: 0.95 }}>{inv.date.day}</p>
              <p className="text-[14px] capitalize" style={{ color: MUTED }}>
                {inv.weekday} · {inv.date.year}
              </p>
              {inv.date.time && <p className="mt-2" style={{ fontFamily: HAND, fontSize: 28, color: RED }}>{inv.date.time}</p>}
            </div>
          </div>

          {cd && cd.state !== "past" && (
            <div className="mt-12">
              <p className="text-center" style={{ fontFamily: HAND, fontSize: 26, color: MUTED }}>{cd.state === "today" ? t.today : `${t.countdown}…`}</p>
              {cd.state === "before" && (
                <div className="mt-4 grid grid-cols-4 gap-2.5">
                  {cd.parts.map((v, i) => (
                    <div key={i} {...rv("zoom", i * 90)} className="relative px-1 pt-4 pb-3 text-center" style={{ background: NOTES[i], transform: `rotate(${[-4, 3, -2, 4][i]}deg)`, boxShadow: "0 8px 16px -8px rgba(0,0,0,0.3)" }}>
                      <span className="absolute left-1/2 top-1.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full" style={{ background: RED }} />
                      <p style={{ fontFamily: HAND, fontSize: 36, fontWeight: 700, lineHeight: 1 }}>{i ? pad2(v) : v}</p>
                      <p style={{ fontFamily: NOTE, fontSize: 11 }}>{t.units[i]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {inv.calendar && (
            <div className="mt-10 text-center">
              <a href={inv.calendar} target="_blank" rel="noopener noreferrer" className="inline-block px-5 py-2.5" style={{ fontFamily: HAND, fontSize: 24, fontWeight: 700, color: RED, border: `2px solid ${RED}`, borderRadius: "255px 15px 225px 15px/15px 225px 15px 255px" }}>
                + {t.addToCalendar}
              </a>
            </div>
          )}
        </section>
      )}

      {/* ─── PROGRAM: handwritten list ─── */}
      {inv.has.program && (
        <section id={S.program} className="relative px-5 py-12 scroll-mt-4">
          <Title kicker={t.program}>{t.programFull}</Title>
          <div {...rv("rise")} className="relative mx-auto max-w-[400px] pl-12 pr-5 pt-8 pb-6" style={{ ...lined, transform: "rotate(1deg)" }}>
            <Tape i={3} style={{ top: -10, left: "40%", transform: "rotate(-3deg)" }} />
            {inv.program.map((p, i) => (
              <div key={i} className="flex items-baseline gap-4" style={{ minHeight: 64, lineHeight: "32px" }}>
                <span style={{ fontFamily: HAND, fontSize: 28, fontWeight: 700, color: RED, minWidth: 66 }}>{p.time || "•"}</span>
                <span style={{ fontSize: 16.5 }}>{p.title}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <section id={S.venue} className="relative px-6 py-12 scroll-mt-4">
          <Title kicker={t.venue}>{inv.venueName ?? t.venueFull}</Title>
          {inv.venuePhoto && (
            <div {...rv("left")} className="mx-auto w-[85%] max-w-[340px]">
              <Polaroid src={inv.venuePhoto} rotate={-2} tape={2} aspect="aspect-[4/3]" caption={inv.venueName} />
            </div>
          )}
          {inv.venueAddress && (
            <div {...rv("right")} className="relative mx-auto -mt-4 w-[70%] max-w-[280px] p-4" style={{ background: NOTES[0], transform: "rotate(3deg)", boxShadow: "0 10px 20px -10px rgba(0,0,0,0.35)", fontFamily: NOTE, fontSize: 14 }}>
              📍 {inv.venueAddress}
            </div>
          )}
          <div {...rv("rise")} className="relative mx-auto mt-8 max-w-[400px] bg-white p-2.5" style={{ boxShadow: "0 12px 26px -12px rgba(60,40,20,0.45)" }}>
            <Tape i={1} style={{ top: -10, left: 16, transform: "rotate(-8deg)" }} />
            <Tape i={3} style={{ top: -10, right: 16, transform: "rotate(8deg)" }} />
            <GoogleMapEmbed location={wedding.latitude} address={inv.venueAddress} height={200} radius={2} accentColor={INK} />
          </div>
          {inv.location.mapsUrl && (
            <div className="mt-8 text-center">
              <a href={inv.location.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-block px-6 py-3 text-[15px] font-semibold" style={{ background: INK, color: PAPER, transform: "rotate(-1.5deg)", boxShadow: "4px 4px 0 rgba(200,85,61,0.8)" }}>
                {t.route} →
              </a>
            </div>
          )}
        </section>
      )}

      <CanvasDivider kind="scribble" colors={[RED]} height={56} />

      {/* ─── COUPLE ─── */}
      {inv.has.couple && (
        <section id={S.couple} className="relative px-6 py-12 scroll-mt-4">
          <Title kicker={t.couple}>{inv.coupleLine}</Title>
          {inv.couple.length > 0 && (
            <div className="grid grid-cols-2 gap-5">
              {inv.couple.map((p, i) => (
                <div key={i} {...rv(i ? "right" : "left")} className={i ? "mt-10" : ""}>
                  <Polaroid
                    src={p.photo}
                    rotate={i ? 4 : -4}
                    tape={i + 1}
                    aspect="aspect-[3/4]"
                    caption={
                      <>
                        {p.name}
                        {p.link && (
                          <a href={p.link} target="_blank" rel="noopener noreferrer" className="block text-[12px]" style={{ fontFamily: NOTE, color: RED }}>
                            {p.handle}
                          </a>
                        )}
                      </>
                    }
                  />
                </div>
              ))}
            </div>
          )}
          {inv.poem && (
            <div {...rv("zoom")} className="relative mx-auto mt-12 max-w-[320px] px-6 py-7 text-center" style={{ background: NOTES[2], transform: "rotate(-2deg)", boxShadow: "0 12px 22px -12px rgba(0,0,0,0.35)" }}>
              <span className="absolute left-1/2 top-2 h-3 w-3 -translate-x-1/2 rounded-full" style={{ background: RED }} />
              {inv.poem.split("\n").map((l, i) => (
                <p key={i} style={{ fontFamily: HAND, fontSize: 25, lineHeight: 1.3 }}>{l}</p>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ─── GALLERY: scattered polaroids ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="relative px-6 py-12 scroll-mt-4">
          <Title kicker={t.gallery}>{t.galleryTitle}</Title>
          <div className="grid grid-cols-2 gap-x-4 gap-y-7">
            {inv.gallery.map((src, i) => (
              <div key={i} {...rv("zoom", (i % 2) * 120)} className={i % 2 ? "mt-6" : ""}>
                <Polaroid src={src} rotate={[-5, 4, 3, -4, -2, 5][i % 6]} tape={i} onClick={() => setView(i)} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ─── INFO: sticky notes ─── */}
      {inv.has.info && (
        <section id={S.info} className="relative px-6 py-12 scroll-mt-4">
          <Title kicker={t.info}>{t.infoTitle}</Title>
          <div className="grid grid-cols-2 gap-4">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("zoom", i * 90)} className="relative p-4 pt-6" style={{ background: NOTES[i % 4], transform: `rotate(${[-3, 2, 3, -2][i % 4]}deg)`, boxShadow: "0 12px 20px -12px rgba(0,0,0,0.35)", fontFamily: NOTE }}>
                <span className="absolute left-1/2 top-2 h-3 w-3 -translate-x-1/2 rounded-full" style={{ background: RED }} />
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em]" style={{ color: RED }}>{it.title}</p>
                <p className="mt-1 text-[14px] leading-snug">{it.text}</p>
              </div>
            ))}
          </div>
          {inv.tel && (
            <div className="mt-10 text-center">
              <a href={inv.tel} className="inline-block px-6 py-3" style={{ fontFamily: HAND, fontSize: 24, fontWeight: 700, border: `2px solid ${INK}`, borderRadius: "15px 225px 15px 255px/255px 15px 225px 15px" }}>
                ☎ {t.call}: {inv.phone}
              </a>
            </div>
          )}
        </section>
      )}

      <CanvasDivider kind="scribble" colors={[INK]} height={56} />

      {/* ─── RSVP: checklist ─── */}
      <section id={S.rsvp} className="relative px-5 py-12 scroll-mt-4">
        <Title kicker={t.rsvp}>{t.rsvpTitle}</Title>
        <div ref={rsvpBox} {...rv("rise")} className="relative mx-auto max-w-[400px] pl-12 pr-5 pt-9 pb-8" style={{ ...lined, transform: "rotate(-0.8deg)" }}>
          <Tape i={0} style={{ top: -10, left: "38%", transform: "rotate(3deg)" }} />
          {rsvp.done ? (
            <div className="py-6 text-center">
              <p style={{ fontFamily: HAND, fontSize: 52, fontWeight: 700, color: RED, lineHeight: 1 }}>{rsvp.t.thanks}</p>
              <p className="mt-2" style={{ lineHeight: "32px" }}>{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-3" style={{ fontFamily: HAND, fontSize: 22, color: MUTED, textDecoration: "underline" }}>
                {rsvp.t.another}
              </button>
            </div>
          ) : (
            <>
              <p style={{ lineHeight: "32px", color: MUTED }}>{t.rsvpHint}</p>
              <label className="block" style={{ lineHeight: "32px" }}>
                <span style={{ fontFamily: HAND, fontSize: 24, fontWeight: 700 }}>{rsvp.t.name}:</span>
                <input
                  value={rsvp.name}
                  onChange={(e) => rsvp.setName(e.target.value)}
                  placeholder={rsvp.t.namePlaceholder}
                  className="block w-full bg-transparent outline-none"
                  style={{ fontFamily: HAND, fontSize: 28, height: 32, color: "#1d4f91" }}
                />
              </label>
              <p className="mt-8" style={{ fontFamily: HAND, fontSize: 24, fontWeight: 700, lineHeight: "32px" }}>{rsvp.t.question}</p>
              <div role="radiogroup">
                {rsvp.t.options.map((o) => {
                  const on = rsvp.status === o.value;
                  return (
                    <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => rsvp.setStatus(o.value)} className="flex w-full items-center gap-3 text-left" style={{ height: 32 }}>
                      <span className="relative flex h-5 w-5 items-center justify-center" style={{ border: `2px solid ${INK}`, borderRadius: 3 }}>
                        {on && <span className="absolute -top-3 left-0" style={{ fontFamily: HAND, fontSize: 34, fontWeight: 700, color: RED }}>✓</span>}
                      </span>
                      <span style={{ fontFamily: HAND, fontSize: 25, color: on ? RED : INK }}>{o.label}</span>
                    </button>
                  );
                })}
              </div>
              {rsvp.error && <p className="text-[13px] text-red-700">{rsvp.error}</p>}
              <div className="mt-8 text-right">
                <button
                  type="button"
                  onClick={rsvp.submit}
                  disabled={!rsvp.canSubmit}
                  className="px-6 py-2 disabled:opacity-40"
                  style={{ fontFamily: HAND, fontSize: 28, fontWeight: 700, color: RED, border: `3px double ${RED}`, borderRadius: 8, transform: "rotate(-3deg)" }}
                >
                  {rsvp.loading ? rsvp.t.sending : `${rsvp.t.send} ✉`}
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ─── WISHES: sticky-note wall ─── */}
      <section id={S.wishes} className="relative px-5 py-12 scroll-mt-4">
        <Title kicker={t.wishes}>{t.wishesTitle}</Title>
        <div {...rv("rise")} className="relative mx-auto max-w-[340px] p-5 pt-7" style={{ background: NOTES[0], transform: "rotate(1deg)", boxShadow: "0 14px 26px -12px rgba(0,0,0,0.35)" }}>
          <Tape i={2} style={{ top: -10, left: "50%", transform: "translateX(-50%) rotate(-2deg)" }} />
          <input
            value={wishes.name}
            onChange={(e) => wishes.setName(e.target.value)}
            placeholder={wishes.t.namePlaceholder}
            aria-label={wishes.t.name}
            className="w-full bg-transparent pb-1 outline-none"
            style={{ fontFamily: HAND, fontSize: 26, fontWeight: 700, borderBottom: "1.5px dashed rgba(43,38,34,0.35)" }}
          />
          <textarea
            value={wishes.text}
            onChange={(e) => wishes.setText(e.target.value)}
            placeholder={wishes.t.messagePlaceholder}
            aria-label={wishes.t.message}
            rows={4}
            maxLength={WISH_MAX}
            className="mt-3 w-full resize-none bg-transparent outline-none"
            style={{ fontFamily: NOTE, fontSize: 15, lineHeight: 1.6 }}
          />
          <div className="flex items-center justify-between">
            <span className="text-[12px]" style={{ fontFamily: NOTE, color: wishes.error ? "#b91c1c" : MUTED }}>
              {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
            </span>
            <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="px-4 py-1.5 disabled:opacity-40" style={{ fontFamily: HAND, fontSize: 24, fontWeight: 700, background: INK, color: PAPER, borderRadius: 6 }}>
              {wishes.loading ? wishes.t.sending : wishes.t.send}
            </button>
          </div>
        </div>

        <div className="mt-10 columns-2 gap-4 [&>*]:mb-4">
          {wishes.list.length === 0 && <p className="col-span-2 text-center" style={{ fontFamily: HAND, fontSize: 26, color: MUTED }}>{wishes.t.empty}</p>}
          {(showAll ? wishes.list : wishes.list.slice(0, 6)).map((m, i) => (
            <figure key={m.id} className="relative break-inside-avoid p-4 pt-6" style={{ background: NOTES[(i + 1) % 4], transform: `rotate(${[-2, 2, 1.5, -1.5][i % 4]}deg)`, boxShadow: "0 10px 18px -10px rgba(0,0,0,0.35)" }}>
              <span className="absolute left-1/2 top-2 h-3 w-3 -translate-x-1/2 rounded-full" style={{ background: [RED, "#1d4f91", "#2f7d4f", "#a16207"][i % 4] }} />
              <p className="whitespace-pre-line break-words text-[14px] leading-snug" style={{ fontFamily: NOTE }}>{m.message}</p>
              <figcaption className="mt-2 text-right" style={{ fontFamily: HAND, fontSize: 21, fontWeight: 700 }}>
                — {m.sender_name}
                <span className="block text-[11px] font-normal" style={{ fontFamily: NOTE, color: MUTED }}>{wishes.date(m.created_at)}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        {wishes.list.length > 6 && (
          <button type="button" onClick={() => setShowAll((v) => !v)} className="mx-auto mt-2 block" style={{ fontFamily: HAND, fontSize: 24, color: RED, textDecoration: "underline" }}>
            {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 6)}
          </button>
        )}
      </section>

      {/* ─── FOOTER: notebook tabs menu ─── */}
      <footer className="relative px-5 pt-12 pb-24">
        <nav aria-label={t.menu} className="flex flex-wrap justify-center gap-x-1.5 gap-y-2 px-2">
          {inv.sections.map((s, i) => (
            <button key={s.id} type="button" onClick={() => goTo(s.id)} className="rounded-t-xl px-3.5 pt-2 pb-3 text-[13px] font-semibold" style={{ background: NOTES[i % 4], fontFamily: NOTE, boxShadow: "inset 0 -6px 8px -6px rgba(0,0,0,0.15)" }}>
              {s.label}
            </button>
          ))}
        </nav>
        <div className="relative -mt-1 px-6 pt-10 pb-12 text-center" style={{ background: PAPER, boxShadow: "0 16px 30px -18px rgba(60,40,20,0.45)" }}>
          <p style={{ fontFamily: HAND, fontSize: 40, fontWeight: 700, lineHeight: 1 }}>{t.footer}</p>
          <p className="mt-3" style={{ fontFamily: HAND, fontSize: 28, color: RED }}>{inv.coupleLine}</p>
          <button type="button" onClick={() => goTo(S.hero)} className="mt-6 text-[13px] font-semibold uppercase tracking-[0.2em]" style={{ color: MUTED }}>
            ↑ {t.toTop}
          </button>
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}

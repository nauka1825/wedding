"use client";

/**
 * Aurora — dreamy and soft. A living pastel aurora (canvas) behind frosted
 * glass panels, Cormorant Infant italics with Nunito Sans and a Bad Script
 * accent. RSVP as glowing tiles, wishes as a chat thread, a glass section
 * dock on top and a menu in the footer.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv, RevealWords } from "../motion";
import { buildInvite, goTo, monthMatrix, pad2, SECTION_IDS as S, WEEK_SHORT, type Lang } from "../kit/data";
import { useCountdown, useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { burstConfetti, CanvasDivider, CanvasFx } from "../kit/canvas";
import { LangSwitch, PaymentLock, TopDock } from "../kit/nav";

const BG = "#FFF7F4";
const INK = "#3B2340";
const MUTED = "#8A7487";
const ROSE = "#E59AB0";
const ROSE_TEXT = "#C0607F";
const LILAC = "#B7A3E6";
const PEACH = "#F8C6B0";
const GLASS = "rgba(255,255,255,0.55)";
const GLASS_LINE = "rgba(255,255,255,0.85)";
const GRAD = `linear-gradient(120deg, ${ROSE}, ${LILAC})`;

const SERIF = "'Cormorant Infant', 'Cormorant Garamond', Georgia, serif";
const SANS = "'Nunito Sans', system-ui, sans-serif";
const SCRIPT = "'Bad Script', cursive";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Cormorant+Infant:ital,wght@0,400;0,500;0,600;1,300;1,400;1,500&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&family=Bad+Script&display=swap');";

const glass: CSSProperties = {
  background: GLASS,
  border: `1px solid ${GLASS_LINE}`,
  backdropFilter: "blur(18px) saturate(1.4)",
  WebkitBackdropFilter: "blur(18px) saturate(1.4)",
  boxShadow: "0 20px 50px -20px rgba(91,48,96,0.25)",
};

function Heading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="text-center mb-8">
      <p {...rv("fade")} style={{ fontFamily: SCRIPT, fontSize: 20, color: ROSE_TEXT }}>
        {kicker}
      </p>
      <RevealWords
        as="h2"
        text={title}
        style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: 40, lineHeight: 1.05, color: INK, marginTop: 4 }}
      />
    </div>
  );
}

function Section({ id, children, className = "" }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative px-5 py-14 scroll-mt-16 ${className}`}>
      {children}
    </section>
  );
}

function GradButton({ children, onClick, href, disabled, external }: { children: ReactNode; onClick?: () => void; href?: string | null; disabled?: boolean; external?: boolean }) {
  const style: CSSProperties = {
    background: GRAD,
    color: "#fff",
    boxShadow: "0 12px 28px -10px rgba(183,120,190,0.7)",
    fontFamily: SANS,
  };
  const cls = "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[14px] font-bold transition-transform active:scale-95 disabled:opacity-45";
  if (href)
    return (
      <a href={href} className={cls} style={style} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={cls} style={style}>
      {children}
    </button>
  );
}

function GlassLink({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[13px] font-bold"
      style={{ ...glass, color: INK, boxShadow: "none" }}
    >
      {children}
    </a>
  );
}

export default function Aurora({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  const [lang, setLang] = useState<Lang>(defaultLang);
  const inv = buildInvite(wedding, lang, "man");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([ROSE, LILAC, PEACH, "#ffffff"], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const cd = useCountdown(inv.date?.date);

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: BG, color: INK, fontFamily: SANS }}>
      <style dangerouslySetInnerHTML={{ __html: FONTS }} />
      {inv.locked && <PaymentLock text={t.locked} font={SERIF} />}
      <FloatingMusic src={inv.song} color={INK} background="rgba(255,255,255,0.7)" />
      <TopDock
        items={inv.sections}
        theme={{ background: "rgba(255,255,255,0.6)", color: MUTED, activeBackground: INK, activeColor: "#fff", border: GLASS_LINE, font: SANS }}
      />

      {/* ─── HERO ─── */}
      <header id={S.hero} className="relative flex min-h-[100svh] flex-col px-5 pt-5 pb-10 overflow-hidden">
        <CanvasFx kind="aurora" colors={[ROSE, LILAC, PEACH, "#FFE3EC"]} />
        <CanvasFx kind="petals" colors={["#F6B7C8", "#E3D3FA", "#FFFFFF"]} density={0.7} />
        <div className="relative flex items-center justify-between hero-in">
          <span className="flex h-11 w-11 items-center justify-center rounded-full text-[15px]" style={{ ...glass, fontFamily: SERIF, fontStyle: "italic", boxShadow: "none" }}>
            {inv.initials.replace(/ /g, "")}
          </span>
          <LangSwitch lang={lang} onChange={setLang} color={INK} activeColor="#fff" activeBackground={INK} border={GLASS_LINE} font={SANS} />
        </div>

        <div className="relative mt-6 flex flex-1 flex-col items-center">
          <div className="hero-in relative w-[74%] max-w-[300px]" style={{ ["--d" as string]: "150ms" }}>
            <div className="absolute -inset-2 rounded-t-full rounded-b-[36px]" style={{ background: GRAD, opacity: 0.55, filter: "blur(18px)" }} />
            <div className="relative overflow-hidden rounded-t-full rounded-b-[36px] p-1.5" style={glass}>
              {inv.mainPhoto ? (
                <img src={inv.mainPhoto} alt="" className="block aspect-[3/4] w-full rounded-t-full rounded-b-[30px] object-cover hero-kenburns" />
              ) : (
                <div className="aspect-[3/4] w-full rounded-t-full rounded-b-[30px]" style={{ background: GRAD }} />
              )}
            </div>
          </div>

          <div className="relative -mt-10 w-full rounded-[32px] px-6 pt-6 pb-7 text-center hero-in" style={{ ...glass, ["--d" as string]: "350ms" }}>
            <p style={{ fontFamily: SCRIPT, fontSize: 22, color: ROSE_TEXT }}>{t.eyebrow}</p>
            <h1 className="mt-1" style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: "clamp(44px, 13vw, 60px)", lineHeight: 0.95 }}>
              {inv.names[0]}
              {inv.names[1] && (
                <>
                  <span className="block" style={{ fontFamily: SCRIPT, fontStyle: "normal", fontSize: 26, color: LILAC, margin: "6px 0" }}>
                    &amp;
                  </span>
                  {inv.names[1]}
                </>
              )}
            </h1>
            {inv.date && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12px] font-bold tracking-[0.16em] uppercase" style={{ background: "rgba(255,255,255,0.7)", color: INK }}>
                {inv.dots.replace(/ · /g, ".")}
                {inv.date.time && <span style={{ color: MUTED }}>· {inv.date.time}</span>}
              </p>
            )}
          </div>

          <button type="button" onClick={() => goTo(S.invite)} className="relative mt-6 flex flex-col items-center gap-1 text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: MUTED }}>
            {t.scroll}
            <span className="scroll-cue text-lg">↓</span>
          </button>
        </div>
      </header>

      {/* ─── INVITATION ─── */}
      <Section id={S.invite}>
        <Heading kicker={t.invite} title={inv.kind === "uzatu" ? inv.brideGenitive : inv.coupleLine} />
        <div {...rv("blur")} className="rounded-[32px] px-6 py-8 text-center" style={glass}>
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} className={i ? "mt-3" : ""} style={{ fontSize: 16, lineHeight: 1.75, color: i ? MUTED : INK, fontWeight: i ? 400 : 700 }}>
              {line}
            </p>
          ))}
          {inv.organizer && (
            <div className="mt-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: MUTED }}>
                {t.hosts}
              </p>
              <p className="mt-1" style={{ fontFamily: SCRIPT, fontSize: 24, color: INK }}>
                {inv.organizer}
              </p>
            </div>
          )}
        </div>
      </Section>

      <CanvasDivider kind="silk" colors={[ROSE, LILAC, ROSE]} height={70} />

      {/* ─── DATE ─── */}
      {inv.date && (
        <Section id={S.date}>
          <Heading kicker={t.save} title={inv.dateLong} />
          <div {...rv("zoom")} className="rounded-[32px] p-5" style={glass}>
            <div className="flex items-baseline justify-between px-1">
              <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 28 }}>{inv.month}</span>
              <span className="text-[12px] font-bold tracking-[0.2em]" style={{ color: MUTED }}>
                {inv.date.year}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-y-1.5 text-center">
              {WEEK_SHORT[inv.lang].map((d) => (
                <span key={d} className="text-[10.5px] font-bold uppercase" style={{ color: MUTED }}>
                  {d}
                </span>
              ))}
              {monthMatrix(inv.date.year, inv.date.month).map((d, i) => {
                const on = d === inv.date!.day;
                return (
                  <span key={i} className="relative flex h-9 items-center justify-center text-[14px] font-semibold" style={{ color: on ? "#fff" : d ? INK : "transparent" }}>
                    {on && <span className="absolute inset-0.5 rounded-full deco-breathe" style={{ background: GRAD, boxShadow: "0 8px 20px -6px rgba(183,120,190,0.8)" }} />}
                    <span className="relative">{d ?? "·"}</span>
                  </span>
                );
              })}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-2xl py-3" style={{ background: "rgba(255,255,255,0.6)" }}>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em]" style={{ color: MUTED }}>{t.weekday}</p>
                <p className="mt-1 text-[15px] font-bold capitalize">{inv.weekday}</p>
              </div>
              <div className="rounded-2xl py-3" style={{ background: "rgba(255,255,255,0.6)" }}>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em]" style={{ color: MUTED }}>{t.startsAt}</p>
                <p className="mt-1 text-[15px] font-bold">{inv.date.time ?? "—"}</p>
              </div>
            </div>
          </div>

          {cd && cd.state !== "past" && (
            <div {...rv("rise", 120)} className="mt-6">
              <p className="text-center text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: MUTED }}>
                {cd.state === "today" ? t.today : t.countdown}
              </p>
              {cd.state === "before" && (
                <div className="mt-3 grid grid-cols-4 gap-2.5">
                  {cd.parts.map((v, i) => {
                    const frac = i === 0 ? Math.min(1, v / 365) : v / (i === 1 ? 24 : 60);
                    return (
                      <div key={i} className="relative aspect-square rounded-full p-[3px]" style={{ background: `conic-gradient(${ROSE} ${frac * 360}deg, rgba(255,255,255,0.7) 0)` }}>
                        <div className="flex h-full w-full flex-col items-center justify-center rounded-full" style={{ background: BG }}>
                          <span style={{ fontFamily: SERIF, fontSize: 26, fontWeight: 600, lineHeight: 1 }}>{i ? pad2(v) : v}</span>
                          <span className="text-[9.5px] font-bold uppercase tracking-[0.12em]" style={{ color: MUTED }}>{t.unitsShort[i]}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
          {inv.calendar && (
            <div className="mt-6 text-center">
              <GlassLink href={inv.calendar} external>
                ＋ {t.addToCalendar}
              </GlassLink>
            </div>
          )}
        </Section>
      )}

      {/* ─── PROGRAM ─── */}
      {inv.has.program && (
        <Section id={S.program}>
          <Heading kicker={t.program} title={t.programFull} />
          <ol className="relative mx-auto max-w-[360px]">
            <span className="absolute left-[54px] top-2 bottom-2 w-[2px] rounded" style={{ background: GRAD }} />
            {inv.program.map((p, i) => (
              <li key={i} {...rv("left", i * 90)} className="relative flex items-center gap-5 py-3">
                <span className="w-[42px] text-right text-[14px] font-extrabold" style={{ color: INK }}>
                  {p.time || "•"}
                </span>
                <span className="relative z-10 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-white" style={{ background: i % 2 ? LILAC : ROSE }} />
                <span className="flex-1 rounded-2xl px-4 py-3 text-[15px] font-semibold" style={{ ...glass, boxShadow: "none" }}>
                  {p.title}
                </span>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <Section id={S.venue}>
          <Heading kicker={t.venue} title={inv.venueName ?? t.venueFull} />
          <div {...rv("rise")} className="overflow-hidden rounded-[32px]" style={glass}>
            {inv.venuePhoto && <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[16/10] w-full object-cover" />}
            <div className="p-5 text-center">
              {inv.venueAddress && <p className="text-[15px] leading-relaxed" style={{ color: MUTED }}>📍 {inv.venueAddress}</p>}
              <div className="mt-4">
                <GoogleMapEmbed location={wedding.latitude} address={inv.venueAddress} height={200} radius={22} accentColor={LILAC} />
              </div>
              {inv.location.mapsUrl && (
                <div className="mt-5">
                  <GradButton href={inv.location.mapsUrl} external>
                    {t.route} →
                  </GradButton>
                </div>
              )}
            </div>
          </div>
        </Section>
      )}

      <CanvasDivider kind="silk" colors={[LILAC, PEACH, ROSE]} height={70} />

      {/* ─── COUPLE ─── */}
      {inv.has.couple && (
        <Section id={S.couple}>
          <Heading kicker={t.couple} title={inv.coupleLine} />
          {inv.couple.length > 0 && (
            <div className="flex justify-center">
              {inv.couple.map((p, i) => (
                <figure key={i} {...rv(i ? "right" : "left")} className={`text-center ${i ? "-ml-5 mt-10" : ""}`}>
                  <div className="mx-auto h-40 w-40 overflow-hidden rounded-full p-1.5" style={{ background: GRAD }}>
                    {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" className="h-full w-full rounded-full object-cover" /> : <div className="h-full w-full rounded-full" style={{ background: BG }} />}
                  </div>
                  <figcaption className="mt-3" style={{ fontFamily: SCRIPT, fontSize: 22 }}>{p.name}</figcaption>
                  {p.link && (
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className="text-[12px] font-bold" style={{ color: ROSE_TEXT }}>
                      {p.handle}
                    </a>
                  )}
                </figure>
              ))}
            </div>
          )}
          {inv.poem && (
            <blockquote {...rv("blur")} className="mx-auto mt-10 max-w-[340px] text-center" style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 23, lineHeight: 1.45 }}>
              {inv.poem.split("\n").map((l, i) => (
                <span key={i} className="block">{l}</span>
              ))}
            </blockquote>
          )}
        </Section>
      )}

      {/* ─── GALLERY ─── */}
      {inv.has.gallery && (
        <Section id={S.gallery}>
          <Heading kicker={t.gallery} title={t.galleryTitle} />
          <div className="columns-2 gap-3 [&>*]:mb-3">
            {inv.gallery.map((src, i) => (
              <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (i % 4) * 80)} className="block w-full overflow-hidden rounded-[24px] p-1" style={glass}>
                <img src={src} alt="" loading="lazy" className={`block w-full rounded-[20px] object-cover ${i % 3 === 0 ? "aspect-[3/4]" : "aspect-square"}`} />
              </button>
            ))}
          </div>
        </Section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <Section id={S.info}>
          <Heading kicker={t.info} title={t.infoTitle} />
          <div className="space-y-3">
            {inv.info.map((it, i) => (
              <div key={i} {...rv("rise", i * 80)} className="flex gap-4 rounded-[24px] p-5" style={glass}>
                <span className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: GRAD }} />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: ROSE_TEXT }}>{it.title}</p>
                  <p className="mt-1 text-[15px] leading-relaxed">{it.text}</p>
                </div>
              </div>
            ))}
            {inv.tel && (
              <div {...rv("rise")} className="pt-3 text-center">
                <GlassLink href={inv.tel}>☎ {t.call} · {inv.phone}</GlassLink>
              </div>
            )}
          </div>
        </Section>
      )}

      <CanvasDivider kind="silk" colors={[ROSE, LILAC, LILAC]} height={70} />

      {/* ─── RSVP: glowing tiles ─── */}
      <Section id={S.rsvp}>
        <Heading kicker={t.rsvp} title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("zoom")} className="rounded-[32px] p-6" style={glass}>
          {rsvp.done ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-2xl text-white" style={{ background: GRAD }}>✓</div>
              <p className="mt-4" style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 34 }}>{rsvp.t.thanks}</p>
              <p className="mt-1 text-[14px]" style={{ color: MUTED }}>{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-5 text-[12.5px] font-bold underline underline-offset-4" style={{ color: ROSE_TEXT }}>
                {rsvp.t.another}
              </button>
            </div>
          ) : (
            <>
              <p className="text-center text-[14px]" style={{ color: MUTED }}>{t.rsvpHint}</p>
              <label className="mt-6 block">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: MUTED }}>{rsvp.t.name}</span>
                <input
                  value={rsvp.name}
                  onChange={(e) => rsvp.setName(e.target.value)}
                  placeholder={rsvp.t.namePlaceholder}
                  className="mt-2 w-full rounded-2xl px-4 py-3.5 text-[16px] outline-none"
                  style={{ background: "rgba(255,255,255,0.8)", border: `1px solid ${GLASS_LINE}`, color: INK }}
                />
              </label>
              <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: MUTED }}>{rsvp.t.question}</p>
              <div role="radiogroup" className="mt-2 grid grid-cols-3 gap-2">
                {rsvp.t.options.map((o, i) => {
                  const on = rsvp.status === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => rsvp.setStatus(o.value)}
                      className="flex flex-col items-center gap-1.5 rounded-2xl px-2 py-4 transition-all"
                      style={{
                        background: on ? GRAD : "rgba(255,255,255,0.7)",
                        color: on ? "#fff" : INK,
                        boxShadow: on ? "0 14px 30px -12px rgba(183,120,190,0.9)" : "none",
                        transform: on ? "translateY(-3px)" : "none",
                      }}
                    >
                      <span className="text-[22px]">{["♡", "✧", "☁"][i]}</span>
                      <span className="text-[13px] font-extrabold leading-tight">{o.label}</span>
                    </button>
                  );
                })}
              </div>
              {rsvp.error && <p className="mt-3 text-center text-[13px] text-red-600">{rsvp.error}</p>}
              <div className="mt-6">
                <button
                  type="button"
                  onClick={rsvp.submit}
                  disabled={!rsvp.canSubmit}
                  className="w-full rounded-full py-4 text-[15px] font-extrabold text-white transition disabled:opacity-40"
                  style={{ background: GRAD, boxShadow: "0 14px 30px -12px rgba(183,120,190,0.9)" }}
                >
                  {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
                </button>
              </div>
            </>
          )}
        </div>
      </Section>

      {/* ─── WISHES: chat thread ─── */}
      <Section id={S.wishes}>
        <Heading kicker={t.wishes} title={t.wishesTitle} />
        <div {...rv("rise")} className="rounded-[32px] p-4" style={glass}>
          <div className="space-y-3 px-1 py-2">
            {wishes.list.length === 0 && (
              <p className="py-6 text-center" style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 20, color: MUTED }}>
                {wishes.t.empty}
              </p>
            )}
            {(showAll ? wishes.list : wishes.list.slice(0, 5)).map((m, i) => (
              <div key={m.id} className={`flex items-end gap-2 ${i % 2 ? "flex-row-reverse" : ""}`}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold text-white" style={{ background: i % 2 ? LILAC : ROSE }}>
                  {m.sender_name.charAt(0).toUpperCase()}
                </span>
                <div
                  className={`max-w-[78%] px-4 py-3 ${i % 2 ? "rounded-[20px] rounded-br-md" : "rounded-[20px] rounded-bl-md"}`}
                  style={{ background: i % 2 ? "rgba(183,163,230,0.25)" : "rgba(255,255,255,0.85)" }}
                >
                  <p className="text-[12px] font-extrabold" style={{ color: i % 2 ? "#7A63B8" : ROSE }}>{m.sender_name}</p>
                  <p className="mt-0.5 whitespace-pre-line break-words text-[14.5px] leading-relaxed">{m.message}</p>
                  <p className="mt-1 text-right text-[10.5px]" style={{ color: MUTED }}>{wishes.date(m.created_at)}</p>
                </div>
              </div>
            ))}
            {wishes.list.length > 5 && (
              <button type="button" onClick={() => setShowAll((v) => !v)} className="mx-auto block text-[12.5px] font-bold" style={{ color: ROSE_TEXT }}>
                {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 5)}
              </button>
            )}
          </div>

          {/* composer */}
          <div className="mt-3 rounded-[24px] p-3" style={{ background: "rgba(255,255,255,0.85)" }}>
            <input
              value={wishes.name}
              onChange={(e) => wishes.setName(e.target.value)}
              placeholder={wishes.t.namePlaceholder}
              aria-label={wishes.t.name}
              className="w-full bg-transparent px-2 py-2 text-[14px] font-bold outline-none"
              style={{ color: INK, borderBottom: "1px solid rgba(59,35,64,0.1)" }}
            />
            <div className="flex items-end gap-2">
              <textarea
                value={wishes.text}
                onChange={(e) => wishes.setText(e.target.value)}
                placeholder={wishes.t.messagePlaceholder}
                aria-label={wishes.t.message}
                rows={2}
                maxLength={WISH_MAX}
                className="flex-1 resize-none bg-transparent px-2 py-2 text-[14.5px] outline-none"
                style={{ color: INK }}
              />
              <button
                type="button"
                onClick={wishes.submit}
                disabled={!wishes.canSubmit}
                aria-label={wishes.t.send}
                className="mb-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg text-white transition disabled:opacity-40"
                style={{ background: GRAD }}
              >
                ➤
              </button>
            </div>
          </div>
          <p className="mt-2 h-4 text-center text-[12px] font-bold" style={{ color: wishes.error ? "#c0392b" : ROSE }}>
            {wishes.error || (wishes.sent ? wishes.t.sent : "")}
          </p>
        </div>
      </Section>

      {/* ─── FOOTER with menu ─── */}
      <footer className="relative overflow-hidden px-6 pt-16 pb-24 text-center">
        <CanvasFx kind="aurora" colors={[LILAC, ROSE, PEACH]} />
        <div className="relative">
          <p style={{ fontFamily: SCRIPT, fontSize: 22, color: ROSE_TEXT }}>{t.withLove}</p>
          <p className="mt-1" style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 44, lineHeight: 1 }}>{inv.coupleLine}</p>
          <p className="mt-3 text-[14px]" style={{ color: MUTED }}>{t.footer}</p>
          <nav aria-label={t.menu} className="mx-auto mt-8 max-w-[360px] rounded-[28px] p-4" style={glass}>
            <p className="text-[10.5px] font-extrabold uppercase tracking-[0.26em]" style={{ color: MUTED }}>{t.menu}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {inv.sections.map((s) => (
                <button key={s.id} type="button" onClick={() => goTo(s.id)} className="rounded-full px-3.5 py-2 text-[12.5px] font-bold" style={{ background: "rgba(255,255,255,0.75)", color: INK }}>
                  {s.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => goTo(S.hero)} className="mt-4 text-[12px] font-bold underline underline-offset-4" style={{ color: ROSE_TEXT }}>
              ↑ {t.toTop}
            </button>
          </nav>
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}

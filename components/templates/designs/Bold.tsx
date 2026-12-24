"use client";

/**
 * Bold — Swiss-style typographic grid. Paper white, ink black, forest green
 * and an electric lime. Huge Geologica capitals, Climate Crisis numerals,
 * ruled tables, running marquees, a rippling dot field (canvas) and dot-wave
 * dividers. RSVP is three big blocks, wishes run on a lime ticker, the
 * footer is a giant link menu and a progress bar tracks the section.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Wedding } from "@/lib/supabase";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import FloatingMusic from "../FloatingMusic";
import Lightbox from "../Lightbox";
import { rv } from "../motion";
import { buildInvite, goTo, pad2, SECTION_IDS as S, type Lang } from "../kit/data";
import { useCountdown, useRsvp, useWishes, WISH_MAX } from "../kit/guests";
import { burstConfetti, CanvasDivider, CanvasFx } from "../kit/canvas";
import { LangSwitch, PaymentLock, useActiveSection, useScrolledPast } from "../kit/nav";

const PAPER = "#F1F0EA";
const INK = "#111311";
const MUTED = "#5E625C";
const LIME = "#D4F36B";
const FOREST = "#1F3D2B";
const RULE = "rgba(17,19,17,0.9)";

const SANS = "'Geologica', 'Inter', system-ui, sans-serif";
const NUM = "'Climate Crisis', 'Geologica', sans-serif";
const FONTS =
  "@import url('https://fonts.googleapis.com/css2?family=Geologica:wght@300;400;500;600;700;800;900&family=Climate+Crisis&display=swap');" +
  "@keyframes bold-marquee { to { transform: translateX(-50%); } }" +
  ".bold-marquee { animation: bold-marquee 22s linear infinite; }" +
  "@media (prefers-reduced-motion: reduce) { .bold-marquee { animation: none; } }";

const label: CSSProperties = { fontFamily: SANS, fontSize: 11, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase" };

function Marquee({ text, bg = INK, fg = LIME }: { text: string; bg?: string; fg?: string }) {
  const chunk = Array.from({ length: 4 }, () => text).join("  ✺  ") + "  ✺  ";
  return (
    <div aria-hidden className="overflow-hidden py-3" style={{ background: bg, color: fg }}>
      <div className="bold-marquee flex w-max whitespace-nowrap" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 18, textTransform: "uppercase", letterSpacing: "0.02em" }}>
        <span>{chunk}</span>
        <span>{chunk}</span>
      </div>
    </div>
  );
}

/** Big uppercase type that never runs off the screen: shrinks so the
 *  longest word fits the column (about 0.8em per letter at weight 900). */
function fit(text: string, vw: number, max: number, pad = 48): string {
  const longest = Math.max(1, ...text.split(/\s+/).map((w) => w.length));
  return `min(${vw}vw, ${max}px, calc((min(100vw, 480px) - ${pad}px) / ${(longest * 0.8).toFixed(2)}))`;
}

function Head({ n, label: l, title }: { n: string; label: string; title: string }) {
  return (
    <div className="mb-8">
      <div {...rv("fade")} className="flex items-center justify-between pb-2" style={{ borderBottom: `2px solid ${RULE}` }}>
        <span style={{ ...label, fontWeight: 800 }}>{n}</span>
        <span style={label}>{l}</span>
      </div>
      <h2 {...rv("left")} className="mt-5" style={{ fontFamily: SANS, fontWeight: 900, fontSize: fit(title, 11, 52), lineHeight: 0.92, textTransform: "uppercase", letterSpacing: "-0.02em" }}>
        {title}
      </h2>
    </div>
  );
}

function Block({ href, children, external, dark = true }: { href: string; children: ReactNode; external?: boolean; dark?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="flex items-center justify-between px-5 py-4 transition-transform active:scale-[0.98]"
      style={{ ...label, fontSize: 13, fontWeight: 800, background: dark ? INK : LIME, color: dark ? LIME : INK }}
    >
      {children}
      <span aria-hidden className="text-lg">↗</span>
    </a>
  );
}

export default function Bold({ wedding, defaultLang = "kk" }: { wedding: Wedding; defaultLang?: Lang }) {
  const [lang, setLang] = useState<Lang>(defaultLang);
  const inv = buildInvite(wedding, lang, "man");
  const t = inv.t;
  const [view, setView] = useState<number | null>(null);
  const rsvpBox = useRef<HTMLDivElement>(null);
  const rsvp = useRsvp(inv.id, inv.lang, inv.kind, () => burstConfetti([LIME, INK, FOREST, "#ffffff"], rsvpBox.current));
  const wishes = useWishes(inv.id, inv.lang, inv.kind);
  const [showAll, setShowAll] = useState(false);
  const cd = useCountdown(inv.date?.date);
  const scrolled = useScrolledPast();
  const active = useActiveSection(inv.sections.map((s) => s.id));
  const activeIdx = inv.sections.findIndex((s) => s.id === active);

  const nums = Object.fromEntries(inv.sections.map((s, i) => [s.key, pad2(i + 1)]));
  const ticker = [inv.coupleLine, inv.dots.replace(/ · /g, "."), t.eyebrow].filter(Boolean).join("  ✺  ");

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: PAPER, color: INK, fontFamily: SANS }}>
      <style dangerouslySetInnerHTML={{ __html: FONTS }} />
      {inv.locked && <PaymentLock text={t.locked} font={SANS} />}
      <FloatingMusic src={inv.song} color={INK} background={LIME} />

      {/* progress + current section */}
      <div
        className="fixed top-0 z-[60] w-full max-w-[480px] transition-transform duration-500"
        style={{ left: "50%", transform: `translate(-50%, ${scrolled ? "0" : "-100%"})` }}
        aria-hidden={!scrolled}
      >
        <div className="flex items-center justify-between px-4 py-2.5" style={{ background: INK, color: PAPER }}>
          <span style={{ ...label, color: LIME }}>{activeIdx >= 0 ? `${pad2(activeIdx + 1)} / ${pad2(inv.sections.length)}` : inv.initials}</span>
          <span style={label}>{activeIdx >= 0 ? inv.sections[activeIdx].label : t.eyebrow}</span>
        </div>
        <div className="h-1" style={{ background: "rgba(17,19,17,0.15)" }}>
          <div className="h-full transition-all duration-500" style={{ width: `${((activeIdx + 1) / inv.sections.length) * 100}%`, background: LIME }} />
        </div>
      </div>

      {/* ─── HERO ─── */}
      <header id={S.hero} className="relative overflow-hidden">
        <div className="relative px-5 pt-5 pb-6">
          <CanvasFx kind="dots" colors={["#C9CCC2"]} />
          <div className="relative flex items-center justify-between hero-in">
            <span style={{ ...label, fontWeight: 800 }}>{t.eyebrow} {inv.date?.year ?? ""}</span>
            <LangSwitch lang={lang} onChange={setLang} color={INK} activeColor={LIME} activeBackground={INK} border={INK} font={SANS} />
          </div>
          <h1 className="relative mt-10 hero-in" style={{ fontFamily: SANS, fontWeight: 900, fontSize: fit(inv.names.join(" "), 18, 88, 40), lineHeight: 0.86, letterSpacing: "-0.04em", textTransform: "uppercase", ["--d" as string]: "200ms" }}>
            {inv.names[0]}
            {inv.names[1] && (
              <>
                <span className="my-2 flex items-center gap-3">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full text-[30px]" style={{ background: LIME }}>&amp;</span>
                  <span className="h-[3px] flex-1" style={{ background: INK }} />
                </span>
                {inv.names[1]}
              </>
            )}
          </h1>
        </div>
        <div className="relative mx-5 hero-in" style={{ ["--d" as string]: "450ms" }}>
          {inv.mainPhoto ? <img src={inv.mainPhoto} alt="" className="block aspect-[4/5] w-full object-cover" /> : <div className="aspect-[4/5] w-full" style={{ background: FOREST }} />}
          {inv.date && (
            <div className="absolute bottom-0 left-0 flex items-stretch" style={{ background: LIME }}>
              <span className="px-4 py-3" style={{ fontFamily: NUM, fontSize: 30, lineHeight: 1 }}>{inv.dots.replace(/ · /g, ".")}</span>
              {inv.date.time && <span className="flex items-center px-3" style={{ ...label, fontSize: 13, fontWeight: 800, background: INK, color: LIME }}>{inv.date.time}</span>}
            </div>
          )}
        </div>
        <button type="button" onClick={() => goTo(S.invite)} className="mx-5 mt-4 flex w-[calc(100%-40px)] items-center justify-between py-3" style={{ ...label, borderTop: `2px solid ${RULE}` }}>
          {t.scroll}
          <span className="scroll-cue text-xl">↓</span>
        </button>
      </header>

      <Marquee text={ticker} />

      {/* ─── INVITATION ─── */}
      <section id={S.invite} className="px-5 py-14 scroll-mt-12">
        <Head n={nums.invite} label={t.invite} title={inv.kind === "uzatu" ? inv.brideGenitive : t.invite} />
        <div {...rv("rise")}>
          {inv.invitation.split("\n").map((line, i) => (
            <p key={i} className={i ? "mt-4" : ""} style={{ fontSize: i ? 17 : 22, fontWeight: i ? 400 : 700, lineHeight: 1.45, color: i ? MUTED : INK }}>
              {line}
            </p>
          ))}
        </div>
        {inv.organizer && (
          <div {...rv("rise")} className="mt-8 flex items-center justify-between py-4" style={{ borderTop: `2px solid ${RULE}`, borderBottom: `2px solid ${RULE}` }}>
            <span style={label}>{t.hosts}</span>
            <span style={{ fontWeight: 800, fontSize: 18 }}>{inv.organizer}</span>
          </div>
        )}
      </section>

      <CanvasDivider kind="dotwave" colors={[INK, "#8BC34A"]} height={46} />

      {/* ─── DATE ─── */}
      {inv.date && (
        <section id={S.date} className="px-5 py-14 scroll-mt-12">
          <Head n={nums.date} label={t.date} title={t.save} />
          <div {...rv("zoom")} className="grid grid-cols-3" style={{ border: `2px solid ${RULE}` }}>
            <div className="col-span-2 row-span-2 flex items-center justify-center py-6" style={{ background: FOREST, color: LIME, borderRight: `2px solid ${RULE}` }}>
              <span style={{ fontFamily: NUM, fontSize: 120, lineHeight: 0.9 }}>{pad2(inv.date.day)}</span>
            </div>
            <div className="flex flex-col justify-center p-3" style={{ borderBottom: `2px solid ${RULE}` }}>
              <span style={label}>{t.date}</span>
              <span className="mt-1 text-[17px] font-extrabold uppercase">{inv.month}</span>
            </div>
            <div className="flex flex-col justify-center p-3">
              <span style={label}>{inv.date.year}</span>
              <span className="mt-1 text-[15px] font-bold capitalize">{inv.weekday}</span>
            </div>
            <div className="col-span-3 flex items-center justify-between p-3" style={{ borderTop: `2px solid ${RULE}`, background: LIME }}>
              <span style={label}>{t.startsAt}</span>
              <span style={{ fontFamily: NUM, fontSize: 26 }}>{inv.date.time ?? "—"}</span>
            </div>
          </div>
          {cd && cd.state !== "past" && (
            <div {...rv("rise", 100)} className="mt-6">
              <p style={label}>{cd.state === "today" ? t.today : t.countdown}</p>
              {cd.state === "before" && (
                <div className="mt-2 grid grid-cols-4" style={{ border: `2px solid ${RULE}` }}>
                  {cd.parts.map((v, i) => (
                    <div key={i} className="px-2 py-3" style={{ borderLeft: i ? `2px solid ${RULE}` : undefined, background: i === 3 ? LIME : undefined }}>
                      <p style={{ fontSize: 30, fontWeight: 900, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{i ? pad2(v) : v}</p>
                      <p className="mt-1" style={{ ...label, fontSize: 9.5 }}>{t.unitsShort[i]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {inv.calendar && (
            <div className="mt-6">
              <Block href={inv.calendar} external>{t.addToCalendar}</Block>
            </div>
          )}
        </section>
      )}

      {/* ─── PROGRAM ─── */}
      {inv.has.program && (
        <section id={S.program} className="px-5 py-14 scroll-mt-12" style={{ background: INK, color: PAPER }}>
          <div className="mb-8">
            <div className="flex items-center justify-between pb-2" style={{ borderBottom: `2px solid ${PAPER}` }}>
              <span style={{ ...label, fontWeight: 800, color: LIME }}>{nums.program}</span>
              <span style={label}>{t.program}</span>
            </div>
            <h2 {...rv("left")} className="mt-5" style={{ fontWeight: 900, fontSize: fit(t.programFull, 11, 52), lineHeight: 0.92, textTransform: "uppercase", letterSpacing: "-0.02em" }}>
              {t.programFull}
            </h2>
          </div>
          {inv.program.map((p, i) => (
            <div key={i} {...rv("rise", i * 80)} className="flex items-center gap-4 py-4" style={{ borderBottom: "1px solid rgba(241,240,234,0.25)" }}>
              <span className="px-2 py-1" style={{ fontFamily: NUM, fontSize: 18, background: LIME, color: INK, minWidth: 82, textAlign: "center" }}>{p.time || "—"}</span>
              <span className="text-[17px] font-semibold">{p.title}</span>
            </div>
          ))}
        </section>
      )}

      {/* ─── VENUE ─── */}
      {inv.has.venue && (
        <section id={S.venue} className="px-5 py-14 scroll-mt-12">
          <Head n={nums.venue} label={t.venue} title={inv.venueName ?? t.venueFull} />
          {inv.venuePhoto && (
            <div {...rv("curtain")} className="relative">
              <div className="relative">
                <img src={inv.venuePhoto} alt="" loading="lazy" className="block aspect-[16/10] w-full object-cover" style={{ filter: "grayscale(1) contrast(1.1)" }} />
                <span className="absolute inset-0 mix-blend-multiply" style={{ background: LIME }} />
              </div>
            </div>
          )}
          {inv.venueAddress && <p {...rv("rise")} className="mt-5 text-[18px] font-semibold">{inv.venueAddress}</p>}
          <div {...rv("rise")} className="mt-5" style={{ border: `2px solid ${RULE}` }}>
            <GoogleMapEmbed location={wedding.latitude} address={inv.venueAddress} height={210} radius={0} accentColor={INK} />
          </div>
          {inv.location.mapsUrl && (
            <div className="mt-4">
              <Block href={inv.location.mapsUrl} external>{t.route}</Block>
            </div>
          )}
        </section>
      )}

      <Marquee text={ticker} bg={LIME} fg={INK} />

      {/* ─── COUPLE ─── */}
      {inv.has.couple && (
        <section id={S.couple} className="px-5 py-14 scroll-mt-12">
          <Head n={nums.couple} label={t.couple} title={inv.coupleLine} />
          {inv.couple.length > 0 && (
            <div className="grid grid-cols-2" style={{ border: `2px solid ${RULE}` }}>
              {inv.couple.map((p, i) => (
                <figure key={i} {...rv("rise", i * 120)} style={{ borderLeft: i ? `2px solid ${RULE}` : undefined }}>
                  {p.photo ? <img src={p.photo} alt={p.name} loading="lazy" className="block aspect-[3/4] w-full object-cover" /> : <div className="aspect-[3/4]" style={{ background: FOREST }} />}
                  <figcaption className="p-3" style={{ borderTop: `2px solid ${RULE}` }}>
                    <p className="text-[18px] font-black uppercase">{p.name}</p>
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" style={{ ...label, color: MUTED }}>
                        {p.handle} ↗
                      </a>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {inv.poem && (
            <blockquote {...rv("left")} className="mt-8 pl-4" style={{ borderLeft: `6px solid ${LIME}`, fontSize: 22, fontWeight: 700, lineHeight: 1.35 }}>
              {inv.poem.split("\n").map((l, i) => (
                <span key={i} className="block">{l}</span>
              ))}
            </blockquote>
          )}
        </section>
      )}

      {/* ─── GALLERY ─── */}
      {inv.has.gallery && (
        <section id={S.gallery} className="px-5 py-14 scroll-mt-12">
          <Head n={nums.gallery} label={t.gallery} title={t.galleryTitle} />
          <div className="grid grid-cols-2 gap-[2px]" style={{ background: INK, border: `2px solid ${RULE}` }}>
            {inv.gallery.map((src, i) => (
              <button key={i} type="button" onClick={() => setView(i)} {...rv("zoom", (i % 2) * 100)} className={`relative block ${i === 0 && inv.gallery.length % 2 ? "col-span-2" : ""}`}>
                <img src={src} alt="" loading="lazy" className={`block w-full object-cover ${i === 0 && inv.gallery.length % 2 ? "aspect-[16/10]" : "aspect-square"}`} />
                <span className="absolute left-0 top-0 px-2 py-1" style={{ ...label, fontWeight: 800, background: LIME }}>{pad2(i + 1)}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ─── INFO ─── */}
      {inv.has.info && (
        <section id={S.info} className="px-5 py-14 scroll-mt-12">
          <Head n={nums.info} label={t.info} title={t.infoTitle} />
          {inv.info.map((it, i) => (
            <div key={i} {...rv("rise", i * 80)} className="grid grid-cols-[48px_1fr] gap-3 py-4" style={{ borderTop: `2px solid ${RULE}` }}>
              <span style={{ fontFamily: NUM, fontSize: 22 }}>{pad2(i + 1)}</span>
              <div>
                <p style={{ ...label, color: FOREST, fontWeight: 800 }}>{it.title}</p>
                <p className="mt-1 text-[16px] leading-snug">{it.text}</p>
              </div>
            </div>
          ))}
          {inv.tel && (
            <div className="mt-4">
              <Block href={inv.tel} dark={false}>{t.call} · {inv.phone}</Block>
            </div>
          )}
        </section>
      )}

      <CanvasDivider kind="dotwave" colors={[INK, "#8BC34A"]} height={46} />

      {/* ─── RSVP: three blocks ─── */}
      <section id={S.rsvp} className="px-5 py-14 scroll-mt-12">
        <Head n={nums.rsvp} label={t.rsvp} title={t.rsvpTitle} />
        <div ref={rsvpBox} {...rv("rise")}>
          {rsvp.done ? (
            <div className="p-6" style={{ background: LIME, border: `2px solid ${RULE}` }}>
              <p style={{ fontSize: 46, fontWeight: 900, textTransform: "uppercase", lineHeight: 0.9 }}>{rsvp.t.thanks}</p>
              <p className="mt-3 text-[16px] font-semibold">{rsvp.t.received}</p>
              <button type="button" onClick={rsvp.again} className="mt-5" style={{ ...label, borderBottom: `2px solid ${INK}` }}>
                {rsvp.t.another} →
              </button>
            </div>
          ) : (
            <>
              <p className="text-[16px]" style={{ color: MUTED }}>{t.rsvpHint}</p>
              <label className="mt-6 block">
                <span style={label}>{rsvp.t.name}</span>
                <input
                  value={rsvp.name}
                  onChange={(e) => rsvp.setName(e.target.value)}
                  placeholder={rsvp.t.namePlaceholder}
                  className="mt-1 w-full bg-transparent py-2 text-[26px] font-extrabold uppercase outline-none placeholder:text-[#BFC2B9]"
                  style={{ borderBottom: `3px solid ${INK}` }}
                />
              </label>
              <p className="mt-8" style={label}>{rsvp.t.question}</p>
              <div role="radiogroup" className="mt-2" style={{ border: `2px solid ${RULE}` }}>
                {rsvp.t.options.map((o, i) => {
                  const on = rsvp.status === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => rsvp.setStatus(o.value)}
                      className="flex w-full items-center gap-4 px-4 py-4 text-left transition-colors"
                      style={{ borderTop: i ? `2px solid ${RULE}` : undefined, background: on ? INK : "transparent", color: on ? LIME : INK }}
                    >
                      <span style={{ fontFamily: NUM, fontSize: 18 }}>{pad2(i + 1)}</span>
                      <span className="text-[20px] font-black uppercase">{o.label}</span>
                      <span className="ml-auto text-xl">{on ? "●" : "○"}</span>
                    </button>
                  );
                })}
              </div>
              {rsvp.error && <p className="mt-2 text-[13px] font-semibold text-red-700">{rsvp.error}</p>}
              <button
                type="button"
                onClick={rsvp.submit}
                disabled={!rsvp.canSubmit}
                className="mt-4 flex w-full items-center justify-between px-5 py-5 transition-opacity disabled:opacity-40"
                style={{ background: LIME, border: `2px solid ${RULE}`, fontSize: 20, fontWeight: 900, textTransform: "uppercase" }}
              >
                {rsvp.loading ? rsvp.t.sending : rsvp.t.send}
                <span aria-hidden>→</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* ─── WISHES ─── */}
      <section id={S.wishes} className="scroll-mt-12 py-14">
        <div className="px-5">
          <Head n={nums.wishes} label={t.wishes} title={t.wishesTitle} />
        </div>
        {wishes.list.length > 0 && <Marquee text={wishes.list.slice(0, 6).map((m) => `${m.message} — ${m.sender_name}`).join("  ✺  ")} bg={LIME} fg={INK} />}
        <div className="px-5">
          <div {...rv("rise")} className="mt-6" style={{ border: `2px solid ${RULE}` }}>
            <input
              value={wishes.name}
              onChange={(e) => wishes.setName(e.target.value)}
              placeholder={wishes.t.namePlaceholder}
              aria-label={wishes.t.name}
              className="w-full bg-transparent px-4 py-3 text-[16px] font-bold outline-none"
              style={{ borderBottom: `2px solid ${RULE}` }}
            />
            <textarea
              value={wishes.text}
              onChange={(e) => wishes.setText(e.target.value)}
              placeholder={wishes.t.messagePlaceholder}
              aria-label={wishes.t.message}
              rows={4}
              maxLength={WISH_MAX}
              className="w-full resize-none bg-transparent px-4 py-3 text-[16px] outline-none"
            />
            <div className="flex items-stretch" style={{ borderTop: `2px solid ${RULE}` }}>
              <span className="flex flex-1 items-center px-4" style={{ ...label, color: wishes.error ? "#b91c1c" : MUTED }}>
                {wishes.error || (wishes.sent ? wishes.t.sent : `${wishes.text.length}/${WISH_MAX}`)}
              </span>
              <button type="button" onClick={wishes.submit} disabled={!wishes.canSubmit} className="px-6 py-4 disabled:opacity-40" style={{ ...label, fontSize: 13, fontWeight: 900, background: INK, color: LIME }}>
                {wishes.loading ? wishes.t.sending : `${wishes.t.send} →`}
              </button>
            </div>
          </div>

          <ol className="mt-8">
            {wishes.list.length === 0 && <p className="py-6 text-[18px] font-bold" style={{ color: MUTED }}>{wishes.t.empty}</p>}
            {(showAll ? wishes.list : wishes.list.slice(0, 5)).map((m, i) => (
              <li key={m.id} className="grid grid-cols-[48px_1fr] gap-3 py-4" style={{ borderTop: `2px solid ${RULE}` }}>
                <span style={{ fontFamily: NUM, fontSize: 18 }}>{pad2(i + 1)}</span>
                <div>
                  <p className="flex items-baseline justify-between gap-2">
                    <span className="text-[15px] font-black uppercase">{m.sender_name}</span>
                    <span style={{ ...label, fontSize: 9.5, color: MUTED }}>{wishes.date(m.created_at)}</span>
                  </p>
                  <p className="mt-1 whitespace-pre-line break-words text-[15.5px] leading-snug">{m.message}</p>
                </div>
              </li>
            ))}
          </ol>
          {wishes.list.length > 5 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-2 w-full py-3" style={{ ...label, border: `2px solid ${RULE}` }}>
              {showAll ? wishes.t.less : wishes.t.more(wishes.list.length - 5)}
            </button>
          )}
        </div>
      </section>

      {/* ─── FOOTER: giant menu ─── */}
      <footer className="px-5 pt-12 pb-24" style={{ background: FOREST, color: PAPER }}>
        <p style={{ ...label, color: LIME }}>{t.menu}</p>
        <nav aria-label={t.menu} className="mt-3">
          {inv.sections.map((s, i) => (
            <button key={s.id} type="button" onClick={() => goTo(s.id)} className="group flex w-full items-center justify-between py-2.5 text-left" style={{ borderTop: "1px solid rgba(241,240,234,0.25)" }}>
              <span className="flex items-baseline gap-3">
                <span style={{ ...label, fontSize: 10, color: LIME }}>{pad2(i + 1)}</span>
                <span className="text-[26px] font-black uppercase leading-none group-hover:text-[#D4F36B]">{s.label}</span>
              </span>
              <span aria-hidden>↗</span>
            </button>
          ))}
        </nav>
        <p className="mt-12" style={{ fontWeight: 900, fontSize: fit(t.footer, 13, 64), lineHeight: 0.9, textTransform: "uppercase", letterSpacing: "-0.03em", color: LIME }}>
          {t.footer}
        </p>
        <div className="mt-6 flex items-center justify-between" style={{ ...label, borderTop: "1px solid rgba(241,240,234,0.25)", paddingTop: 12 }}>
          <span>{inv.coupleLine}</span>
          <button type="button" onClick={() => goTo(S.hero)}>↑ {t.toTop}</button>
        </div>
      </footer>

      {view !== null && <Lightbox urls={inv.gallery} index={view} onClose={() => setView(null)} onIndex={setView} closeLabel={t.close} />}
    </div>
  );
}

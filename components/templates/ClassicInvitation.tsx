"use client";

/* Shared single-column invitation layout used by Template7 (Midnight) and
   Template8 (Terracotta). Each template passes a theme (colours, fonts,
   ornaments); the layout handles both languages, the map, countdown,
   RSVP, wishes and music the same way for both. */

import { useRef, useState } from "react";
import type { Wedding } from "@/lib/supabase";
import MessageSection from "@/components/MessageSection";
import RSVPSection from "@/components/RSVPSection";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import Countdown from "./Countdown";
import FloatingMusic from "./FloatingMusic";
import WeddingProgram from "./WeddingProgram";
import CinematicHero from "./CinematicHero";
import { rv } from "./motion";
import {
  FaInstagram,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaDirections,
  FaRegClock,
  FaRegCalendarAlt,
} from "react-icons/fa";
import {
  pickLang,
  parseWeddingDate,
  formatWeddingDateLong,
  formatWeddingDateDots,
  resolveVenueLocation,
  resolveSongSrc,
  telHref,
  instagramHref,
  decodeHtmlEntities,
  type Lang,
} from "@/lib/wedding-utils";

export type ClassicTheme = {
  dark: boolean;
  /** Page background (any CSS background). */
  background: string;
  /** Solid colour the hero photo fades into (usually the page colour). */
  fade: string;
  stripe: string;
  heroImageOpacity: number;
  heroFallback: string;
  /** "r, g, b" tint over the full-screen hero photo, and the colour of its lines/frame */
  heroTint: string;
  heroAccent: string;
  title: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
  line: string;
  card: string;
  cardBorder: string;
  /** Glyph between the names, e.g. "✦" or "❧". */
  ornament: string;
  /** Glyph used in section dividers. */
  divider: string;
  displayFont: string;
  labelFont: string;
  bodyFont: string;
  fontImport: string;
  stars?: boolean;
  /** Little corner brackets on cards (Midnight style). */
  cornerFrames?: boolean;
  song: "man" | "women" | "jasjubailar" | "akhbosaga" | "toijiri";
};

const TEXT: Record<
  Lang,
  {
    eyebrow: string;
    organizer: string;
    gallery: string;
    couple: string;
    dateTime: string;
    venue: string;
    contact: string;
    rsvpTitle: string;
    rsvpSubtitle: string;
    wishes: string;
    locked: string;
    directions: string;
    call: string;
  }
> = {
  kk: {
    eyebrow: "Үйлену тойына шақыру",
    organizer: "Той иелері",
    gallery: "Суреттер жиынтығы",
    couple: "Жас жұбайлар",
    dateTime: "Күні және уақыты",
    venue: "Той өтетін орын",
    contact: "Байланыс",
    rsvpTitle: "Тойға келетініңізді растаңыз",
    rsvpSubtitle: "Өтініш, жауабыңызды алдын ала беріңіз",
    wishes: "Тілектер мен лебіздер",
    locked: "Төлем төленбеген",
    directions: "Жол сілтеу",
    call: "Хабарласу",
  },
  mn: {
    eyebrow: "Хуримын урилга",
    organizer: "Хуримын эзэд",
    gallery: "Зургийн цомог",
    couple: "Хосын зургууд",
    dateTime: "Огноо ба цаг",
    venue: "Хурим болох газар",
    contact: "Холбоо барих",
    rsvpTitle: "Хуримд ирэхээ баталгаажуулна уу",
    rsvpSubtitle: "Хариугаа урьдчилан мэдэгдэнэ үү",
    wishes: "Ерөөл, хүсэлтүүд",
    locked: "Төлбөр төлөгдөөгүй",
    directions: "Чиглэл авах",
    call: "Холбогдох",
  },
};

/** Deterministic 0..1 values so server and client render the same stars. */
const seeded = (i: number, salt: number) =>
  (((i + 1) * 9301 + salt * 49297) % 233280) / 233280;

export default function ClassicInvitation({
  wedding,
  lang: initialLang,
  theme: th,
}: {
  wedding: Wedding;
  lang: Lang;
  theme: ClassicTheme;
}) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const t = TEXT[lang];
  const L = (v: string | null | undefined) => pickLang(v, lang) || null;

  const date = formatWeddingDateLong(wedding.wedding_date, lang) || null;
  const time = parseWeddingDate(wedding.wedding_date)?.time ?? null;
  const dots = formatWeddingDateDots(wedding.wedding_date);

  const organizer = L(wedding.organizer);
  const venueName = L(wedding.venue_name);
  const venueAddress = L(wedding.venue_address);
  const description1 = L(wedding.description1);
  const description2 = L(wedding.description2);
  // extra5 is the song choice, not information for guests.
  const extras = [wedding.extra1, wedding.extra2, wedding.extra3, wedding.extra4]
    .map(L)
    .filter(Boolean) as string[];

  const location = resolveVenueLocation(
    wedding.latitude,
    wedding.longitude,
    venueAddress,
  );
  const tel = telHref(wedding.phone);
  const link1 = instagramHref(wedding.link1);
  const link2 = instagramHref(wedding.link2);
  const gallery = (wedding.gallery_urls || []).filter(Boolean) as string[];

  if (String(wedding.payment) === "2") {
    return (
      <div
        className="fixed inset-0 flex items-center justify-center"
        style={{ background: "#000", zIndex: 9999 }}
      >
        <p style={{ color: "#fff", fontSize: 22, fontFamily: th.displayFont }}>
          🔒 {t.locked}
        </p>
      </div>
    );
  }

  const label: React.CSSProperties = {
    fontFamily: th.labelFont,
    fontSize: 11,
    letterSpacing: "0.26em",
    textTransform: "uppercase",
    fontWeight: 600,
    color: th.muted,
  };
  const card: React.CSSProperties = {
    position: "relative",
    background: th.card,
    border: `1px solid ${th.cardBorder}`,
    borderRadius: 18,
  };

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{ background: th.background, fontFamily: th.bodyFont, color: th.text }}
    >
      <style dangerouslySetInnerHTML={{ __html: th.fontImport }} />

      <FloatingMusic
        src={resolveSongSrc(wedding.extra5, th.song)}
        color={th.dark ? th.title : th.accent}
        background={th.dark ? "rgba(13,21,37,0.85)" : "rgba(255,255,255,0.9)"}
      />

      <div className="h-1.5" style={{ background: th.stripe }} />

      {/* ─── HERO ─── */}
      <CinematicHero
        offset={6}
        photo={wedding.main_photo_url}
        eyebrow={t.eyebrow}
        names={[wedding.male_name, wedding.female_name]}
        joiner={th.ornament}
        date={dots ? `${dots}${time ? `  ·  ${time}` : ""}` : null}
        cue={lang === "mn" ? "Доош гүйлгэнэ үү" : "Төмен түсіңіз"}
        theme={
          th.dark
            ? {
                // night sky: photo fills the screen, names glow at the bottom
                tint: th.heroTint,
                text: "#ffffff",
                soft: "rgba(255, 255, 255, 0.86)",
                accent: th.heroAccent,
                nameFont: th.displayFont,
                nameStyle: { fontStyle: "italic", fontSize: "clamp(46px, 13.5vw, 64px)" },
                labelFont: th.labelFont,
                fallback: th.heroFallback,
                frame: "double",
              }
            : {
                // paper: photo in an arched window, names printed below it
                layout: "window",
                tint: th.heroTint,
                text: th.title,
                soft: th.muted,
                accent: th.accent,
                nameFont: th.displayFont,
                nameStyle: { fontStyle: "italic" },
                labelFont: th.labelFont,
                paper: th.background,
                fallback: th.heroFallback,
              }
        }
      >
        {th.stars && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {Array.from({ length: 34 }, (_, i) => (
              <span
                key={i}
                className={`absolute rounded-full ${i % 3 === 0 ? "deco-breathe" : ""}`}
                style={{
                  background: "#fff",
                  width: 1 + seeded(i, 1) * 2,
                  height: 1 + seeded(i, 1) * 2,
                  top: `${seeded(i, 2) * 100}%`,
                  left: `${seeded(i, 3) * 100}%`,
                  opacity: 0.2 + seeded(i, 4) * 0.6,
                  animationDelay: `${-seeded(i, 5) * 4}s`,
                }}
              />
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => setLang((l) => (l === "kk" ? "mn" : "kk"))}
          aria-label="Тіл / Хэл"
          className="absolute"
          style={{
            ...label,
            top: 22,
            right: 22,
            zIndex: 5,
            fontSize: 10,
            letterSpacing: "0.08em",
            color: th.dark ? "#fff" : th.title,
            background: th.dark ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.6)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            padding: "6px 10px",
            borderRadius: 999,
            border: "none",
          }}
        >
          <span style={{ opacity: lang === "kk" ? 1 : 0.5 }}>ҚАЗ</span>
          <span style={{ opacity: 0.4 }}> / </span>
          <span style={{ opacity: lang === "mn" ? 1 : 0.5 }}>МОН</span>
        </button>
      </CinematicHero>

      {/* ─── INVITATION TEXT ─── */}
      {description1 && (
        <div {...rv("blur")} className="mx-5 mt-10 text-center">
          <span style={{ fontFamily: th.displayFont, fontSize: 56, lineHeight: 0.5, color: th.line }}>“</span>
          <p
            className="italic whitespace-pre-line"
            style={{
              fontFamily: th.displayFont,
              fontSize: 20,
              lineHeight: 1.7,
              color: th.text,
              marginTop: 8,
            }}
          >
            {decodeHtmlEntities(description1)}
          </p>
        </div>
      )}

      {/* ─── ORGANIZER ─── */}
      {organizer && (
        <div {...rv("rise")} className="mx-5 mt-10 text-center">
          <p style={{ ...label, marginBottom: 10 }}>{t.organizer}</p>
          <div className="px-5 py-5" style={card}>
            <p
              className="whitespace-pre-line"
              style={{ fontFamily: th.displayFont, fontSize: 22, color: th.title, lineHeight: 1.5 }}
            >
              {organizer}
            </p>
            {th.cornerFrames && <Corners color={th.line} />}
          </div>
        </div>
      )}

      <Divider glyph={th.divider} color={th.line} glyphColor={th.muted} />

      {/* ─── DETAILS CARD ─── */}
      <div {...rv("rise")} className="mx-5">
        <div className="p-6 space-y-6" style={card}>

          {(date || time) && (
            <div className="text-center">
              <p style={{ ...label, marginBottom: 8 }}>{t.dateTime}</p>
              {date && (
                <p
                  className="italic flex items-center justify-center gap-2"
                  style={{ fontFamily: th.displayFont, fontSize: 26, color: th.title }}
                >
                  <FaRegCalendarAlt size={14} style={{ color: th.muted }} />
                  {date}
                </p>
              )}
              {time && (
                <div
                  className="mt-3 mx-auto w-fit flex items-center gap-2 px-4 py-1.5"
                  style={{
                    border: `1px solid ${th.cardBorder}`,
                    borderRadius: 999,
                    background: th.dark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.6)",
                  }}
                >
                  <FaRegClock size={12} style={{ color: th.muted }} />
                  <span
                    style={{
                      fontFamily: th.labelFont,
                      fontWeight: 600,
                      letterSpacing: "0.16em",
                      fontSize: 15,
                      color: th.title,
                    }}
                  >
                    {time}
                  </span>
                </div>
              )}
              <div className="mt-6">
                <Countdown
                  dateStr={wedding.wedding_date}
                  lang={lang}
                  color={th.title}
                  mutedColor={th.muted}
                  tileBackground={th.dark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.65)"}
                  tileBorder={th.cardBorder}
                  numberFont={th.displayFont}
                  labelFont={th.labelFont}
                />
              </div>
            </div>
          )}

          {(venueName || venueAddress || location.mapsUrl) && (
            <div className="text-center pt-6" style={{ borderTop: `1px solid ${th.cardBorder}` }}>
              <p style={{ ...label, marginBottom: 8 }}>{t.venue}</p>
              {venueName && (
                <p className="italic" style={{ fontFamily: th.displayFont, fontSize: 26, color: th.title }}>
                  {venueName}
                </p>
              )}
              {venueAddress && (
                <p className="mt-1 inline-flex items-start gap-1.5" style={{ fontSize: 15, color: th.text }}>
                  <FaMapMarkerAlt size={12} style={{ color: th.muted, marginTop: 4, flexShrink: 0 }} />
                  {venueAddress}
                </p>
              )}
              {location.embedUrl && (
                <div className="mt-4">
                  <GoogleMapEmbed
                    address={venueAddress}
                    location={wedding.latitude}
                    longitude={wedding.longitude}
                    accentColor={th.dark ? "#1A2E50" : th.accent}
                    height={190}
                  />
                </div>
              )}
              <div className="mt-4 flex gap-3">
                {location.mapsUrl && (
                  <a
                    href={location.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3"
                    style={{
                      ...label,
                      fontSize: 11,
                      letterSpacing: "0.16em",
                      color: th.onAccent,
                      background: th.accent,
                      borderRadius: 999,
                    }}
                  >
                    <FaDirections size={15} />
                    {t.directions}
                  </a>
                )}
                {tel && (
                  <a
                    href={tel}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3"
                    style={{
                      ...label,
                      fontSize: 11,
                      letterSpacing: "0.16em",
                      color: th.title,
                      border: `1px solid ${th.cardBorder}`,
                      borderRadius: 999,
                    }}
                  >
                    <FaPhoneAlt size={12} />
                    {t.call}
                  </a>
                )}
              </div>
            </div>
          )}

          {wedding.phone && (
            <div className="text-center pt-6" style={{ borderTop: `1px solid ${th.cardBorder}` }}>
              <p style={{ ...label, marginBottom: 6 }}>{t.contact}</p>
              <a href={tel ?? undefined} style={{ fontFamily: th.displayFont, fontSize: 22, color: th.title }}>
                {wedding.phone}
              </a>
            </div>
          )}

          {extras.length > 0 && (
            <ul className="pt-6 space-y-3" style={{ borderTop: `1px solid ${th.cardBorder}` }}>
              {extras.map((e, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span style={{ color: th.muted, fontSize: 12, marginTop: 3 }}>{th.ornament}</span>
                  <p className="whitespace-pre-line" style={{ fontSize: 17, lineHeight: 1.6, color: th.text }}>
                    {e}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {wedding.photo5_url && (
            <div className="pt-6" style={{ borderTop: `1px solid ${th.cardBorder}` }}>
              <img
                src={wedding.photo5_url}
                alt=""
                className="w-full object-cover"
                style={{ borderRadius: 14, opacity: th.dark ? 0.85 : 1 }}
              />
            </div>
          )}
          {th.cornerFrames && <Corners color={th.line} />}
        </div>
      </div>

      {/* ─── PROGRAMME ─── */}
      <div {...rv("rise")} className="mx-5 mt-6">
        <WeddingProgram
          program={wedding.program}
          lang={lang}
          theme={{
            title: th.title,
            text: th.text,
            muted: th.muted,
            accent: th.accent,
            line: th.line,
            card: th.card,
            cardBorder: th.cardBorder,
            displayFont: th.displayFont,
            bodyFont: th.labelFont,
            labelFont: th.labelFont,
          }}
          radius={18}
        />
      </div>

      {/* ─── GALLERY ─── */}
      {gallery.length > 0 && (
        <div {...rv("zoom")} className="mt-12">
          <p className="text-center" style={{ ...label, marginBottom: 14 }}>
            {t.gallery}
          </p>
          <Swiper urls={gallery} theme={th} />
        </div>
      )}

      {/* ─── POEM ─── */}
      {description2 && (
        <>
          <Divider glyph={th.divider} color={th.line} glyphColor={th.muted} />
          <p
            className="mx-6 text-center italic whitespace-pre-line"
            style={{ fontFamily: th.displayFont, fontSize: 20, lineHeight: 1.8, color: th.text }}
          >
            {decodeHtmlEntities(description2)}
          </p>
        </>
      )}

      {/* ─── COUPLE ─── */}
      {(wedding.photo3_url || wedding.photo4_url || link1 || link2) && (
        <div {...rv("rise")} {...rv("blur")} className="mx-5 mt-12">
          <p className="text-center" style={{ ...label, marginBottom: 14 }}>
            {t.couple}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { photo: wedding.photo3_url, link: link1, name: wedding.male_name },
              { photo: wedding.photo4_url, link: link2, name: wedding.female_name },
            ].map((p, i) =>
              p.photo || p.link ? (
                <div key={i} className="flex flex-col gap-2">
                  {p.photo && (
                    <div
                      className="overflow-hidden aspect-[3/4]"
                      style={{ borderRadius: 14, border: `1px solid ${th.cardBorder}` }}
                    >
                      <img
                        src={p.photo}
                        alt={p.name}
                        className="w-full h-full object-cover"
                        style={{ opacity: th.dark ? 0.88 : 1 }}
                      />
                    </div>
                  )}
                  {p.link && (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 py-2.5"
                      style={{
                        fontFamily: th.labelFont,
                        fontSize: 13,
                        fontWeight: 600,
                        color: th.title,
                        border: `1px solid ${th.cardBorder}`,
                        borderRadius: 999,
                        background: th.card,
                      }}
                    >
                      <FaInstagram size={15} />
                      {p.name}
                    </a>
                  )}
                </div>
              ) : null,
            )}
          </div>
        </div>
      )}

      {/* ─── RSVP ─── */}
      <div {...rv("rise")} className="mx-5 mt-14">
        <div className="text-center mb-5">
          <p className="italic" style={{ fontFamily: th.displayFont, fontSize: 28, color: th.title }}>
            {t.rsvpTitle}
          </p>
          <p style={{ fontSize: 15, color: th.muted, marginTop: 4 }}>{t.rsvpSubtitle}</p>
        </div>
        <div className="px-1 pt-2">
          <RSVPSection
            weddingId={wedding.id}
            accentColor={th.accent}
            lightColor={th.dark ? "#0D1525" : "#fff7f0"}
            lang={lang}
            dark={th.dark}
          />
          {th.cornerFrames && <Corners color={th.line} />}
        </div>
      </div>

      {/* ─── WISHES ─── */}
      <div {...rv("rise")} className="mx-5 mt-12">
        <p className="text-center italic mb-5" style={{ fontFamily: th.displayFont, fontSize: 28, color: th.title }}>
          {t.wishes}
        </p>
        <MessageSection
          weddingId={wedding.id}
          accentColor={th.accent}
          lightColor={th.dark ? "#0D1525" : "#fff7f0"}
          lang={lang}
          dark={th.dark}
        />
      </div>

      {/* ─── FOOTER ─── */}
      <div {...rv("fade")} className="text-center pt-6 pb-16">
        <Divider glyph={th.divider} color={th.line} glyphColor={th.muted} />
        <p style={{ ...label, fontSize: 13, color: th.title }}>
          {wedding.male_name} & {wedding.female_name}
        </p>
        {date && <p style={{ ...label, fontSize: 11, marginTop: 6, letterSpacing: "0.14em" }}>{date}</p>}
      </div>

      <div className="h-1.5" style={{ background: th.stripe }} />
    </div>
  );
}

function Divider({ glyph, color, glyphColor }: { glyph: string; color: string; glyphColor: string }) {
  return (
    <div className="flex items-center gap-3 mx-8 my-10">
      <div className="h-px flex-1" style={{ background: `linear-gradient(to right, transparent, ${color})` }} />
      <span style={{ color: glyphColor, fontSize: 16 }}>{glyph}</span>
      <div className="h-px flex-1" style={{ background: `linear-gradient(to left, transparent, ${color})` }} />
    </div>
  );
}

/** Decorative corner brackets. Rendered last inside a card, with margin 0 so a
    parent's space-y-* spacing can't push them out of place. */
function Corners({ color }: { color: string }) {
  const base: React.CSSProperties = { position: "absolute", width: 16, height: 16, borderColor: color };
  return (
    <span aria-hidden className="pointer-events-none" style={{ position: "absolute", inset: 0, margin: 0 }}>
      <span style={{ ...base, top: 6, left: 6, borderTop: "1px solid", borderLeft: "1px solid" }} />
      <span style={{ ...base, top: 6, right: 6, borderTop: "1px solid", borderRight: "1px solid" }} />
      <span style={{ ...base, bottom: 6, left: 6, borderBottom: "1px solid", borderLeft: "1px solid" }} />
      <span style={{ ...base, bottom: 6, right: 6, borderBottom: "1px solid", borderRight: "1px solid" }} />
    </span>
  );
}

function Swiper({ urls, theme: th }: { urls: string[]; theme: ClassicTheme }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const child = c as HTMLElement;
      const d = Math.abs(child.offsetLeft + child.offsetWidth / 2 - center);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setActive(best);
  };

  const go = (i: number) => {
    const el = ref.current;
    const child = el?.children[i] as HTMLElement | undefined;
    if (!el || !child) return;
    el.scrollTo({
      left: child.offsetLeft - (el.clientWidth - child.offsetWidth) / 2,
      behavior: "smooth",
    });
  };

  return (
    <>
      <div
        ref={ref}
        onScroll={onScroll}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-5 pb-2"
        style={{ scrollbarWidth: "none" }}
      >
        {urls.map((url, i) => (
          <div
            key={i}
            className="snap-center flex-shrink-0 overflow-hidden"
            style={{
              width: "78%",
              maxWidth: 320,
              height: 340,
              borderRadius: 16,
              border: `1px solid ${th.cardBorder}`,
            }}
          >
            <img
              src={url}
              alt=""
              loading="lazy"
              className="w-full h-full object-cover"
              style={{ opacity: th.dark ? 0.9 : 1 }}
            />
          </div>
        ))}
      </div>
      {urls.length > 1 && (
        <div className="flex justify-center gap-1.5 mt-3">
          {urls.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${i + 1}`}
              onClick={() => go(i)}
              className="rounded-full transition-all"
              style={{
                width: active === i ? 18 : 6,
                height: 6,
                background: th.accent,
                opacity: active === i ? 1 : 0.3,
                border: "none",
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}

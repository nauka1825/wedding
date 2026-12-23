"use client";

/**
 * Template 5 — "Sage": a modern, editorial wedding invitation.
 * Ivory paper, sage and deep-olive accents, oversized light serif type
 * (Noto Serif Display) with a clean grotesque (Onest) — both cover every
 * Kazakh letter. Numbered sections, giant date numerals on a dark block,
 * a bento photo grid with a full-screen viewer, and scroll-in motion
 * shared with the other templates (./motion).
 */
import { useState, type CSSProperties } from "react";
import type { Wedding } from "@/lib/supabase";
import MessageSection from "@/components/MessageSection";
import RSVPSection from "@/components/RSVPSection";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import Countdown from "./Countdown";
import FloatingMusic from "./FloatingMusic";
import { rv, RevealWords } from "./motion";
import Lightbox from "./Lightbox";
import { FaInstagram } from "react-icons/fa";
import { FiArrowDown, FiArrowUpRight, FiCalendar, FiMapPin, FiPhone } from "react-icons/fi";
import {
  pickLang,
  parseWeddingDate,
  resolveVenueLocation,
  formatWeddingDateDots,
  telHref,
  instagramHref,
  decodeHtmlEntities,
  kazGenitive,
  kazWith,
  MONTHS,
  WEEKDAYS,
  parseProgram,
  programTitle,
  resolveSongSrc,
  type Lang,
} from "@/lib/wedding-utils";

/* ─── Design tokens ─── */
const PAPER = "#F4F2EC";
const CARD = "#FBFAF6";
const SAND = "#E8E4D9";
const SAGE = "#A3B18A";
const SAGE_DEEP = "#5B6B4E";
const INK = "#26301F";
const MUTED = "#6F7766";
const LINE = "rgba(38, 48, 31, 0.14)";
const DARK = "#2E3A29";
const ON_DARK = "#F4F2EC";

const SERIF = "'Noto Serif Display', 'Cormorant Garamond', Georgia, serif";
const SANS = "'Onest', 'Montserrat', system-ui, sans-serif";
const FONT_IMPORT =
  "@import url('https://fonts.googleapis.com/css2?family=Noto+Serif+Display:ital,wght@0,200;0,300;0,400;0,500;1,300;1,400&family=Onest:wght@300;400;500;600;700&display=swap');";

/* ─── Texts ─── */
const T = {
  kk: {
    eyebrow: "Үйлену тойы",
    invitation: "Шақыру",
    date: "Той күні",
    program: "Той бағдарламасы",
    venue: "Той өтетін орын",
    hosts: "Той иелері",
    gallery: "Сәттер",
    couple: "Жұбайлар",
    info: "Білген жөн",
    rsvp: "Жауап",
    rsvpTitle: "Келетініңізді растаңыз",
    rsvpHint: "Тойға келетін-келмейтініңізді алдын ала хабарлауыңызды сұраймыз.",
    wishes: "Тілектер",
    startsAt: "Басталуы",
    dayLabel: "Апта күні",
    addToCalendar: "Күнтізбеге қосу",
    route: "Жол сілтеу",
    call: "Қоңырау шалу",
    cue: "Төмен түсіңіз",
    footer: "Сіздерді асыға күтеміз!",
    close: "Жабу",
    paymentLocked: "Төлем төленбеген",
    greeting: (m: string, f: string) =>
      `Құрметті ағайын-туыс, дос-жарандар! Сіздерді ${m} ${kazWith(m)} ${f}${kazGenitive(f)} үйлену тойының қадірлі қонағы болуға шақырамыз.`,
  },
  mn: {
    eyebrow: "Хурим",
    invitation: "Урилга",
    date: "Хуримын өдөр",
    program: "Хуримын хөтөлбөр",
    venue: "Болох газар",
    hosts: "Хуримын эзэд",
    gallery: "Дурсамж",
    couple: "Хос",
    info: "Анхаарах зүйлс",
    rsvp: "Хариу",
    rsvpTitle: "Ирэхээ баталгаажуулна уу",
    rsvpHint: "Хуримд ирэх эсэхээ урьдчилан мэдэгдэнэ үү.",
    wishes: "Ерөөл",
    startsAt: "Эхлэх цаг",
    dayLabel: "Гараг",
    addToCalendar: "Календарьт нэмэх",
    route: "Чиглэл авах",
    call: "Залгах",
    cue: "Доош гүйлгэнэ үү",
    footer: "Таныг хүлээж байна!",
    close: "Хаах",
    paymentLocked: "Төлбөр төлөгдөөгүй",
    greeting: (m: string, f: string) =>
      `Эрхэм хүндэт ахан дүүс, найз нөхөд өө! ${m}, ${f} нарын хуримын баярт хүндэт зочноор урьж байна.`,
  },
} satisfies Record<Lang, unknown>;

const pad2 = (n: number) => String(n).padStart(2, "0");
const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` }) as CSSProperties;

const label: CSSProperties = {
  fontFamily: SANS,
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: "0.26em",
  textTransform: "uppercase",
};

/** Google Calendar "add event" link (5 hours long, in the guest's own timezone). */
function calendarHref(raw: string | null | undefined, title: string, location: string | null) {
  const p = parseWeddingDate(raw);
  if (!p) return null;
  const [h, m] = (p.time ?? "18:00").split(":").map(Number);
  const start = new Date(Date.UTC(p.year, p.month, p.day, h, m));
  const end = new Date(start.getTime() + 5 * 3600 * 1000);
  const fmt = (x: Date) => x.toISOString().replace(/[-:]/g, "").slice(0, 15);
  return (
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(title)}&dates=${fmt(start)}/${fmt(end)}` +
    (location ? `&location=${encodeURIComponent(location)}` : "")
  );
}

/** "@handle" from an Instagram URL, or "Instagram" when there is no handle. */
function instagramLabel(href: string) {
  const handle = href.replace(/\/+$/, "").split("/").pop() || "";
  return handle && !/instagram\.com$/i.test(handle) ? `@${handle}` : "Instagram";
}

/* ─── Small building blocks ─── */

function SectionHead({
  n,
  label: text,
  title,
  dark = false,
}: {
  n: string;
  label: string;
  title?: string | null;
  dark?: boolean;
}) {
  return (
    <div className="mb-8">
      <div {...rv("fade")} className="flex items-center gap-3">
        <span style={{ fontFamily: SERIF, fontSize: 15, fontStyle: "italic", color: dark ? SAGE : SAGE_DEEP }}>
          {n}
        </span>
        <span className="h-px flex-1" style={{ background: dark ? "rgba(244,242,236,0.2)" : LINE }} />
        <span style={{ ...label, fontSize: 10, color: dark ? "rgba(244,242,236,0.7)" : MUTED }}>{text}</span>
      </div>
      {title && (
        <RevealWords
          as="h2"
          text={title}
          style={{
            fontFamily: SERIF,
            fontWeight: 300,
            fontSize: "clamp(32px, 9.5vw, 44px)",
            lineHeight: 1.08,
            letterSpacing: "-0.015em",
            color: dark ? ON_DARK : INK,
            margin: "18px 0 0",
          }}
        />
      )}
    </div>
  );
}

/** Rotating circular text badge; also the "scroll down" button of the hero. */
function RotatingBadge({ text, onClick, ariaLabel }: { text: string; onClick: () => void; ariaLabel: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="relative block"
      style={{ width: 104, height: 104, borderRadius: "50%", background: "none", border: 0, padding: 0, cursor: "pointer" }}
    >
      <svg viewBox="0 0 100 100" className="deco-spin absolute inset-0" style={{ animationDuration: "24s" }} aria-hidden>
        <defs>
          <path id="t5-badge-path" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
        </defs>
        <circle cx="50" cy="50" r="49" fill={CARD} />
        <circle cx="50" cy="50" r="48.5" fill="none" stroke={LINE} />
        <text fill={INK} style={{ fontFamily: SANS, fontSize: 8.4, fontWeight: 600 }}>
          <textPath href="#t5-badge-path" textLength={230} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="absolute inset-0 flex items-center justify-center" style={{ color: SAGE_DEEP }} aria-hidden>
        <span
          className="flex items-center justify-center"
          style={{ width: 40, height: 40, borderRadius: "50%", background: SAGE + "33" }}
        >
          <FiArrowDown className="deco-bob" size={18} />
        </span>
      </span>
    </button>
  );
}

function PillLink({
  href,
  children,
  filled = false,
  dark = false,
  external = false,
}: {
  href: string;
  children: React.ReactNode;
  filled?: boolean;
  dark?: boolean;
  external?: boolean;
}) {
  const fg = dark ? ON_DARK : INK;
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center justify-center gap-2 rounded-full transition-transform active:scale-95"
      style={{
        fontFamily: SANS,
        fontSize: 13,
        fontWeight: 600,
        padding: "13px 20px",
        background: filled ? fg : "transparent",
        color: filled ? (dark ? INK : PAPER) : fg,
        border: `1px solid ${filled ? fg : dark ? "rgba(244,242,236,0.35)" : LINE}`,
      }}
    >
      {children}
    </a>
  );
}

/* ─── Template ─── */

export default function Template5({
  wedding,
  defaultLang = "kk",
}: {
  wedding: Wedding;
  defaultLang?: Lang;
}) {
  const [lang, setLang] = useState<Lang>(defaultLang);
  const [viewer, setViewer] = useState<number | null>(null);
  const t = T[lang];

  const male = (wedding.male_name || "").trim();
  const female = (wedding.female_name || "").trim();
  const initials = [male, female].filter(Boolean).map((n) => n[0].toUpperCase()).join(" & ");

  const date = parseWeddingDate(wedding.wedding_date);
  const dots = formatWeddingDateDots(wedding.wedding_date).replace(/ · /g, ".");

  const venueName = pickLang(wedding.venue_name, lang) || null;
  const venueAddress = pickLang(wedding.venue_address, lang) || null;
  const organizer = pickLang(wedding.organizer, lang) || null;
  const desc1 = decodeHtmlEntities(pickLang(wedding.description1, lang)) || null;
  const desc2 = decodeHtmlEntities(pickLang(wedding.description2, lang)) || null;
  const extras = [wedding.extra1, wedding.extra2, wedding.extra3, wedding.extra4]
    .map((x) => pickLang(x, lang))
    .filter(Boolean) as string[];
  const program = parseProgram(wedding.program);

  const location = resolveVenueLocation(wedding.latitude, wedding.longitude, venueAddress);
  const tel = telHref(wedding.phone);
  const link1 = instagramHref(wedding.link1);
  const link2 = instagramHref(wedding.link2);
  const gallery = (wedding.gallery_urls || []).filter(Boolean) as string[];
  const couple = [
    { photo: wedding.photo3_url, name: male, link: link1 },
    { photo: wedding.photo4_url, name: female, link: link2 },
  ].filter((p) => p.photo || p.link);

  const calHref = calendarHref(
    wedding.wedding_date,
    `${male} & ${female} — ${t.eyebrow}`,
    [venueName, venueAddress].filter(Boolean).join(", ") || null,
  );
  const isPaymentLocked = String(wedding.payment) === "2";

  // Section numbers follow the sections that are actually shown.
  let counter = 0;
  const num = () => pad2(++counter);

  const scrollPastHero = () =>
    document.getElementById("t5-invitation")?.scrollIntoView({ behavior: "smooth", block: "start" });

  const badgeText = `${t.eyebrow} • ${dots || initials} • ${t.eyebrow} • ${dots || initials} • `.toUpperCase();

  return (
    <div style={{ background: PAPER, color: INK, fontFamily: SANS, minHeight: "100vh", overflowX: "hidden" }}>
      <style dangerouslySetInnerHTML={{ __html: FONT_IMPORT }} />

      {isPaymentLocked && (
        <div className="fixed inset-0 flex items-center justify-center" style={{ background: "#000", zIndex: 9999 }}>
          <p style={{ color: "#fff", fontSize: 22, fontFamily: SERIF }}>{t.paymentLocked}</p>
        </div>
      )}

      <FloatingMusic src={resolveSongSrc(wedding.extra5, "man")} color={INK} background="rgba(251,250,246,0.92)" />

      {/* ─── HERO ─── */}
      <section
        id="section-hero"
        className="relative flex flex-col"
        style={{ minHeight: "100svh", padding: "18px 20px 72px" }}
      >
        <div className="hero-in flex items-center justify-between" style={d(80)}>
          <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 20, color: INK }}>{initials}</span>
          <div
            className="flex items-center rounded-full"
            style={{ border: `1px solid ${LINE}`, padding: 3, background: CARD }}
            role="group"
            aria-label="Тіл / Хэл"
          >
            {(["kk", "mn"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className="rounded-full"
                style={{
                  ...label,
                  fontSize: 10,
                  letterSpacing: "0.12em",
                  padding: "6px 11px",
                  border: 0,
                  background: lang === l ? INK : "transparent",
                  color: lang === l ? PAPER : MUTED,
                }}
              >
                {l === "kk" ? "ҚАЗ" : "МОН"}
              </button>
            ))}
          </div>
        </div>

        <p className="hero-in" style={{ ...label, ...d(250), color: SAGE_DEEP, margin: "34px 0 0" }}>
          {t.eyebrow}
          {date ? ` — ${date.year}` : ""}
        </p>

        <h1
          style={{
            fontFamily: SERIF,
            fontWeight: 300,
            fontSize: "clamp(50px, 15vw, 76px)",
            lineHeight: 0.98,
            letterSpacing: "-0.025em",
            color: INK,
            margin: "12px 0 0",
            overflowWrap: "anywhere",
          }}
        >
          <span className="hero-in block" style={d(400)}>
            {male}
          </span>
          {male && female && (
            <span
              className="hero-in block"
              style={{ ...d(600), fontStyle: "italic", color: SAGE_DEEP, fontSize: "0.5em", paddingLeft: "22%", margin: "0.06em 0" }}
            >
              &amp;
            </span>
          )}
          <span className="hero-in block text-right" style={d(800)}>
            {female}
          </span>
        </h1>

        <div className="relative hero-in" style={{ ...d(500), marginTop: 26, flex: 1, minHeight: 330 }}>
          <div className="absolute inset-0 overflow-hidden" style={{ borderRadius: 28, background: SAND }}>
            {wedding.main_photo_url && (
              <img
                src={wedding.main_photo_url}
                alt=""
                className="hero-kenburns w-full h-full object-cover"
                style={{ display: "block" }}
              />
            )}
            <div
              className="absolute inset-0"
              style={{ background: "linear-gradient(180deg, transparent 55%, rgba(20,26,16,0.45) 100%)" }}
            />
          </div>
          {(dots || date?.time) && (
            <div
              className="absolute"
              style={{
                left: 16,
                bottom: 20,
                padding: "10px 16px",
                borderRadius: 999,
                background: "rgba(251,250,246,0.86)",
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
                fontFamily: SANS,
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: "0.16em",
                color: INK,
              }}
            >
              {dots}
              {date?.time ? ` · ${date.time}` : ""}
            </div>
          )}
          {/* inside the photo, so it never sits under the music button at the screen's bottom edge */}
          <div className="absolute" style={{ right: 12, bottom: 12 }}>
            <RotatingBadge text={badgeText} onClick={scrollPastHero} ariaLabel={t.cue} />
          </div>
        </div>
      </section>

      {/* ─── INVITATION ─── */}
      <section id="t5-invitation" style={{ padding: "64px 24px 56px" }}>
        <SectionHead n={num()} label={t.invitation} />
        <RevealWords
          as="p"
          text={desc1 || t.greeting(male, female)}
          style={{ fontFamily: SERIF, fontWeight: 300, fontSize: 22, lineHeight: 1.55, color: INK, margin: 0 }}
        />
      </section>

      {/* ─── DATE ─── */}
      {date && (
        <section id="section-details" style={{ background: DARK, color: ON_DARK, padding: "72px 24px" }}>
          <SectionHead n={num()} label={t.date} dark />
          <div {...rv("rise")} className="flex items-end gap-4">
            <span
              style={{
                fontFamily: SERIF,
                fontWeight: 200,
                fontSize: "clamp(120px, 36vw, 160px)",
                lineHeight: 0.8,
                letterSpacing: "-0.05em",
              }}
            >
              {date.day}
            </span>
            <div style={{ paddingBottom: 8 }}>
              <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 30, margin: 0, lineHeight: 1.1 }}>
                {MONTHS[lang][date.month]}
              </p>
              <p style={{ ...label, fontSize: 11, color: "rgba(244,242,236,0.7)", margin: "8px 0 0" }}>{date.year}</p>
            </div>
          </div>

          <div
            {...rv("rise", 120)}
            className="grid grid-cols-2"
            style={{
              marginTop: 34,
              borderTop: "1px solid rgba(244,242,236,0.18)",
              borderBottom: "1px solid rgba(244,242,236,0.18)",
            }}
          >
            <div style={{ padding: "18px 0" }}>
              <p style={{ ...label, fontSize: 10, color: "rgba(244,242,236,0.6)", margin: 0 }}>{t.startsAt}</p>
              <p style={{ fontFamily: SERIF, fontWeight: 300, fontSize: 34, margin: "6px 0 0" }}>{date.time ?? "—"}</p>
            </div>
            <div style={{ padding: "18px 0 18px 18px", borderLeft: "1px solid rgba(244,242,236,0.18)" }}>
              <p style={{ ...label, fontSize: 10, color: "rgba(244,242,236,0.6)", margin: 0 }}>{t.dayLabel}</p>
              <p style={{ fontFamily: SERIF, fontWeight: 300, fontSize: 26, margin: "10px 0 0", textTransform: "capitalize" }}>
                {WEEKDAYS[lang][date.weekday]}
              </p>
            </div>
          </div>

          <div {...rv("rise", 200)} style={{ marginTop: 30 }}>
            <Countdown
              dateStr={wedding.wedding_date}
              lang={lang}
              color={ON_DARK}
              mutedColor="rgba(244,242,236,0.6)"
              tileBackground="rgba(255,255,255,0.05)"
              tileBorder="rgba(244,242,236,0.16)"
              numberFont={SERIF}
              labelFont={SANS}
            />
          </div>

          {calHref && (
            <div {...rv("fade", 250)} style={{ marginTop: 28 }}>
              <PillLink href={calHref} dark external>
                <FiCalendar size={16} /> {t.addToCalendar}
              </PillLink>
            </div>
          )}
        </section>
      )}

      {/* ─── PROGRAMME ─── */}
      {program.length > 0 && (
        <section style={{ padding: "72px 24px 40px" }}>
          <SectionHead n={num()} label={t.program} />
          <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {program.map((item, i) => (
              <li
                key={i}
                {...rv("rise", i * 90)}
                className="grid items-baseline"
                style={{
                  gridTemplateColumns: "96px 1fr",
                  padding: "20px 0",
                  borderTop: `1px solid ${LINE}`,
                  borderBottom: i === program.length - 1 ? `1px solid ${LINE}` : undefined,
                }}
              >
                <span style={{ fontFamily: SERIF, fontWeight: 300, fontSize: 30, letterSpacing: "-0.02em", color: INK }}>
                  {item.time || "—"}
                </span>
                <span style={{ fontFamily: SANS, fontSize: 15, lineHeight: 1.45, color: INK }}>
                  {programTitle(item, lang)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* ─── VENUE ─── */}
      {(venueName || venueAddress || location.embedUrl || tel) && (
        <section style={{ padding: "56px 24px 24px" }}>
          <SectionHead n={num()} label={t.venue} title={venueName} />
          {venueAddress && (
            <p
              {...rv("rise")}
              className="flex items-start gap-2"
              style={{ fontSize: 15, lineHeight: 1.5, color: MUTED, margin: "-12px 0 24px" }}
            >
              <FiMapPin size={17} style={{ flexShrink: 0, marginTop: 2, color: SAGE_DEEP }} />
              {venueAddress}
            </p>
          )}
          {wedding.photo5_url && (
            <div {...rv("curtain")} style={{ marginBottom: 14 }}>
              <div className="overflow-hidden" style={{ borderRadius: 24, aspectRatio: "16 / 10" }}>
                <img src={wedding.photo5_url} alt="" className="w-full h-full object-cover" style={{ display: "block" }} />
              </div>
            </div>
          )}
          {location.embedUrl && (
            <div {...rv("zoom")}>
              <GoogleMapEmbed
                address={venueAddress}
                location={wedding.latitude}
                longitude={wedding.longitude}
                height={230}
                radius={24}
                accentColor={SAGE_DEEP}
              />
            </div>
          )}
          <div {...rv("rise", 120)} className="flex flex-wrap gap-3" style={{ marginTop: 18 }}>
            {location.mapsUrl && (
              <PillLink href={location.mapsUrl} filled external>
                {t.route} <FiArrowUpRight size={16} />
              </PillLink>
            )}
            {tel && (
              <PillLink href={tel}>
                <FiPhone size={15} /> {t.call}
              </PillLink>
            )}
          </div>
        </section>
      )}

      {/* ─── HOSTS ─── */}
      {organizer && (
        <section style={{ padding: "48px 20px" }}>
          <div
            {...rv("zoom")}
            className="text-center"
            style={{ background: SAGE + "2e", borderRadius: 32, padding: "40px 24px" }}
          >
            <p style={{ ...label, fontSize: 10, color: SAGE_DEEP, margin: 0 }}>
              {num()} · {t.hosts}
            </p>
            <p
              style={{
                fontFamily: SERIF,
                fontStyle: "italic",
                fontWeight: 300,
                fontSize: 28,
                lineHeight: 1.3,
                color: INK,
                margin: "16px 0 0",
                whiteSpace: "pre-line",
              }}
            >
              {organizer}
            </p>
          </div>
        </section>
      )}

      {/* ─── GALLERY ─── */}
      {gallery.length > 0 && (
        <section id="section-gallery" style={{ padding: "48px 20px" }}>
          <div style={{ padding: "0 4px" }}>
            <SectionHead n={num()} label={t.gallery} />
          </div>
          <div className="grid grid-cols-2 gap-2" style={{ gridAutoRows: 150 }}>
            {gallery.map((url, i) => {
              // bento: the first photo is tall; a leftover last photo spans the full width
              const tall = gallery.length >= 3 && i === 0;
              const wide = gallery.length >= 3 && gallery.length % 2 === 0 && i === gallery.length - 1;
              return (
                <div
                  key={url + i}
                  {...rv("zoom", (i % 4) * 80)}
                  style={{ gridRow: tall ? "span 2" : undefined, gridColumn: wide ? "span 2" : undefined }}
                >
                  <button
                    type="button"
                    onClick={() => setViewer(i)}
                    className="block w-full h-full overflow-hidden"
                    style={{ borderRadius: 18, border: 0, padding: 0, background: SAND }}
                    aria-label={`${t.gallery} ${i + 1}`}
                  >
                    <img
                      src={url}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                      style={{ display: "block" }}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ─── COUPLE + STORY ─── */}
      {(couple.length > 0 || desc2) && (
        <section style={{ padding: "48px 24px" }}>
          <SectionHead n={num()} label={t.couple} />
          {couple.length > 0 && (
            <div className={`grid gap-3 ${couple.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
              {couple.map((p, i) => (
                <figure key={i} {...rv(i === 0 ? "left" : "right", i * 100)} style={{ margin: 0 }}>
                  {p.photo && (
                    <div className="overflow-hidden" style={{ borderRadius: 22, aspectRatio: "3 / 4", background: SAND }}>
                      <img src={p.photo} alt="" className="w-full h-full object-cover" style={{ display: "block" }} />
                    </div>
                  )}
                  <figcaption style={{ marginTop: 12 }}>
                    <p style={{ fontFamily: SERIF, fontSize: 22, fontWeight: 400, margin: 0, color: INK }}>{p.name}</p>
                    {p.link && (
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5"
                        style={{ fontSize: 12, fontWeight: 500, color: SAGE_DEEP, marginTop: 4 }}
                      >
                        <FaInstagram size={13} /> {instagramLabel(p.link)}
                      </a>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {desc2 && (
            <blockquote style={{ margin: couple.length ? "36px 0 0" : 0, padding: 0 }}>
              <span
                {...rv("zoom")}
                aria-hidden
                style={{ display: "block", fontFamily: SERIF, fontSize: 72, lineHeight: 0.6, color: SAGE, height: 34 }}
              >
                “
              </span>
              <RevealWords
                as="p"
                text={desc2}
                style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 300, fontSize: 20, lineHeight: 1.6, color: INK, margin: 0 }}
              />
            </blockquote>
          )}
        </section>
      )}

      {/* ─── GOOD TO KNOW ─── */}
      {extras.length > 0 && (
        <section style={{ padding: "48px 24px" }}>
          <SectionHead n={num()} label={t.info} />
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {extras.map((x, i) => (
              <li
                key={i}
                {...rv("rise", i * 90)}
                className="flex gap-4"
                style={{
                  padding: "18px 0",
                  borderTop: `1px solid ${LINE}`,
                  borderBottom: i === extras.length - 1 ? `1px solid ${LINE}` : undefined,
                }}
              >
                <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 18, color: SAGE_DEEP, minWidth: 28 }}>
                  {pad2(i + 1)}
                </span>
                <span style={{ fontSize: 15, lineHeight: 1.5, color: INK }}>{x}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ─── RSVP ─── */}
      <section id="section-rsvp" style={{ padding: "48px 20px" }}>
        <div style={{ padding: "0 4px" }}>
          <SectionHead n={num()} label={t.rsvp} title={t.rsvpTitle} />
          <p {...rv("rise")} style={{ fontSize: 14, lineHeight: 1.55, color: MUTED, margin: "-14px 0 22px" }}>
            {t.rsvpHint}
          </p>
        </div>
        <div {...rv("rise", 100)} style={{ padding: "0 4px" }}>
          <RSVPSection weddingId={wedding.id} accentColor={DARK} lang={lang} displayFont={SERIF} />
        </div>
      </section>

      {/* ─── WISHES ─── */}
      <section id="section-messages" style={{ padding: "24px 20px 56px" }}>
        <div style={{ padding: "0 4px" }}>
          <SectionHead n={num()} label={t.wishes} />
        </div>
        <div {...rv("rise")} style={{ padding: "0 4px" }}>
          <MessageSection weddingId={wedding.id} accentColor={DARK} lang={lang} displayFont={SERIF} showTitle={false} />
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="text-center" style={{ background: DARK, color: ON_DARK, padding: "72px 24px 120px" }}>
        <p {...rv("fade")} style={{ ...label, fontSize: 10, color: SAGE, margin: 0 }}>
          {t.footer}
        </p>
        <p
          {...rv("blur", 150)}
          style={{
            fontFamily: SERIF,
            fontWeight: 300,
            fontStyle: "italic",
            fontSize: "clamp(40px, 12vw, 56px)",
            lineHeight: 1.05,
            margin: "18px 0 0",
          }}
        >
          {male}
          {male && female ? " & " : ""}
          {female}
        </p>
        {dots && (
          <p {...rv("fade", 300)} style={{ ...label, fontSize: 12, color: "rgba(244,242,236,0.7)", margin: "20px 0 0" }}>
            {dots}
          </p>
        )}
      </footer>

      {viewer !== null && (
        <Lightbox urls={gallery} index={viewer} onIndex={setViewer} onClose={() => setViewer(null)} closeLabel={t.close} />
      )}
    </div>
  );
}

"use client";

/**
 * Template 1 — "Romantic": a modern, airy romantic invitation.
 * Blush paper, rose and deep-wine accents, Playfair italic headings, Mulish
 * text and a touch of handwriting (Bad Script) — all three cover every Kazakh
 * letter. Arched hero photo with floating hearts, a month calendar where a
 * heart draws itself around the day, an alternating timeline, a swipeable
 * gallery and flat (card-less) RSVP and wishes. Scroll-in motion is shared
 * with the other templates (./motion).
 */
import { useState, type CSSProperties } from "react";
import type { Wedding } from "@/lib/supabase";
import MessageSection from "@/components/MessageSection";
import RSVPSection from "@/components/RSVPSection";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import Countdown from "./Countdown";
import FloatingMusic from "./FloatingMusic";
import Lightbox from "./Lightbox";
import { rv, RevealWords } from "./motion";
import { FaInstagram } from "react-icons/fa";
import { FiArrowUpRight, FiMapPin, FiPhone } from "react-icons/fi";
import {
  pickLang,
  parseWeddingDate,
  resolveVenueLocation,
  formatWeddingDateDots,
  formatWeddingDateLong,
  telHref,
  instagramHref,
  decodeHtmlEntities,
  kazGenitive,
  kazWith,
  WEEKDAYS,
  parseProgram,
  programTitle,
  resolveSongSrc,
} from "@/lib/wedding-utils";

export type Lang = "kk" | "mn";

/* ─── Design tokens ─── */
const PAPER = "#FBF6F4";
const BLUSH = "#F5E6E4";
const ROSE = "#C98B95";
const ROSE_SOFT = "#E9C6CB";
const WINE = "#5E2A3E";
const INK = "#2E2226";
const MUTED = "#8A767B";
const LINE = "rgba(94, 42, 62, 0.15)";

const DISPLAY = "'Playfair', Georgia, serif";
const BODY = "'Mulish', 'Montserrat', system-ui, sans-serif";
const SCRIPT = "'Bad Script', cursive";
const FONT_IMPORT =
  "@import url('https://fonts.googleapis.com/css2?family=Playfair:ital,wght@0,400;0,500;1,400;1,500&family=Mulish:wght@300;400;500;600;700&family=Bad+Script&display=swap');";

/* ─── Texts ─── */
const T = {
  kk: {
    married: "Біз үйленеміз!",
    eyebrow: "Үйлену тойына шақыру",
    invitation: "Шақыру",
    greeting: (m: string, f: string) =>
      `Құрметті ағайын-туыс, құда-жекжат, дос-жарандар! Сіздерді ${m} ${kazWith(m)} ${f}${kazGenitive(f)} шаңырақ көтеру тойының қадірлі қонағы болуға шақырамыз.`,
    saveDate: "Той күні",
    startsAt: "Басталуы",
    program: "Той бағдарламасы",
    venue: "Той өтетін орын",
    route: "Жол сілтеу",
    call: "Қоңырау шалу",
    hosts: "Той иелері",
    gallery: "Біздің сәттер",
    couple: "Жас жұбайлар",
    info: "Қонақтарға ескерту",
    rsvpTitle: "Келетініңізді растаңыз",
    rsvpHint: "Тойға келетін-келмейтініңізді алдын ала хабарлауыңызды сұраймыз.",
    wishes: "Тілектер",
    wishesHint: "Жас жұбайларға жылы тілегіңізді қалдырыңыз.",
    footer: "Сіздерді күтеміз!",
    cue: "Төмен",
    weekdaysShort: ["Дс", "Сс", "Ср", "Бс", "Жм", "Сн", "Жс"],
    close: "Жабу",
    paymentLocked: "Төлем төленбеген",
  },
  mn: {
    married: "Бид гэрлэнэ!",
    eyebrow: "Хуримын урилга",
    invitation: "Урилга",
    greeting: (m: string, f: string) =>
      `Эрхэм хүндэт ахан дүүс, худ ураг, найз нөхөд өө! ${m}, ${f} нарын хуримын баярт хүндэт зочноор урьж байна.`,
    saveDate: "Хуримын өдөр",
    startsAt: "Эхлэх цаг",
    program: "Хуримын хөтөлбөр",
    venue: "Болох газар",
    route: "Чиглэл авах",
    call: "Залгах",
    hosts: "Хуримын эзэд",
    gallery: "Бидний дурсамж",
    couple: "Шинэ хос",
    info: "Зочдод санамж",
    rsvpTitle: "Ирэхээ баталгаажуулна уу",
    rsvpHint: "Хуримд ирэх эсэхээ урьдчилан мэдэгдэнэ үү.",
    wishes: "Ерөөл",
    wishesHint: "Шинэ хосод ерөөлөө үлдээгээрэй.",
    footer: "Таныг хүлээж байна!",
    cue: "Доош",
    weekdaysShort: ["Да", "Мя", "Лх", "Пү", "Ба", "Бя", "Ня"],
    close: "Хаах",
    paymentLocked: "Төлбөр төлөгдөөгүй",
  },
} satisfies Record<Lang, unknown>;

const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` }) as CSSProperties;
const label: CSSProperties = {
  fontFamily: BODY,
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: "0.24em",
  textTransform: "uppercase",
};
const HEART = "M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.5 1.2 4.3 2.4.8-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z";

function Heart({ size = 12, color = ROSE, fill = true }: { size?: number; color?: string; fill?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ display: "block" }}>
      <path d={HEART} fill={fill ? color : "none"} stroke={color} strokeWidth={fill ? 0 : 1.4} />
    </svg>
  );
}

/** Centred section title: small rose kicker, italic title written in word by word, heart rule. */
function Heading({ title, kicker }: { title: string; kicker?: string }) {
  return (
    <div className="text-center" style={{ marginBottom: 36 }}>
      {kicker && (
        <p {...rv("fade")} style={{ ...label, color: ROSE, margin: 0 }}>
          {kicker}
        </p>
      )}
      <RevealWords
        as="h2"
        text={title}
        style={{
          fontFamily: DISPLAY,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: "clamp(32px, 9vw, 40px)",
          lineHeight: 1.15,
          color: WINE,
          margin: kicker ? "10px 0 0" : 0,
        }}
      />
      <div {...rv("zoom", 250)} className="flex items-center justify-center gap-2" style={{ marginTop: 14 }}>
        <span style={{ width: 28, height: 1, background: ROSE_SOFT }} />
        <Heart size={11} />
        <span style={{ width: 28, height: 1, background: ROSE_SOFT }} />
      </div>
    </div>
  );
}

/** Month grid of the wedding month; a heart draws itself around the day when scrolled into view. */
function MonthCalendar({ year, month, day, weekdays }: { year: number; month: number; day: number; weekdays: string[] }) {
  const offset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7; // Monday first
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <div {...rv("zoom")} className="t1-cal grid grid-cols-7" style={{ rowGap: 6, maxWidth: 340, margin: "0 auto" }}>
      {weekdays.map((w, i) => (
        <span key={w} className="text-center" style={{ ...label, fontSize: 10, letterSpacing: "0.08em", color: i >= 5 ? ROSE : MUTED, paddingBottom: 8 }}>
          {w}
        </span>
      ))}
      {cells.map((n, i) => (
        <span
          key={i}
          className="relative flex items-center justify-center"
          style={{
            height: 40,
            fontFamily: BODY,
            fontSize: 15,
            fontWeight: n === day ? 700 : 400,
            color: n === day ? WINE : n ? INK : "transparent",
          }}
        >
          {n === day && (
            <svg className="absolute" width="46" height="44" viewBox="0 0 24 24" aria-hidden style={{ overflow: "visible" }}>
              <path d={HEART} pathLength={100} fill={`${ROSE}26`} stroke={ROSE} strokeWidth="1" />
            </svg>
          )}
          <span className="relative">{n ?? ""}</span>
        </span>
      ))}
    </div>
  );
}

/* ─── Template ─── */

export default function Template1({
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
  const dots = formatWeddingDateDots(wedding.wedding_date);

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
  const gallery = (wedding.gallery_urls || []).filter(Boolean) as string[];
  const couple = [
    { photo: wedding.photo3_url, name: male, link: instagramHref(wedding.link1) },
    { photo: wedding.photo4_url, name: female, link: instagramHref(wedding.link2) },
  ];
  const couplePhotos = couple.filter((p) => p.photo);
  const hasCouple = couple.some((p) => p.photo || p.link);
  const isPaymentLocked = String(wedding.payment) === "2";

  const scrollPastHero = () =>
    document.getElementById("t1-invitation")?.scrollIntoView({ behavior: "smooth", block: "start" });

  const section = (extra?: CSSProperties): CSSProperties => ({ padding: "64px 24px", ...extra });

  return (
    <div style={{ background: PAPER, color: INK, fontFamily: BODY, minHeight: "100vh", overflowX: "hidden" }}>
      <style
        dangerouslySetInnerHTML={{
          __html: `${FONT_IMPORT}
            @keyframes t1-float { 0% { translate: 0 0; opacity: 0; } 15% { opacity: .85; } 100% { translate: var(--dx, 0px) -46svh; opacity: 0; } }
            .t1-float { animation: t1-float var(--dur, 9s) ease-in var(--delay, 0s) infinite; }
            .t1-cal svg path { stroke-dasharray: 100; stroke-dashoffset: 100; fill-opacity: 0; transition: stroke-dashoffset 1.8s ease .5s, fill-opacity 1s ease 1.6s; }
            .t1-cal[data-shown] svg path { stroke-dashoffset: 0; fill-opacity: 1; }
            .t1-noscroll { scrollbar-width: none; } .t1-noscroll::-webkit-scrollbar { display: none; }
            @media (prefers-reduced-motion: reduce) { .t1-float { animation: none; opacity: 0; } .t1-cal svg path { stroke-dashoffset: 0; fill-opacity: 1; } }`,
        }}
      />

      {isPaymentLocked && (
        <div className="fixed inset-0 flex items-center justify-center" style={{ background: "#000", zIndex: 9999 }}>
          <p style={{ color: "#fff", fontSize: 22, fontFamily: DISPLAY }}>{t.paymentLocked}</p>
        </div>
      )}

      <FloatingMusic src={resolveSongSrc(wedding.extra5, "man")} color={WINE} background="rgba(251,246,244,0.92)" />

      {/* ─── HERO ─── */}
      <section id="section-hero" className="relative" style={{ minHeight: "100svh" }}>
        <div
          className="hero-in relative overflow-hidden"
          style={{ ...d(0), height: "57svh", minHeight: 360, clipPath: "ellipse(150% 100% at 50% 0%)", background: BLUSH }}
        >
          {wedding.main_photo_url && (
            <img
              src={wedding.main_photo_url}
              alt=""
              className="hero-kenburns absolute inset-0 w-full h-full object-cover"
              style={{ display: "block" }}
            />
          )}
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(180deg, rgba(46,20,30,0.45) 0%, rgba(46,20,30,0) 30%, rgba(94,42,62,0) 70%, rgba(94,42,62,0.25) 100%)" }}
          />
          {/* hearts drifting up over the photo */}
          {[8, 22, 37, 55, 68, 81, 92].map((left, i) => (
            <span
              key={left}
              className="t1-float absolute"
              style={{
                left: `${left}%`,
                bottom: -20,
                ["--dur" as string]: `${8 + (i % 3) * 2.5}s`,
                ["--delay" as string]: `${i * 1.3}s`,
                ["--dx" as string]: `${(i % 2 ? 1 : -1) * (10 + i * 3)}px`,
                opacity: 0,
              }}
            >
              <Heart size={10 + (i % 3) * 5} color="rgba(255,255,255,0.85)" />
            </span>
          ))}
          <div className="absolute inset-x-0 top-0 flex items-center justify-between" style={{ padding: "18px 20px" }}>
            <span style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 20, color: "#fff" }}>{initials}</span>
            <div
              className="flex items-center rounded-full"
              role="group"
              aria-label="Тіл / Хэл"
              style={{ padding: 3, background: "rgba(255,255,255,0.22)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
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
                    letterSpacing: "0.1em",
                    padding: "6px 11px",
                    border: 0,
                    background: lang === l ? "#fff" : "transparent",
                    color: lang === l ? WINE : "#fff",
                  }}
                >
                  {l === "kk" ? "ҚАЗ" : "МОН"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center" style={{ padding: "22px 24px 28px" }}>
          <p className="hero-in" style={{ ...d(300), fontFamily: SCRIPT, fontSize: 26, color: ROSE, margin: 0 }}>
            {t.married}
          </p>
          <h1
            style={{
              fontFamily: DISPLAY,
              fontStyle: "italic",
              fontWeight: 400,
              fontSize: "clamp(44px, 12.5vw, 62px)",
              lineHeight: 1.02,
              color: WINE,
              margin: "4px 0 0",
              overflowWrap: "anywhere",
            }}
          >
            <span className="hero-in block" style={d(450)}>
              {male}
            </span>
            {male && female && (
              <span className="hero-in block" style={{ ...d(650), fontFamily: SCRIPT, fontStyle: "normal", fontSize: "0.55em", color: ROSE }}>
                &amp;
              </span>
            )}
            <span className="hero-in block" style={d(850)}>
              {female}
            </span>
          </h1>
          {dots && (
            <div className="flex items-center justify-center gap-3" style={{ marginTop: 18 }}>
              <span className="hero-line" style={{ ...d(1050), width: 34, height: 1, background: ROSE }} />
              <span className="hero-in" style={{ ...d(1150), fontSize: 13, fontWeight: 600, letterSpacing: "0.3em", color: INK }}>
                {dots}
              </span>
              <span className="hero-line" style={{ ...d(1050), width: 34, height: 1, background: ROSE }} />
            </div>
          )}
          <button
            type="button"
            onClick={scrollPastHero}
            className="hero-in inline-flex flex-col items-center gap-1"
            style={{ ...d(1500), marginTop: 20, background: "none", border: 0, color: MUTED, cursor: "pointer" }}
          >
            <span style={{ ...label, fontSize: 10 }}>{t.cue}</span>
            <svg className="scroll-cue" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </section>

      {/* ─── INVITATION ─── */}
      <section id="t1-invitation" className="text-center" style={section({ paddingTop: 40 })}>
        <p {...rv("fade")} style={{ ...label, color: ROSE, margin: 0 }}>
          {t.eyebrow}
        </p>
        <div {...rv("zoom", 150)} className="flex justify-center" style={{ margin: "16px 0 20px" }}>
          <Heart size={16} />
        </div>
        <RevealWords
          as="p"
          text={desc1 || t.greeting(male, female)}
          style={{ fontFamily: DISPLAY, fontSize: 19, lineHeight: 1.75, color: INK, margin: "0 auto", maxWidth: 520 }}
        />
      </section>

      {/* ─── DATE ─── */}
      {date && (
        <section id="section-details" style={section({ background: BLUSH })}>
          <Heading kicker={t.saveDate} title={formatWeddingDateLong(wedding.wedding_date, lang)} />
          <MonthCalendar year={date.year} month={date.month} day={date.day} weekdays={t.weekdaysShort} />
          <p
            {...rv("rise", 150)}
            className="text-center"
            style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 22, color: WINE, margin: "26px 0 0", textTransform: "capitalize" }}
          >
            {WEEKDAYS[lang][date.weekday]}
            {date.time ? ` · ${t.startsAt.toLowerCase()} ${date.time}` : ""}
          </p>
          <div {...rv("rise", 250)} style={{ marginTop: 26 }}>
            <Countdown
              dateStr={wedding.wedding_date}
              lang={lang}
              color={WINE}
              mutedColor={MUTED}
              tileBackground="transparent"
              tileBorder="transparent"
              numberFont={DISPLAY}
              labelFont={BODY}
            />
          </div>
        </section>
      )}

      {/* ─── PROGRAMME ─── */}
      {program.length > 0 && (
        <section style={section()}>
          <Heading title={t.program} />
          <ol className="relative" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            <span aria-hidden className="absolute" style={{ left: "50%", top: 10, bottom: 10, width: 1, background: LINE, translate: "-0.5px 0" }} />
            {program.map((item, i) => {
              const timeLeft = i % 2 === 0;
              const time = (
                <span style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 26, color: WINE }}>{item.time || "—"}</span>
              );
              const title = <span style={{ fontSize: 14, lineHeight: 1.45, color: INK }}>{programTitle(item, lang)}</span>;
              return (
                <li
                  key={i}
                  {...rv(timeLeft ? "left" : "right", 60)}
                  className="relative grid items-center"
                  style={{ gridTemplateColumns: "1fr 30px 1fr", padding: "14px 0" }}
                >
                  <div style={{ textAlign: "right", paddingRight: 10 }}>{timeLeft ? time : title}</div>
                  <span className="flex items-center justify-center" style={{ height: 30, background: PAPER }}>
                    <Heart size={13} />
                  </span>
                  <div style={{ textAlign: "left", paddingLeft: 10 }}>{timeLeft ? title : time}</div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* ─── VENUE ─── */}
      {(venueName || venueAddress || location.embedUrl || tel) && (
        <section style={section({ paddingTop: program.length ? 24 : 64 })}>
          <Heading title={t.venue} />
          {venueName && (
            <p {...rv("blur")} className="text-center" style={{ fontFamily: DISPLAY, fontSize: 26, color: WINE, margin: 0 }}>
              {venueName}
            </p>
          )}
          {venueAddress && (
            <p {...rv("rise", 100)} className="flex items-center justify-center gap-1.5" style={{ fontSize: 14, color: MUTED, margin: "8px 0 0" }}>
              <FiMapPin size={15} style={{ color: ROSE, flexShrink: 0 }} />
              {venueAddress}
            </p>
          )}
          {wedding.photo5_url && (
            <div {...rv("curtain")} style={{ marginTop: 24 }}>
              <div className="overflow-hidden" style={{ borderRadius: 24, aspectRatio: "16 / 10" }}>
                <img src={wedding.photo5_url} alt="" className="w-full h-full object-cover" style={{ display: "block" }} />
              </div>
            </div>
          )}
          {location.embedUrl && (
            <div {...rv("zoom")} style={{ marginTop: 14 }}>
              <GoogleMapEmbed
                address={venueAddress}
                location={wedding.latitude}
                longitude={wedding.longitude}
                height={220}
                radius={24}
                accentColor={WINE}
              />
            </div>
          )}
          <div {...rv("rise", 120)} className="flex flex-wrap justify-center gap-3" style={{ marginTop: 20 }}>
            {location.mapsUrl && (
              <a
                href={location.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full active:scale-95 transition-transform"
                style={{ padding: "13px 22px", background: WINE, color: "#fff", fontSize: 13, fontWeight: 700, letterSpacing: "0.04em" }}
              >
                {t.route} <FiArrowUpRight size={16} />
              </a>
            )}
            {tel && (
              <a
                href={tel}
                className="inline-flex items-center gap-2 rounded-full active:scale-95 transition-transform"
                style={{ padding: "13px 22px", border: `1px solid ${LINE}`, color: WINE, fontSize: 13, fontWeight: 700, letterSpacing: "0.04em" }}
              >
                <FiPhone size={15} /> {t.call}
              </a>
            )}
          </div>
        </section>
      )}

      {/* ─── HOSTS ─── */}
      {organizer && (
        <section className="text-center" style={section({ background: BLUSH })}>
          <p {...rv("fade")} style={{ ...label, color: ROSE, margin: 0 }}>
            {t.hosts}
          </p>
          <p
            {...rv("blur", 120)}
            style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 28, lineHeight: 1.3, color: WINE, margin: "14px 0 0", whiteSpace: "pre-line" }}
          >
            {organizer}
          </p>
        </section>
      )}

      {/* ─── GALLERY ─── */}
      {gallery.length > 0 && (
        <section id="section-gallery" style={section({ padding: "64px 0" })}>
          <div style={{ padding: "0 24px" }}>
            <Heading title={t.gallery} />
          </div>
          <div {...rv("rise")}>
            <div
              className="t1-noscroll flex gap-3 overflow-x-auto snap-x snap-mandatory"
              style={{ padding: "0 24px", scrollPaddingInline: 24 }}
            >
              {gallery.map((url, i) => (
                <button
                  key={url + i}
                  type="button"
                  onClick={() => setViewer(i)}
                  aria-label={`${t.gallery} ${i + 1}`}
                  className="shrink-0 snap-center overflow-hidden"
                  style={{ width: gallery.length === 1 ? "100%" : "74%", aspectRatio: "3 / 4", borderRadius: 24, border: 0, padding: 0, background: BLUSH }}
                >
                  <img src={url} alt="" loading="lazy" className="w-full h-full object-cover" style={{ display: "block" }} />
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── COUPLE + STORY ─── */}
      {(hasCouple || desc2) && (
        <section className="text-center" style={section({ paddingTop: gallery.length ? 24 : 64 })}>
          <Heading title={t.couple} />
          {couplePhotos.length > 0 && (
            <div {...rv("zoom")} className="relative flex items-center justify-center">
              {couplePhotos.map((p, i) => (
                <div
                  key={i}
                  className="overflow-hidden"
                  style={{
                    width: 148,
                    height: 148,
                    borderRadius: "50%",
                    border: `4px solid ${PAPER}`,
                    boxShadow: "0 10px 30px rgba(94,42,62,0.15)",
                    marginLeft: i ? -26 : 0,
                    background: BLUSH,
                  }}
                >
                  <img src={p.photo!} alt="" className="w-full h-full object-cover" style={{ display: "block" }} />
                </div>
              ))}
              {couplePhotos.length > 1 && (
                <span
                  className="absolute deco-breathe flex items-center justify-center"
                  style={{ bottom: -6, width: 38, height: 38, borderRadius: "50%", background: PAPER, boxShadow: "0 4px 14px rgba(94,42,62,0.15)" }}
                >
                  <Heart size={16} color={WINE} />
                </span>
              )}
            </div>
          )}
          <div {...rv("rise", 150)} className="grid grid-cols-2 gap-4" style={{ marginTop: 22 }}>
            {couple.map((p, i) => (
              <div key={i}>
                <p style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 22, color: WINE, margin: 0 }}>{p.name}</p>
                {p.link && (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5"
                    style={{ fontSize: 12, fontWeight: 600, color: ROSE, marginTop: 4 }}
                  >
                    <FaInstagram size={13} /> Instagram
                  </a>
                )}
              </div>
            ))}
          </div>
          {desc2 && (
            <div style={{ marginTop: 36 }}>
              <span {...rv("zoom")} aria-hidden style={{ display: "block", fontFamily: DISPLAY, fontSize: 60, lineHeight: 0.6, height: 26, color: ROSE_SOFT }}>
                “
              </span>
              <RevealWords
                as="p"
                text={desc2}
                style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: 19, lineHeight: 1.65, color: INK, margin: "0 auto", maxWidth: 480 }}
              />
            </div>
          )}
        </section>
      )}

      {/* ─── GOOD TO KNOW ─── */}
      {extras.length > 0 && (
        <section style={section({ background: BLUSH })}>
          <Heading title={t.info} />
          <ul style={{ listStyle: "none", margin: "0 auto", padding: 0, maxWidth: 440 }}>
            {extras.map((x, i) => (
              <li
                key={i}
                {...rv("rise", i * 90)}
                className="flex items-start gap-3"
                style={{ padding: "16px 0", borderTop: i ? `1px solid ${LINE}` : undefined }}
              >
                <span style={{ marginTop: 4 }}>
                  <Heart size={12} />
                </span>
                <span style={{ fontSize: 15, lineHeight: 1.55, color: INK }}>{x}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ─── RSVP ─── */}
      <section id="section-rsvp" style={section()}>
        <Heading title={t.rsvpTitle} />
        <p {...rv("rise")} className="text-center" style={{ fontSize: 14, lineHeight: 1.6, color: MUTED, margin: "-16px auto 28px", maxWidth: 360 }}>
          {t.rsvpHint}
        </p>
        <div {...rv("rise", 100)} style={{ maxWidth: 440, margin: "0 auto" }}>
          <RSVPSection weddingId={wedding.id} accentColor={WINE} lang={lang} displayFont={DISPLAY} />
        </div>
      </section>

      {/* ─── WISHES ─── */}
      <section id="section-messages" style={section({ paddingTop: 24 })}>
        <Heading title={t.wishes} />
        <p {...rv("rise")} className="text-center" style={{ fontSize: 14, lineHeight: 1.6, color: MUTED, margin: "-16px auto 28px", maxWidth: 360 }}>
          {t.wishesHint}
        </p>
        <div {...rv("rise", 100)} style={{ maxWidth: 440, margin: "0 auto" }}>
          <MessageSection weddingId={wedding.id} accentColor={WINE} lang={lang} displayFont={DISPLAY} showTitle={false} />
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="text-center" style={{ background: WINE, color: PAPER, padding: "72px 24px 120px" }}>
        <p {...rv("fade")} style={{ fontFamily: SCRIPT, fontSize: 28, color: ROSE_SOFT, margin: 0 }}>
          {t.footer}
        </p>
        <p
          {...rv("blur", 150)}
          style={{ fontFamily: DISPLAY, fontStyle: "italic", fontSize: "clamp(36px, 11vw, 50px)", lineHeight: 1.1, margin: "14px 0 0" }}
        >
          {male}
          {male && female ? " & " : ""}
          {female}
        </p>
        {dots && (
          <p {...rv("fade", 300)} style={{ ...label, fontSize: 12, color: "rgba(251,246,244,0.7)", margin: "18px 0 0" }}>
            {dots}
          </p>
        )}
        <div {...rv("zoom", 400)} className="flex justify-center" style={{ marginTop: 22 }}>
          <span className="deco-breathe">
            <Heart size={18} color={ROSE_SOFT} />
          </span>
        </div>
      </footer>

      {viewer !== null && (
        <Lightbox urls={gallery} index={viewer} onIndex={setViewer} onClose={() => setViewer(null)} closeLabel={t.close} />
      )}
    </div>
  );
}

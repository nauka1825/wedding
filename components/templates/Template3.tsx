"use client";
import WeddingProgram from "./WeddingProgram";
import CinematicHero from "./CinematicHero";
import { rv } from "./motion";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { Wedding } from "@/lib/supabase";
import MessageSection from "@/components/MessageSection";
import RSVPSection from "@/components/RSVPSection";
import GoogleMapEmbed from "@/components/GoogleMapEmbed";
import Countdown from "./Countdown";
import FloatingMusic from "./FloatingMusic";
import {
  pickLang,
  formatWeddingDateLong,
  parseWeddingDate,
  resolveVenueLocation,
  resolveSongSrc,
  telHref,
  instagramHref,
} from "@/lib/wedding-utils";
import {
  FaInstagram,
  FaStar,
  FaPhone,
  FaMapMarkerAlt,
  FaClock,
  FaCalendarAlt,
  FaDirections,
} from "react-icons/fa";
import { BsQuote } from "react-icons/bs";

export type Lang = "kk" | "mn";

/* ======================================================================
   BILINGUAL SUPPORT (Kazakh / Mongolian) — Template1/Template2-той ижил
   ====================================================================== */
interface T3Translations {
  heroEyebrow: string;
  organizerTitle: string;
  galleryTitle: string;
  dateTimeLabel: string;
  venueLabel: string;
  contactLabel: string;
  instagram: string;
  rsvpTitle: string;
  rsvpSubtitle: string;
  wishesTitle: string;
  directions: string;
}

const T3_TRANSLATIONS: Record<Lang, T3Translations> = {
  kk: {
    heroEyebrow: "Той шақыру",
    organizerTitle: "Той иелері",
    galleryTitle: "Фото альбом",
    dateTimeLabel: "Күні & Уақыты",
    venueLabel: "Той өтетін орын",
    contactLabel: "Байланыс",
    instagram: "Instagram",
    rsvpTitle: "Қатысуды растау",
    rsvpSubtitle: "Жауабыңызды алдын ала беріңіз",
    wishesTitle: "Тілектер",
    directions: "Жол сілтеу",
  },
  mn: {
    heroEyebrow: "Хуримын урилга",
    organizerTitle: "Хуримын эзэд",
    galleryTitle: "Фото цомог",
    dateTimeLabel: "Огноо & Цаг",
    venueLabel: "Хуримын байршил",
    contactLabel: "Холбоо барих",
    instagram: "Instagram",
    rsvpTitle: "Ирцээ баталгаажуулах",
    rsvpSubtitle: "Хариугаа урьдчилан мэдэгдэнэ үү",
    wishesTitle: "Ерөөлүүд",
    directions: "Чиглэл авах",
  },
};

const LangContext = createContext<{ lang: Lang; t: T3Translations }>({
  lang: "kk",
  t: T3_TRANSLATIONS.kk,
});

function useLang() {
  return useContext(LangContext);
}

// ─── GALLERY SWIPER ───
function GallerySwiper({ urls }: { urls: string[] }) {
  const [active, setActive] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const scrollTo = (i: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const child = el.children[i] as HTMLElement;
    if (child) {
      el.scrollTo({
        left: child.offsetLeft - (el.offsetWidth - child.offsetWidth) / 2,
        behavior: "smooth",
      });
    }
    setActive(i);
  };

  const resetTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setActive((prev) => {
        const next = (prev + 1) % urls.length;
        scrollTo(next);
        return next;
      });
    }, 5000);
  };

  useEffect(() => {
    if (urls.length <= 1) return;
    resetTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [urls.length]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const center = el.scrollLeft + el.offsetWidth / 2;
    let closest = 0,
      minDist = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const c = child as HTMLElement;
      const dist = Math.abs(c.offsetLeft + c.offsetWidth / 2 - center);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    });
    setActive(closest);
  };

  return (
    <div>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes green-progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      ` }} />
      <div
        ref={scrollRef}
        onScroll={onScroll}
        onTouchStart={resetTimer}
        onMouseDown={resetTimer}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-5 pb-3"
        style={{ scrollbarWidth: "none" }}
      >
        {urls.map((url, i) => (
          <div
            key={i}
            className="snap-center flex-shrink-0 overflow-hidden"
            style={{
              width: "78%",
              maxWidth: "320px",
              height: "340px",
              borderRadius: "16px",
              border:
                active === i
                  ? "1px solid rgba(74,124,89,0.5)"
                  : "1px solid rgba(74,124,89,0.15)",
              transition:
                "transform 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease",
              transform: active === i ? "scale(1)" : "scale(0.92)",
              boxShadow:
                active === i
                  ? "0 8px 32px rgba(74,124,89,0.18)"
                  : "0 2px 10px rgba(0,0,0,0.08)",
            }}
          >
            <img
              src={url}
              alt={`photo-${i + 1}`}
              className="w-full h-full object-cover"
              style={{
                opacity: active === i ? 1 : 0.65,
                transition: "opacity 0.35s ease",
              }}
            />
          </div>
        ))}
      </div>

      {urls.length > 1 && (
        <div className="flex justify-center gap-2 mt-2">
          {urls.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                scrollTo(i);
                resetTimer();
              }}
              className="transition-all duration-300 rounded-none overflow-hidden relative"
              style={{
                width: active === i ? 22 : 6,
                height: 2,
                background: "rgba(74,124,89,0.25)",
                opacity: active === i ? 1 : 0.4,
              }}
            >
              {active === i && (
                <span
                  className="absolute inset-0"
                  style={{
                    background: "#4A7C59",
                    animation: "green-progress 5s linear forwards",
                  }}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── GREEN DIVIDER ───
function GreenDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      <div
        className="h-px flex-1"
        style={{
          background:
            "linear-gradient(to right, transparent, rgba(74,124,89,0.35))",
        }}
      />
      <FaStar
        size={9}
        style={{ color: "rgba(74,124,89,0.5)", flexShrink: 0 }}
      />
      <div
        className="h-px flex-1"
        style={{
          background:
            "linear-gradient(to left, transparent, rgba(74,124,89,0.35))",
        }}
      />
    </div>
  );
}

// ─── LABEL — unified ───
function Label({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="uppercase mb-2"
      style={{
        fontSize: "11px",
        letterSpacing: "0.28em",
        fontFamily: SC_FONT,
        fontWeight: 500,
        color: "rgba(58,107,72,0.78)",
      }}
    >
      {children}
    </p>
  );
}

const SC_FONT = "'Cormorant SC', 'Cormorant Garamond', serif";
const GREEN = "#2D5A3D";
const GREEN_MID = "#4A7C59";
const CARD: React.CSSProperties = {
  border: "1px solid rgba(74,124,89,0.15)",
  background: "rgba(255,255,255,0.6)",
  borderRadius: "20px",
};

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div {...rv("blur")} className="flex items-center gap-3 px-5 mb-4">
      <div
        className="h-px flex-1"
        style={{
          background:
            "linear-gradient(to right, transparent, rgba(74,124,89,0.3))",
        }}
      />
      <p
        className="uppercase"
        style={{
          fontSize: "12px",
          letterSpacing: "0.3em",
          fontFamily: SC_FONT,
          fontWeight: 500,
          color: "rgba(58,107,72,0.8)",
        }}
      >
        {children}
      </p>
      <div
        className="h-px flex-1"
        style={{
          background:
            "linear-gradient(to left, transparent, rgba(74,124,89,0.3))",
        }}
      />
    </div>
  );
}

// ─── MAIN ───

export default function Template3({
  wedding,
  defaultLang = "kk",
}: {
  wedding: Wedding;
  defaultLang?: Lang;
}) {
  const [lang] = useState<Lang>(defaultLang);
  const t = T3_TRANSLATIONS[lang];

  const date = formatWeddingDateLong(wedding.wedding_date, lang) || null;
  const time = parseWeddingDate(wedding.wedding_date)?.time ?? null;

  const organizerText = pickLang(wedding.organizer, lang) || null;
  const venueNameText = pickLang(wedding.venue_name, lang) || null;
  const venueAddressText = pickLang(wedding.venue_address, lang) || null;
  const description1Text = pickLang(wedding.description1, lang) || null;
  const description2Text = pickLang(wedding.description2, lang) || null;

  // extra5 holds the song name — it is not guest information.
  const extras = [
    pickLang(wedding.extra1, lang),
    pickLang(wedding.extra2, lang),
    pickLang(wedding.extra3, lang),
    pickLang(wedding.extra4, lang),
  ].filter(Boolean);

  const location = resolveVenueLocation(
    wedding.latitude,
    wedding.longitude,
    venueAddressText,
  );
  const tel = telHref(wedding.phone);
  const link1 = instagramHref(wedding.link1);
  const link2 = instagramHref(wedding.link2);
  const isPaymentLocked = String(wedding.payment) === "2";

  return (
    <LangContext.Provider value={{ lang, t }}>
      <div
        className="min-h-screen"
        style={{
          background: "#F4F0EA",
          fontFamily: "'Cormorant Garamond', Georgia, serif",
        }}
      >
        <style dangerouslySetInnerHTML={{ __html: `
          @import url('https://fonts.googleapis.com/css2?family=Cormorant+SC:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Montserrat:wght@400;600&display=swap');
        ` }} />

        {isPaymentLocked && (
          <div
            className="fixed inset-0 flex items-center justify-center"
            style={{ background: "#000", zIndex: 9999 }}
          >
            <p style={{ color: "#fff", fontSize: 22 }}>
              {lang === "mn" ? "Төлбөр төлөгдөөгүй" : "Төлем төленбеген"}
            </p>
          </div>
        )}

        <FloatingMusic
          src={resolveSongSrc(wedding.extra5, "man")}
          color={GREEN}
          background="rgba(255,255,255,0.88)"
        />

        {/* Top stripe */}
        <div
          className="h-1.5"
          style={{
            background: "linear-gradient(to right, #3A6B48, #7FA370, #3A6B48)",
          }}
        />

        {/* ─── HERO ─── */}
        <CinematicHero
          offset={6}
          photo={wedding.main_photo_url}
          eyebrow={t.heroEyebrow}
          names={[wedding.male_name, wedding.female_name]}
          joiner="♡"
          date={date ? `${date}${time ? ` · ${time}` : ""}` : null}
          cue={lang === "mn" ? "Доош гүйлгэнэ үү" : "Төмен түсіңіз"}
          theme={{
            layout: "window",
            tint: "45, 90, 61",
            text: GREEN,
            soft: GREEN_MID,
            accent: "#7FA370",
            nameFont: "'Cormorant Garamond', Georgia, serif",
            nameStyle: { fontStyle: "italic", fontWeight: 400 },
            labelFont: SC_FONT,
            paper: "#F4F0EA",
            fallback: "#D8EAD8",
          }}
        />

        {/* ─── DESCRIPTION 1 ─── */}
        {description1Text && (
          <div {...rv("blur")} className="mx-5 mt-10">
            <div
              className="relative px-7 py-7 text-center"
              style={{
                background: "rgba(74,124,89,0.05)",
                border: "1px solid rgba(74,124,89,0.14)",
                borderRadius: "18px",
              }}
            >
              <BsQuote
                size={30}
                style={{
                  color: "rgba(74,124,89,0.25)",
                  position: "absolute",
                  top: "10px",
                  left: "12px",
                }}
              />
              <p
                className="italic relative z-10 mt-2 leading-[1.85] whitespace-pre-line"
                style={{ fontSize: "18px", color: GREEN_MID }}
              >
                {description1Text}
              </p>
              <BsQuote
                size={30}
                style={{
                  color: "rgba(74,124,89,0.25)",
                  position: "absolute",
                  bottom: "6px",
                  right: "12px",
                  transform: "rotate(180deg)",
                }}
              />
            </div>
          </div>
        )}

        {/* ─── ORGANIZER ─── */}
        {organizerText && (
          <div {...rv("rise")} className="mx-5 mt-8">
            <GreenDivider className="mb-6" />
            <div className="relative px-5 py-5 text-center" style={CARD}>
              <Label>{t.organizerTitle}</Label>
              <p
                className="leading-relaxed whitespace-pre-line"
                style={{ fontSize: "20px", color: GREEN, wordBreak: "break-word" }}
              >
                {organizerText}
              </p>
            </div>
          </div>
        )}

        {/* ─── INFO CARD: date, countdown, venue, contact, extras ─── */}
        <div {...rv("rise")} className="mx-5 mt-10">
          <GreenDivider className="mb-6" />

          <div className="relative p-6 space-y-6" style={CARD}>
            {(date || time) && (
              <div className="text-center">
                <Label>{t.dateTimeLabel}</Label>
                {date && (
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <FaCalendarAlt
                      size={13}
                      style={{ color: "rgba(74,124,89,0.55)" }}
                    />
                    <p className="italic" style={{ fontSize: "24px", color: GREEN }}>
                      {date}
                    </p>
                  </div>
                )}
                {time && (
                  <div
                    className="mt-2 inline-flex items-center gap-2"
                    style={{
                      border: "1px solid rgba(74,124,89,0.22)",
                      padding: "6px 16px",
                      borderRadius: "100px",
                      background: "rgba(74,124,89,0.06)",
                    }}
                  >
                    <FaClock size={11} style={{ color: GREEN_MID }} />
                    <p
                      style={{
                        fontSize: "16px",
                        fontFamily: SC_FONT,
                        fontWeight: 600,
                        letterSpacing: "0.18em",
                        color: GREEN,
                      }}
                    >
                      {time}
                    </p>
                  </div>
                )}
                <div className="mt-6">
                  <Countdown
                    dateStr={wedding.wedding_date}
                    lang={lang}
                    color={GREEN}
                    mutedColor="rgba(58,107,72,0.75)"
                    tileBackground="rgba(74,124,89,0.05)"
                    tileBorder="rgba(74,124,89,0.18)"
                    numberFont="'Cormorant Garamond', serif"
                    labelFont="'Montserrat', sans-serif"
                  />
                </div>
              </div>
            )}

            {(venueNameText || venueAddressText) && (
              <div
                className="text-center border-t pt-6"
                style={{ borderColor: "rgba(74,124,89,0.12)" }}
              >
                <Label>{t.venueLabel}</Label>
                {venueNameText && (
                  <p
                    className="italic"
                    style={{ fontSize: "24px", color: GREEN, wordBreak: "break-word" }}
                  >
                    {venueNameText}
                  </p>
                )}
                {venueAddressText && (
                  <div className="flex items-center justify-center gap-1.5 mt-1.5">
                    <FaMapMarkerAlt
                      size={11}
                      style={{ color: GREEN_MID, flexShrink: 0 }}
                    />
                    <p
                      style={{
                        fontSize: "16px",
                        color: GREEN_MID,
                        wordBreak: "break-word",
                      }}
                    >
                      {venueAddressText}
                    </p>
                  </div>
                )}
                {location.embedUrl && (
                  <div className="mt-4">
                    <GoogleMapEmbed
                      address={venueAddressText}
                      location={wedding.latitude}
                      longitude={wedding.longitude}
                      accentColor={GREEN}
                      height={190}
                    />
                  </div>
                )}
                {location.mapsUrl && (
                  <a
                    href={location.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center justify-center gap-2 w-full py-3 uppercase"
                    style={{
                      background: GREEN,
                      color: "#fff",
                      fontSize: "13px",
                      letterSpacing: "0.22em",
                      fontFamily: SC_FONT,
                      fontWeight: 600,
                      borderRadius: 999,
                      boxShadow: "0 10px 24px -10px rgba(45,90,61,0.6)",
                    }}
                  >
                    <FaDirections size={15} />
                    {t.directions}
                  </a>
                )}
              </div>
            )}

            {wedding.phone && (
              <div
                className="text-center border-t pt-6"
                style={{ borderColor: "rgba(74,124,89,0.12)" }}
              >
                <Label>{t.contactLabel}</Label>
                <a
                  href={tel ?? undefined}
                  className="inline-flex items-center gap-2 transition-opacity hover:opacity-75"
                  style={{
                    fontSize: "20px",
                    letterSpacing: "0.08em",
                    color: GREEN,
                  }}
                >
                  <FaPhone size={13} style={{ color: "rgba(74,124,89,0.6)" }} />
                  {wedding.phone}
                </a>
              </div>
            )}

            {extras.length > 0 && (
              <div
                className="border-t pt-6 space-y-3"
                style={{ borderColor: "rgba(74,124,89,0.12)" }}
              >
                {extras.map((e, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <FaStar
                      size={10}
                      style={{
                        color: "rgba(74,124,89,0.55)",
                        flexShrink: 0,
                        marginTop: "6px",
                      }}
                    />
                    <p
                      className="leading-relaxed whitespace-pre-line"
                      style={{
                        fontSize: "17px",
                        color: GREEN_MID,
                        wordBreak: "break-word",
                      }}
                    >
                      {e}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {wedding.photo5_url && (
              <div
                className="border-t pt-6"
                style={{ borderColor: "rgba(74,124,89,0.12)" }}
              >
                <div
                  className="overflow-hidden"
                  style={{
                    border: "1px solid rgba(74,124,89,0.15)",
                    borderRadius: "14px",
                  }}
                >
                  <img
                    src={wedding.photo5_url}
                    alt="photo-5"
                    className="w-full object-cover"
                    style={{ filter: "brightness(0.95) saturate(0.9)" }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ─── PROGRAMME ─── */}
        <div {...rv("rise")} className="mx-5 mt-8">
          <WeddingProgram
            program={wedding.program}
            lang={lang}
            theme={{
              title: GREEN,
              text: GREEN,
              muted: GREEN_MID,
              accent: GREEN_MID,
              line: "rgba(74,124,89,0.25)",
              card: "rgba(255,255,255,0.6)",
              cardBorder: "rgba(74,124,89,0.15)",
              displayFont: "'Cormorant Garamond', Georgia, serif",
              bodyFont: "'Montserrat', sans-serif",
            }}
          />
        </div>

        {/* ─── GALLERY ─── */}
        {!!wedding.gallery_urls?.length && (
          <div {...rv("zoom")} className="mt-12">
            <SectionTitle>{t.galleryTitle}</SectionTitle>
            <GallerySwiper urls={wedding.gallery_urls} />
          </div>
        )}

        {/* ─── POEM ─── */}
        {description2Text && (
          <div {...rv("blur")} className="mx-5 mt-10 text-center">
            <GreenDivider className="mb-6" />
            <p
              className="italic leading-[1.9] whitespace-pre-line"
              style={{ fontSize: "19px", color: GREEN_MID, wordBreak: "break-word" }}
            >
              {description2Text}
            </p>
          </div>
        )}

        {/* ─── COUPLE PHOTOS + INSTAGRAM ─── */}
        {(wedding.photo3_url || wedding.photo4_url || link1 || link2) && (
          <div {...rv("rise")} className="mx-5 mt-10">
            <GreenDivider className="mb-5" />
            <div className="grid grid-cols-2 gap-3">
              {[
                { photo: wedding.photo3_url, link: link1, name: wedding.male_name },
                { photo: wedding.photo4_url, link: link2, name: wedding.female_name },
              ].map(
                (p, i) =>
                  (p.photo || p.link) && (
                    <div key={i} className="flex flex-col gap-2">
                      {p.photo && (
                        <div
                          className="overflow-hidden aspect-[3/4]"
                          style={{
                            border: "1px solid rgba(74,124,89,0.18)",
                            borderRadius: "14px",
                          }}
                        >
                          <img
                            src={p.photo}
                            alt={p.name}
                            className="w-full h-full object-cover"
                            style={{ filter: "brightness(0.95) saturate(0.9)" }}
                          />
                        </div>
                      )}
                      {p.link && (
                        <a
                          href={p.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 py-2.5 transition-opacity hover:opacity-80"
                          style={{
                            border: "1px solid rgba(74,124,89,0.3)",
                            color: GREEN,
                            fontSize: "16px",
                            borderRadius: "999px",
                            background: "rgba(255,255,255,0.6)",
                          }}
                        >
                          <FaInstagram size={15} />
                          {p.name}
                        </a>
                      )}
                    </div>
                  ),
              )}
            </div>
          </div>
        )}

        {/* ─── RSVP ─── */}
        <div {...rv("rise")} className="mx-5 mt-12">
          <SectionTitle>{t.rsvpTitle}</SectionTitle>
          <div className="px-1 pt-2">
            <p
              className="text-center italic mb-5"
              style={{ fontSize: "17px", color: GREEN_MID }}
            >
              {t.rsvpSubtitle}
            </p>
            <RSVPSection
              weddingId={wedding.id}
              accentColor={GREEN}
              lightColor="#EFF5F0"
              lang={lang}
            />
          </div>
        </div>

        {/* ─── MESSAGES ─── */}
        <div {...rv("rise")} className="mx-5 mt-12">
          <MessageSection
            weddingId={wedding.id}
            accentColor={GREEN}
            lightColor="#EFF5F0"
            borderColor="border-emerald-100"
            lang={lang}
          />
        </div>

        {/* ─── FOOTER ─── */}
        <div {...rv("fade")} className="text-center py-12 mt-6">
          <GreenDivider className="mb-6 mx-8" />
          <p
            className="uppercase"
            style={{
              fontSize: "14px",
              fontFamily: SC_FONT,
              fontWeight: 600,
              letterSpacing: "0.3em",
              color: GREEN,
            }}
          >
            {wedding.male_name} & {wedding.female_name}
          </p>
          {date && (
            <p
              className="mt-2"
              style={{
                fontSize: "14px",
                fontFamily: SC_FONT,
                letterSpacing: "0.16em",
                color: "rgba(74,124,89,0.7)",
              }}
            >
              {date}
            </p>
          )}
        </div>

        {/* Bottom stripe */}
        <div
          className="h-1.5"
          style={{
            background: "linear-gradient(to right, #3A6B48, #7FA370, #3A6B48)",
          }}
        />
      </div>
    </LangContext.Provider>
  );
}

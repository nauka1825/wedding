/* Everything a template needs from a wedding row, already cleaned up and in
   the guest's language. Each design only decides how it looks. */

import type { Wedding } from "@/lib/supabase";
import { isUzatuTemplate } from "@/lib/sample-wedding";
import {
  MONTHS,
  WEEKDAYS,
  decodeHtmlEntities,
  formatWeddingDateDots,
  formatWeddingDateLong,
  instagramHref,
  kazGenitive,
  kazWith,
  parseProgram,
  parseWeddingDate,
  pickLang,
  programTitle,
  resolveSongSrc,
  resolveVenueLocation,
  telHref,
  type Lang,
  type SONGS,
  type WeddingDateParts,
  type VenueLocation,
} from "@/lib/wedding-utils";

export type { Lang };
export type InviteKind = "toi" | "uzatu";

/** Ids shared by every design, so menus and tests can find each section. */
export const SECTION_IDS = {
  hero: "section-hero",
  invite: "section-invite",
  date: "section-date",
  program: "section-program",
  venue: "section-venue",
  gallery: "section-gallery",
  couple: "section-couple",
  info: "section-info",
  rsvp: "section-rsvp",
  wishes: "section-messages",
} as const;
export type SectionKey = keyof typeof SECTION_IDS;

const TEXTS = {
  kk: {
    eyebrow: { toi: "Үйлену тойы", uzatu: "Қыз ұзату" },
    invite: "Шақыру",
    date: { toi: "Той күні", uzatu: "Ұзату күні" },
    program: "Бағдарлама",
    programFull: { toi: "Той бағдарламасы", uzatu: "Кеш бағдарламасы" },
    venue: "Мекенжай",
    venueFull: { toi: "Той өтетін орын", uzatu: "Той өтетін орын" },
    gallery: "Суреттер",
    galleryTitle: "Бақытты сәттер",
    infoTitle: "Ескерте кетейік",
    couple: "Жұбайлар",
    hosts: "Той иелері",
    info: "Білген жөн",
    rsvp: "Жауап",
    rsvpTitle: "Келетініңізді растаңыз",
    rsvpHint: "Тойға келетін-келмейтініңізді алдын ала хабарлауыңызды сұраймыз.",
    wishes: "Тілектер",
    wishesTitle: "Ақ тілегіңізді қалдырыңыз",
    countdown: { toi: "Тойға дейін", uzatu: "Ұзату тойына дейін" },
    units: ["күн", "сағат", "минут", "секунд"],
    unitsShort: ["күн", "сағ", "мин", "сек"],
    today: "Той бүгін! Асыға күтеміз!",
    startsAt: "Басталуы",
    weekday: "Апта күні",
    addToCalendar: "Күнтізбеге қосу",
    route: "Жол сілтеу",
    call: "Қоңырау шалу",
    contact: "Байланыс",
    scroll: "Төмен түсіңіз",
    menu: "Мәзір",
    toTop: "Басына оралу",
    footer: "Сіздерді асыға күтеміз!",
    withLove: "Құрметпен",
    locked: "Төлем төленбеген",
    close: "Жабу",
    dress: "Дресс-код",
    note: "Ескерту",
    more: "Қосымша ақпарат",
    save: "Күнді белгілеңіз",
    and: "және",
    wishHappy: "Бақыт тілейміз!",
    contactUs: "Бізбен байланыс",
  },
  mn: {
    eyebrow: { toi: "Хурим", uzatu: "Хурим" },
    invite: "Урилга",
    date: { toi: "Хуримын өдөр", uzatu: "Хуримын өдөр" },
    program: "Хөтөлбөр",
    programFull: { toi: "Хуримын хөтөлбөр", uzatu: "Хуримын хөтөлбөр" },
    venue: "Хаяг",
    venueFull: { toi: "Болох газар", uzatu: "Болох газар" },
    gallery: "Зургууд",
    galleryTitle: "Аз жаргалтай мөчүүд",
    infoTitle: "Анхаарна уу",
    couple: "Хосууд",
    hosts: "Хуримын эзэд",
    info: "Анхаарах зүйлс",
    rsvp: "Хариу",
    rsvpTitle: "Ирэхээ баталгаажуулна уу",
    rsvpHint: "Хуримд ирэх эсэхээ урьдчилан мэдэгдэнэ үү.",
    wishes: "Ерөөл",
    wishesTitle: "Ерөөлөө үлдээгээрэй",
    countdown: { toi: "Хурим хүртэл", uzatu: "Хурим хүртэл" },
    units: ["өдөр", "цаг", "минут", "секунд"],
    unitsShort: ["өдөр", "цаг", "мин", "сек"],
    today: "Хурим өнөөдөр! Хүлээж байна!",
    startsAt: "Эхлэх цаг",
    weekday: "Гараг",
    addToCalendar: "Календарьт нэмэх",
    route: "Чиглэл авах",
    call: "Залгах",
    contact: "Холбоо барих",
    scroll: "Доош гүйлгэнэ үү",
    menu: "Цэс",
    toTop: "Дээш буцах",
    footer: "Таныг хүлээж байна!",
    withLove: "Хүндэтгэсэн",
    locked: "Төлбөр төлөгдөөгүй",
    close: "Хаах",
    dress: "Хувцаслалт",
    note: "Сануулга",
    more: "Нэмэлт мэдээлэл",
    save: "Өдрөө тэмдэглээрэй",
    and: "ба",
    wishHappy: "Аз жаргал хүсье!",
    contactUs: "Бидэнтэй холбогдох",
  },
};

export type InviteTexts = ReturnType<typeof textsFor>;

function textsFor(lang: Lang, kind: InviteKind) {
  const s = TEXTS[lang];
  return {
    ...s,
    eyebrow: s.eyebrow[kind],
    date: s.date[kind],
    programFull: s.programFull[kind],
    venueFull: s.venueFull[kind],
    countdown: s.countdown[kind],
  };
}

export type InfoItem = { title: string; text: string };
export type CouplePerson = { photo: string | null; name: string; link: string | null; handle: string };

/** "@handle" from an Instagram URL, or "Instagram" when there is no handle. */
function handleOf(href: string | null): string {
  if (!href) return "";
  const h = href.replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop() || "";
  return h && !/instagram\.com$/i.test(h) ? `@${h}` : "Instagram";
}

/** Google Calendar "add event" link (5 hours long). */
function calendarHref(date: WeddingDateParts | null, title: string, location: string | null) {
  if (!date) return null;
  const [h, m] = (date.time ?? "18:00").split(":").map(Number);
  const start = new Date(Date.UTC(date.year, date.month, date.day, h, m));
  const end = new Date(start.getTime() + 5 * 3600 * 1000);
  const fmt = (x: Date) => x.toISOString().replace(/[-:]/g, "").slice(0, 15);
  return (
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(title)}&dates=${fmt(start)}/${fmt(end)}` +
    (location ? `&location=${encodeURIComponent(location)}` : "")
  );
}

/** Splits "Дресс-код: ақ түс" into a title and text; otherwise uses `fallback`. */
function infoItem(raw: string, fallback: string): InfoItem {
  const m = raw.match(/^([^:\n]{2,24}):\s*([\s\S]+)$/);
  return m ? { title: m[1].trim(), text: m[2].trim() } : { title: fallback, text: raw.trim() };
}

export type Invite = ReturnType<typeof buildInvite>;

export function buildInvite(
  wedding: Wedding,
  lang: Lang,
  song: (typeof SONGS)[number] = "man",
) {
  const kind: InviteKind =
    isUzatuTemplate(wedding.template) || !(wedding.male_name || "").trim() ? "uzatu" : "toi";
  // ұзату invitations are Kazakh only.
  const L: Lang = kind === "uzatu" ? "kk" : lang;
  const t = textsFor(L, kind);

  const male = (wedding.male_name || "").trim();
  const female = (wedding.female_name || "").trim();
  const names = kind === "uzatu" ? [female] : [male, female].filter(Boolean);
  const initials = names.map((n) => n.charAt(0).toUpperCase()).join(kind === "uzatu" ? "" : " & ");
  const coupleLine = names.join(" & ");
  /** "Альбинаның" — the ұзату headline. */
  const brideGenitive = female ? `${female}${kazGenitive(female)}` : "";

  const date = parseWeddingDate(wedding.wedding_date);
  const dateLong = formatWeddingDateLong(wedding.wedding_date, L);
  const dots = formatWeddingDateDots(wedding.wedding_date);
  const weekday = date ? WEEKDAYS[L][date.weekday] : "";
  const month = date ? MONTHS[L][date.month] : "";

  const venueName = pickLang(wedding.venue_name, L) || null;
  const venueAddress = pickLang(wedding.venue_address, L) || null;
  // No map is shown any more. Older invitations that saved a Google Maps link
  // (or coordinates) in `latitude` still get the "route" button; there is no
  // fallback search by address text.
  const location: VenueLocation = resolveVenueLocation(wedding.latitude, wedding.longitude, null);
  const organizer = pickLang(wedding.organizer, L) || null;

  const generated =
    kind === "uzatu"
      ? `Құрметті ағайын-туыс, құда-жекжат, дос-жарандар! Сіздерді аяулы қызымыз ${female}${kazGenitive(female)} ұзату тойына арналған салтанатты кешіміздің қадірлі қонағы болуға шақырамыз.`
      : L === "mn"
        ? `Эрхэм хүндэт ах дүү, найз нөхөд өө! ${male}, ${female} нарын хуримын баярт хүндэт зочноор урьж байна.`
        : `Құрметті ағайын-туыс, дос-жарандар! Сіздерді ${male} ${kazWith(male)} ${female}${kazGenitive(female)} үйлену тойының қадірлі қонағы болуға шақырамыз.`;
  const invitation =
    (kind === "toi" ? decodeHtmlEntities(pickLang(wedding.description1, L)) : "") || generated;
  const poem = kind === "toi" ? decodeHtmlEntities(pickLang(wedding.description2, L)) || null : null;

  const fallbacks = [t.dress, t.note, t.more, t.more];
  const info: InfoItem[] = [wedding.extra1, wedding.extra2, wedding.extra3, wedding.extra4]
    .map((x, i) => {
      const v = decodeHtmlEntities(pickLang(x, L));
      return v ? infoItem(v, fallbacks[i]) : null;
    })
    .filter(Boolean) as InfoItem[];

  const program = parseProgram(wedding.program).map((p) => ({ time: p.time, title: programTitle(p, L) }));

  const link1 = instagramHref(wedding.link1);
  const link2 = instagramHref(wedding.link2);
  const couple: CouplePerson[] =
    kind === "toi"
      ? [
          { photo: wedding.photo3_url, name: male, link: link1, handle: handleOf(link1) },
          { photo: wedding.photo4_url, name: female, link: link2, handle: handleOf(link2) },
        ].filter((p) => p.photo || p.link)
      : [];

  const gallery = (wedding.gallery_urls || []).filter(Boolean) as string[];
  const venueText = [venueName, venueAddress].filter(Boolean).join(", ") || null;

  const has = {
    date: !!date,
    program: program.length > 0,
    venue: !!(venueName || venueAddress || location.mapsUrl),
    gallery: gallery.length > 0,
    couple: couple.length > 0 || !!poem,
    info: info.length > 0 || !!telHref(wedding.phone),
  };

  /** Sections in page order, for menus. */
  const sections = (
    [
      ["invite", t.invite, true],
      ["date", t.date, has.date],
      ["program", t.program, has.program],
      ["venue", t.venue, has.venue],
      ["couple", t.couple, has.couple],
      ["gallery", t.gallery, has.gallery],
      ["info", t.info, has.info],
      ["rsvp", t.rsvp, true],
      ["wishes", t.wishes, true],
    ] as [SectionKey, string, boolean][]
  )
    .filter(([, , show]) => show)
    .map(([key, label]) => ({ key, id: SECTION_IDS[key], label }));

  return {
    id: wedding.id,
    kind,
    lang: L,
    t,
    male,
    female,
    names,
    initials,
    coupleLine,
    brideGenitive,
    date,
    dateRaw: wedding.wedding_date,
    dateLong,
    dots,
    weekday,
    month,
    venueName,
    venueAddress,
    venueText,
    location,
    organizer,
    invitation,
    poem,
    info,
    program,
    couple,
    phone: (wedding.phone || "").trim() || null,
    tel: telHref(wedding.phone),
    mainPhoto: wedding.main_photo_url || null,
    gallery,
    venuePhoto: wedding.photo5_url || null,
    /** ұзату: the extra photo under the headline (photo3). */
    extraPhoto: kind === "uzatu" ? wedding.photo3_url || null : null,
    calendar: calendarHref(date, `${coupleLine} — ${t.eyebrow}`, venueText),
    song: resolveSongSrc(wedding.extra5, song),
    locked: String(wedding.payment) === "2",
    has,
    sections,
  };
}

/** Smoothly scrolls to a section by id. */
export function goTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export const pad2 = (n: number) => String(n).padStart(2, "0");

/** Short weekday names, Monday first. */
export const WEEK_SHORT: Record<Lang, string[]> = {
  kk: ["Дс", "Сс", "Ср", "Бс", "Жм", "Сб", "Жс"],
  mn: ["Да", "Мя", "Лх", "Пү", "Ба", "Бя", "Ня"],
};

/** Calendar cells for a month, Monday first; null = empty cell. */
export function monthMatrix(year: number, month: number): (number | null)[] {
  const first = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (number | null)[] = Array(first).fill(null);
  for (let d = 1; d <= days; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return cells;
}

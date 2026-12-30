/* Shared helpers used by every invitation template.
   Keep these framework-free so templates and forms can both use them. */

export type Lang = "kk" | "mn";

/** Picks one language out of a bilingual column value.
 *  The form saves "kk:<kazakh text>\nmn:<mongolian text>"; older rows hold
 *  plain text. Falls back to the other language, then to the raw text. */
export function pickLang(raw: string | null | undefined, lang: Lang): string {
  if (!raw) return "";
  // Label at the start, or after whitespace/newline: "kk:…\nmn:…" or "kk:… mn:…"
  const labelRe = /(^|\s)(kk|mn)[ \t]*:[ \t]*/gi;
  const matches: { label: Lang; index: number; length: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = labelRe.exec(raw)) !== null) {
    matches.push({
      label: m[2].toLowerCase() as Lang,
      index: m.index,
      length: m[0].length,
    });
  }
  if (matches.length === 0) return raw.trim();

  const parts: Partial<Record<Lang, string>> = {};
  matches.forEach((match, i) => {
    const start = match.index + match.length;
    const end = i + 1 < matches.length ? matches[i + 1].index : raw.length;
    const value = raw.slice(start, end).trim();
    if (value) parts[match.label] = value;
  });
  return parts[lang] ?? parts.kk ?? parts.mn ?? "";
}

/** Pulls coordinates out of whatever was pasted into the `latitude` column:
 *  a number, "lat,lng", or a full Google Maps URL (@lat,lng / !3d!4d / q=). */
export function parseLatLng(
  raw: string | number | null | undefined,
): { lat: number; lng: number } | null {
  if (raw === null || raw === undefined) return null;
  const str = String(raw).trim();
  if (!str) return null;

  const patterns = [
    /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/,
    /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|query|ll|destination)=(-?\d+(?:\.\d+)?)(?:,|%2C)\s*(-?\d+(?:\.\d+)?)/i,
  ];
  for (const re of patterns) {
    const match = str.match(re);
    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[2]);
      if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng };
    }
  }
  return null;
}

export type VenueLocation = {
  /** Parsed coordinates, when available. */
  coords: { lat: number; lng: number } | null;
  /** Link that opens the place in Google Maps (app on phones). */
  mapsUrl: string | null;
  /** iframe src for an embedded map, or null when nothing to show. */
  embedUrl: string | null;
};

/** Turns the venue columns into a ready-to-use map link and embed URL.
 *  Works for coordinates, full Google Maps links, short maps.app.goo.gl
 *  links (opened as-is) and, as a last resort, the plain address. */
export function resolveVenueLocation(
  latitude: string | number | null | undefined,
  longitude: string | number | null | undefined,
  address?: string | null,
): VenueLocation {
  let coords = parseLatLng(latitude);
  if (!coords && latitude != null && longitude != null) {
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (Number.isFinite(lat) && Number.isFinite(lng)) coords = { lat, lng };
  }
  const rawLink =
    typeof latitude === "string" && /^https?:\/\//i.test(latitude.trim())
      ? latitude.trim()
      : null;

  if (coords) {
    const q = `${coords.lat},${coords.lng}`;
    return {
      coords,
      mapsUrl: rawLink ?? `https://www.google.com/maps/search/?api=1&query=${q}`,
      embedUrl: `https://www.google.com/maps?q=${q}&z=16&output=embed`,
    };
  }
  const addr = address?.trim();
  return {
    coords: null,
    mapsUrl:
      rawLink ??
      (addr
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`
        : null),
    embedUrl: addr
      ? `https://www.google.com/maps?q=${encodeURIComponent(addr)}&z=15&output=embed`
      : null,
  };
}

export type WeddingDateParts = {
  year: number;
  /** 0-11 */
  month: number;
  day: number;
  /** 0 = Sunday … 6 = Saturday */
  weekday: number;
  /** "HH:MM" or null when only a date was saved. */
  time: string | null;
  /** Local Date for countdowns (date + time as entered, device timezone). */
  date: Date;
};

/** Reads the date/time exactly as it was typed in the form
 *  ("2027-06-19T18:00", "2027-06-19", or a timestamptz string) without
 *  letting the viewer's timezone shift the day or hour. */
export function parseWeddingDate(
  raw: string | null | undefined,
): WeddingDateParts | null {
  if (!raw) return null;
  const m = String(raw).match(
    /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2}):(\d{2}))?/,
  );
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]) - 1;
  const day = Number(m[3]);
  const time = m[4] ? `${m[4].padStart(2, "0")}:${m[5]}` : null;
  const hours = m[4] ? Number(m[4]) : 0;
  const minutes = m[5] ? Number(m[5]) : 0;
  const weekday = new Date(Date.UTC(year, month, day)).getUTCDay();
  return {
    year,
    month,
    day,
    weekday,
    time,
    date: new Date(year, month, day, hours, minutes),
  };
}

export const MONTHS: Record<Lang, string[]> = {
  kk: [
    "қаңтар",
    "ақпан",
    "наурыз",
    "сәуір",
    "мамыр",
    "маусым",
    "шілде",
    "тамыз",
    "қыркүйек",
    "қазан",
    "қараша",
    "желтоқсан",
  ],
  mn: [
    "1-р сар",
    "2-р сар",
    "3-р сар",
    "4-р сар",
    "5-р сар",
    "6-р сар",
    "7-р сар",
    "8-р сар",
    "9-р сар",
    "10-р сар",
    "11-р сар",
    "12-р сар",
  ],
};

export const WEEKDAYS: Record<Lang, string[]> = {
  kk: ["жексенбі", "дүйсенбі", "сейсенбі", "сәрсенбі", "бейсенбі", "жұма", "сенбі"],
  mn: ["ням", "даваа", "мягмар", "лхагва", "пүрэв", "баасан", "бямба"],
};

/** "19 маусым 2027" / "2027 оны 6-р сарын 19" */
export function formatWeddingDateLong(
  raw: string | null | undefined,
  lang: Lang,
): string {
  const d = parseWeddingDate(raw);
  if (!d) return "";
  if (lang === "mn") return `${d.year} оны ${d.month + 1}-р сарын ${d.day}`;
  return `${d.day} ${MONTHS.kk[d.month]} ${d.year}`;
}

/** "19 · 06 · 2027" */
export function formatWeddingDateDots(raw: string | null | undefined): string {
  const d = parseWeddingDate(raw);
  if (!d) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.day)} · ${pad(d.month + 1)} · ${d.year}`;
}

/** Kazakh genitive ending for a name: Альбина → "ның", Айгерім → "нің",
 *  Әсел → "дің", Мұрат → "тың". Used as "Альбинаның". */
export function kazGenitive(name: string): string {
  const w = name.trim().toLowerCase();
  if (!w) return "ның";
  const vowels = "аәеиоөұүыіэюяуё";
  const frontVowels = "әеөүіэи";
  let lastVowel = "";
  for (let i = w.length - 1; i >= 0; i--) {
    if (vowels.includes(w[i])) {
      lastVowel = w[i];
      break;
    }
  }
  const front = frontVowels.includes(lastVowel);
  const last = w[w.length - 1];
  let consonant: "н" | "д" | "т";
  if (vowels.includes(last) && last !== "у") consonant = "н";
  else if ("мнң".includes(last)) consonant = "н";
  else if ("жзлруй".includes(last)) consonant = "д";
  else consonant = "т";
  return `${consonant}${front ? "ің" : "ың"}`;
}

/** Kazakh "and/with" conjunction after a name: Жасұлан → "мен",
 *  Бекзат → "пен", Нұржан → "мен", Абыз → "бен". */
export function kazWith(name: string): string {
  const w = name.trim().toLowerCase();
  const last = w[w.length - 1] || "";
  if ("жз".includes(last)) return "бен";
  if ("кқпстфхцчшщбвгд".includes(last)) return "пен";
  return "мен";
}

/** Strips HTML entities that may have been saved from rich text inputs. */
export function decodeHtmlEntities(str: string | null | undefined): string {
  if (!str) return "";
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}

/** tel: link from a free-form phone number ("+976 9911-2233" → "tel:+97699112233"). */
export function telHref(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d+]/g, "");
  return digits.length >= 6 ? `tel:${digits}` : null;
}

/** Instagram URL from either a full link or a bare @handle. */
export function instagramHref(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const v = raw.trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  const handle = v.replace(/^@/, "").replace(/^instagram\.com\//i, "");
  return handle ? `https://instagram.com/${handle}` : null;
}

/** Songs shipped in /public/songs. `extra5` may name one of them. */
export const SONGS = ["man", "women", "jasjubailar", "akhbosaga", "toijiri", "qazaqaruy", "toibitpesin", "qyzuzatu"] as const;
export type SongKey = (typeof SONGS)[number];

/** The song that plays when none was chosen. */
export const defaultSong = (kind: "toi" | "uzatu"): SongKey => (kind === "uzatu" ? "women" : "man");

/** An mp3 the couple uploaded: a file in Supabase's public storage, or a
 *  local blob while the form shows its preview. */
function isUploadedSong(v: string): boolean {
  if (v.startsWith("blob:")) return true;
  try {
    const u = new URL(v);
    return u.protocol === "https:" && u.hostname.endsWith(".supabase.co") && u.pathname.startsWith("/storage/v1/object/public/");
  } catch {
    return false;
  }
}

/** Picks the song for a wedding: `extra5` holds an uploaded file's address or
 *  the name of a bundled song; anything else gives the default. */
export function resolveSongSrc(extra5: string | null | undefined, fallback: SongKey): string {
  const raw = (extra5 || "").trim();
  if (isUploadedSong(raw)) return raw;
  const key = raw.toLowerCase().replace(/\.mp3$/, "");
  const name = (SONGS as readonly string[]).includes(key) ? key : fallback;
  return `/songs/${name}.mp3`;
}

/** Labels for the bundled songs (public/songs/<key>.mp3), shown in the form. */
export const SONG_OPTIONS: { key: SongKey; title: string; artist: string }[] = [
  { key: "jasjubailar", title: "Жас жұбайлар", artist: "Нұржан Керменбаев, Алтынай Төлембетова" },
  { key: "akhbosaga", title: "Ақ босаға", artist: "Жігіттер тобы" },
  { key: "toijiri", title: "Той жыры", artist: "" },
  { key: "toibitpesin", title: "Қазақтың тойы бітпесін", artist: "" },
  { key: "qazaqaruy", title: "Қазақ аруы", artist: "Жазира мен Ләззат Байырбековалар" },
  { key: "qyzuzatu", title: "Қыз ұзату", artist: "Дана Махатаева" },
  { key: "women", title: "Қызға тілек", artist: "Қарақат Әбілдина" },
  { key: "man", title: "Дос-Мұқасан", artist: "Дос-Мұқасан тобы" },
];

/* ─── Wedding programme (той бағдарламасы / хуримын хөтөлбөр) ─── */

/** One row of the wedding programme, stored in the `program` jsonb column. */
export type ProgramItem = { time: string; kk: string; mn: string };

/** Reads the `program` column defensively: accepts the jsonb array, a JSON
 *  string (if the column was created as text), and drops empty rows. */
export function parseProgram(raw: unknown): ProgramItem[] {
  let value = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];
  return value
    .map((row) => {
      const r = (row ?? {}) as Record<string, unknown>;
      const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
      return { time: str(r.time), kk: str(r.kk), mn: str(r.mn) };
    })
    .filter((r) => r.kk || r.mn);
}

/** Title of a programme row in the guest's language (falls back to the other). */
export function programTitle(item: ProgramItem, lang: Lang): string {
  return (lang === "mn" ? item.mn || item.kk : item.kk || item.mn) || "";
}

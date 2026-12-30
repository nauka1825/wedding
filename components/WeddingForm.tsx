"use client";

import { StaticCss } from "@/components/templates/kit/static";
/* Шақыру жасау формасы: үйлену тойы (/toi) және қыз ұзату (/uzatu).
   Saves one row into `weddings`. The ұзату form is Kazakh-only and has its
   own 3 designs, so it stores plain Kazakh text. Bilingual text is stored as
   "kk:<қазақша>\nmn:<монголша>" in a single column (see pickLang), the
   programme as jsonb in `program`, the song key (or the address of an
   uploaded mp3) in `extra5`. */

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  FaArrowLeft,
  FaArrowDown,
  FaArrowUp,
  FaCamera,
  FaCheck,
  FaChevronDown,
  FaEye,
  FaFacebook,
  FaInstagram,
  FaMagic,
  FaPause,
  FaPhoneAlt,
  FaPlay,
  FaPlus,
  FaTimes,
  FaTrashAlt,
  FaUndo,
} from "react-icons/fa";
import { supabase, uploadImage, type Template, type Wedding } from "@/lib/supabase";
import TemplateRenderer from "./TemplateRenderer";
import TemplateSwatch from "./TemplateSwatch";
import { TEMPLATE_LIST, SAMPLE_PROGRAM, SAMPLE_PROGRAM_UZATU, PREVIEW_WEDDING_ID } from "@/lib/sample-wedding";
import { SITE_TEL } from "@/lib/site";
import {
  SONG_OPTIONS,
  defaultSong,
  type SongKey,
  WEEKDAYS,
  formatWeddingDateLong,
  kazGenitive,
  parseWeddingDate,
  type Lang,
  type ProgramItem,
} from "@/lib/wedding-utils";

/* ─── Look ─── */
const NAVY = "#0B3556";
const BODY = "#4A6178";
const MUTED = "#7A8FA3";
const BLUE = "#1E7DB5";
const LINE = "rgba(11,53,86,0.1)";
const DISPLAY = "'Cormorant Garamond', Georgia, serif";
const SANS = "'Montserrat', system-ui, sans-serif";

const INPUT =
  "w-full rounded-xl border bg-white px-3.5 py-3 text-[15px] text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10";

/* Designs offered by each form: 7 for үйлену той (/toi), 3 Kazakh-only
   designs for қыз ұзату (/uzatu). */
const TEMPLATES_BY_KIND = {
  toi: TEMPLATE_LIST.filter((t) => t.kind === "toi"),
  uzatu: TEMPLATE_LIST.filter((t) => t.kind === "uzatu"),
};

const DRAFT_KEY = "toi-form-draft-v1";

/* ─── Data ─── */
type Bilingual = { kk: string; mn: string };
const EMPTY_BI: Bilingual = { kk: "", mn: "" };

type FormState = {
  maleName: string;
  femaleName: string;
  date: string;
  time: string;
  venueName: Bilingual;
  venueAddress: Bilingual;
  organizer: Bilingual;
  phone: string;
  desc1: Bilingual;
  desc2: Bilingual;
  link1: string;
  link2: string;
  extra1: Bilingual;
  extra2: Bilingual;
  extra3: Bilingual;
  extra4: Bilingual;
  /** Song key from SONG_OPTIONS, "" = the default song. */
  song: string;
};

const EMPTY_FORM: FormState = {
  maleName: "",
  femaleName: "",
  date: "",
  time: "",
  venueName: EMPTY_BI,
  venueAddress: EMPTY_BI,
  organizer: EMPTY_BI,
  phone: "",
  desc1: EMPTY_BI,
  desc2: EMPTY_BI,
  link1: "",
  link2: "",
  extra1: EMPTY_BI,
  extra2: EMPTY_BI,
  extra3: EMPTY_BI,
  extra4: EMPTY_BI,
  song: "",
};

type BiKey = {
  [K in keyof FormState]: FormState[K] extends Bilingual ? K : never;
}[keyof FormState];
type TextKey = {
  [K in keyof FormState]: FormState[K] extends string ? K : never;
}[keyof FormState];

/** "kk:…\nmn:…" for one db column; null when both are empty. */
function combineBilingual(v: Bilingual): string | null {
  const kk = v.kk.trim();
  const mn = v.mn.trim();
  if (!kk && !mn) return null;
  return `kk:${kk}\nmn:${mn}`;
}

const filled = (v: Bilingual) => !!(v.kk.trim() || v.mn.trim());

const SAMPLE_INVITATION: Bilingual = {
  kk: "Құрметті ағайын-туыс, құда-жекжат, дос-жарандар!\nБалаларымыздың шаңырақ көтеру тойына арналған салтанатты кешіміздің қадірлі қонағы болуға шақырамыз.",
  mn: "Эрхэм хүндэт ах дүү, анд нөхөд оо!\nХүүхдүүдийнхээ шинэ гэр бүл болох баярт ёслолын хүндэт зочноор морилохыг урьж байна.",
};

/* ─── Photos ─── */
type Photo = { file: File; url: string };
const MAX_GALLERY = 5;

const photoFrom = (file: File): Photo => ({ file, url: URL.createObjectURL(file) });

/** Downscales big phone photos (max 1800px, JPEG) so invitations load fast.
 *  Falls back to the original file when the browser cannot decode it. */
async function prepareImage(file: File): Promise<{ blob: Blob; ext: string }> {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  if (!file.type.startsWith("image/") || /gif|svg/.test(file.type)) return { blob: file, ext };
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 1_500_000) {
      bmp.close();
      return { blob: file, ext };
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.86));
    return blob ? { blob, ext: "jpg" } : { blob: file, ext };
  } catch {
    return { blob: file, ext };
  }
}

/* ======================================================================
   Building blocks
   ====================================================================== */

function Section({
  id,
  n,
  title,
  hint,
  status,
  open,
  onToggle,
  children,
}: {
  id: string;
  n: number;
  title: string;
  hint: string;
  status: "done" | "required" | "optional";
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {

  return (
    <section id={id} className="rounded-3xl bg-white scroll-mt-28" style={{ border: `1px solid ${LINE}` }}>
      <button type="button" onClick={onToggle} className="w-full flex items-center gap-3 p-4 text-left" aria-expanded={open}>
        <span
          className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-[14px] font-bold"
          style={
            status === "done"
              ? { background: "#1F9D55", color: "#fff" }
              : { background: "#E3F1FB", color: BLUE }
          }
        >
          {status === "done" ? <FaCheck size={13} /> : n}
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-[16px] font-semibold" style={{ color: NAVY }}>
            {title}
          </span>
          <span className="block text-[12px] leading-snug mt-0.5" style={{ color: MUTED }}>
            {hint}
          </span>
        </span>
        {status === "required" && (
          <span className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: "#FDECEC", color: "#B42318" }}>
            Міндетті
          </span>
        )}
        <FaChevronDown size={12} style={{ color: MUTED, transform: open ? "rotate(180deg)" : undefined, transition: "transform .2s" }} />
      </button>
      {open && <div className="px-4 pb-5 pt-1 space-y-5">{children}</div>}
    </section>
  );
}

function Field({ label, hint, children, required }: { label: string; hint?: string; children: ReactNode; required?: boolean }) {
  return (
    <div>
      <label className="block text-[13px] font-semibold mb-1.5" style={{ color: NAVY }}>
        {label}
        {required && <span style={{ color: "#D92D20" }}> *</span>}
      </label>
      {children}
      {hint && (
        <p className="mt-1.5 text-[12px] leading-snug" style={{ color: MUTED }}>
          {hint}
        </p>
      )}
    </div>
  );
}

function LangTag({ lang }: { lang: Lang }) {
  return (
    <span
      className="inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold tracking-wide"
      style={lang === "kk" ? { background: "#E3F1FB", color: BLUE } : { background: "#E6F6EE", color: "#1F7A45" }}
    >
      {lang === "kk" ? "ҚАЗ" : "МОН"}
    </span>
  );
}

/** Kazakh + Mongolian inputs stacked; Mongolian may be left empty. */
function BiField({
  label,
  hint,
  value,
  onChange,
  placeholder,
  multiline,
  rows = 3,
  action,
  single = false,
}: {
  label: string;
  hint?: string;
  value: Bilingual;
  onChange: (v: Bilingual) => void;
  placeholder?: Bilingual;
  multiline?: boolean;
  rows?: number;
  action?: ReactNode;
  /** Kazakh only (ұзату form): one plain input, no language tags. */
  single?: boolean;
}) {
  const canCopy = !!value.kk.trim() && !value.mn.trim();
  const input = (lang: Lang) => {
    const common = {
      value: value[lang],
      onChange: (e: { target: { value: string } }) => onChange({ ...value, [lang]: e.target.value }),
      placeholder: placeholder?.[lang],
      className: single
        ? `${INPUT} ${multiline ? "resize-y leading-relaxed" : ""}`
        : `${INPUT} ${multiline ? "resize-y leading-relaxed pt-9" : "pl-14"} ${lang === "mn" && canCopy && !multiline ? "pr-32" : ""}`,
      style: { borderColor: LINE },
    };
    return multiline ? <textarea rows={rows} {...common} /> : <input {...common} />;
  };
  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label className="text-[13px] font-semibold" style={{ color: NAVY }}>
          {label}
        </label>
        {action}
      </div>
      {single ? (
        input("kk")
      ) : (
      <div className="space-y-2">
        <div className="relative">
          <span className="absolute left-2.5 top-2.5 z-[1]"><LangTag lang="kk" /></span>
          {input("kk")}
        </div>
        <div className="relative">
          <span className="absolute left-2.5 top-2.5 z-[1]"><LangTag lang="mn" /></span>
          {input("mn")}
          {canCopy && (
            <button
              type="button"
              onClick={() => onChange({ ...value, mn: value.kk })}
              className={`absolute right-2 rounded-lg px-2 py-1 text-[11px] font-semibold ${multiline ? "top-2" : "top-1/2 -translate-y-1/2"}`}
              style={{ background: "#F1F5F9", color: BODY }}
            >
              ҚАЗ-дан көшіру
            </button>
          )}
        </div>
      </div>
      )}
      {hint && (
        <p className="mt-1.5 text-[12px] leading-snug" style={{ color: MUTED }}>
          {hint}
        </p>
      )}
    </div>
  );
}

function SmallButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-semibold"
      style={{ background: "#E3F1FB", color: BLUE }}
    >
      {children}
    </button>
  );
}

function PhotoSlot({
  photo,
  onPick,
  onRemove,
  label,
  className,
}: {
  photo: Photo | null;
  onPick: (file: File) => void;
  onRemove: () => void;
  label: string;
  className: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-2xl ${className}`} style={{ border: `1.5px dashed ${photo ? "transparent" : "#9CC9E6"}`, background: "#F5FAFE" }}>
      <label className="absolute inset-0 flex flex-col items-center justify-center gap-2 cursor-pointer text-center px-2">
        {photo ? (
          <img src={photo.url} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <>
            <FaCamera size={22} style={{ color: BLUE }} />
            <span className="text-[12px] font-medium" style={{ color: BODY }}>
              {label}
            </span>
          </>
        )}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onPick(file);
            e.target.value = "";
          }}
        />
      </label>
      {photo && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Өшіру"
          className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.55)", color: "#fff" }}
        >
          <FaTimes size={12} />
        </button>
      )}
    </div>
  );
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));

/** 24-hour time picker: hour 00–23 and minute, never AM/PM whatever the
 *  phone's language. Value is "HH:MM", or "" when not set. */
function TimeInput24({
  value,
  onChange,
  label,
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  className?: string;
}) {
  const [h = "", m = ""] = value ? value.split(":") : [];
  // Keep an odd minute (e.g. 17:45 from a draft is fine, 17:47 too).
  const minutes = m && !MINUTES.includes(m) ? [...MINUTES, m].sort() : MINUTES;
  const select = "appearance-none bg-transparent outline-none text-center font-semibold cursor-pointer px-1 py-0.5 rounded-md disabled:cursor-default";
  return (
    <div
      role="group"
      aria-label={label}
      className={`${INPUT} flex items-center gap-0.5 focus-within:border-sky-500 focus-within:ring-4 focus-within:ring-sky-500/10 ${className}`}
      style={{ borderColor: LINE }}
    >
      <select
        aria-label={`${label}: сағат`}
        value={h}
        onChange={(e) => onChange(e.target.value ? `${e.target.value}:${m || "00"}` : "")}
        className={select}
        style={{ color: h ? NAVY : "#94A3B8" }}
      >
        <option value="">--</option>
        {HOURS.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
      <span style={{ color: h ? NAVY : "#94A3B8" }}>:</span>
      <select
        aria-label={`${label}: минут`}
        value={h ? m : ""}
        disabled={!h}
        onChange={(e) => onChange(`${h}:${e.target.value}`)}
        className={select}
        style={{ color: h ? NAVY : "#94A3B8" }}
      >
        {!h && <option value="">--</option>}
        {minutes.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Уақытты өшіру"
          className="ml-auto w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-[13px] leading-none"
          style={{ color: MUTED }}
        >
          ×
        </button>
      )}
    </div>
  );
}

function ProgramEditor({
  items,
  onChange,
  single = false,
  sample,
}: {
  items: ProgramItem[];
  onChange: (v: ProgramItem[]) => void;
  single?: boolean;
  sample: ProgramItem[];
}) {
  const update = (i: number, patch: Partial<ProgramItem>) =>
    onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.length === 0 && (
        <div className="rounded-2xl p-4 text-center" style={{ background: "#F5FAFE", border: `1px dashed #9CC9E6` }}>
          <p className="text-[13px]" style={{ color: BODY }}>
            Бағдарлама әлі жоқ. Үлгіні қосып, өзгертуге болады.
          </p>
          <div className="mt-3 flex justify-center gap-2">
            <SmallButton onClick={() => onChange(sample.map((p) => ({ ...p })))}>
              <FaMagic size={11} /> Үлгі бағдарлама
            </SmallButton>
            <SmallButton onClick={() => onChange([{ time: "", kk: "", mn: "" }])}>
              <FaPlus size={11} /> Бос жол
            </SmallButton>
          </div>
        </div>
      )}

      {items.map((it, i) => (
        <div key={i} className="rounded-2xl p-3 space-y-2" style={{ background: "#F8FAFC", border: `1px solid ${LINE}` }}>
          <div className="flex items-center gap-2">
            <TimeInput24 value={it.time} onChange={(v) => update(i, { time: v })} label="Уақыты" className="!w-[150px] !py-2" />
            <span className="flex-1" />
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Жоғары" className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-30" style={{ background: "#fff", border: `1px solid ${LINE}`, color: BODY }}>
              <FaArrowUp size={11} />
            </button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Төмен" className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-30" style={{ background: "#fff", border: `1px solid ${LINE}`, color: BODY }}>
              <FaArrowDown size={11} />
            </button>
            <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Өшіру" className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#FDECEC", color: "#B42318" }}>
              <FaTrashAlt size={11} />
            </button>
          </div>
          {(single ? (["kk"] as const) : (["kk", "mn"] as const)).map((lang) => (
            <div key={lang} className="relative">
              {!single && <span className="absolute left-2.5 top-1/2 -translate-y-1/2"><LangTag lang={lang} /></span>}
              <input
                value={it[lang]}
                onChange={(e) => update(i, { [lang]: e.target.value })}
                placeholder={lang === "kk" ? "Мысалы: Ақ дастархан" : "Жишээ нь: Баярын зоог"}
                className={`${INPUT} !py-2.5 ${single ? "" : "pl-14"}`}
                style={{ borderColor: LINE }}
                aria-label={lang === "kk" ? "Атауы (қазақша)" : "Нэр (монголоор)"}
              />
            </div>
          ))}
        </div>
      ))}

      {items.length > 0 && (
        <button
          type="button"
          onClick={() => onChange([...items, { time: "", kk: "", mn: "" }])}
          className="w-full rounded-xl py-3 text-[13px] font-semibold inline-flex items-center justify-center gap-2"
          style={{ border: `1.5px dashed #9CC9E6`, color: BLUE }}
        >
          <FaPlus size={11} /> Жол қосу
        </button>
      )}
    </div>
  );
}

type SongFile = { file: File; url: string };
const MAX_SONG_MB = 15;

function SongPicker({
  value,
  onChange,
  fallback,
  upload,
  onUpload,
}: {
  value: string;
  onChange: (v: string) => void;
  /** The song that plays when nothing is chosen. */
  fallback: SongKey;
  upload: SongFile | null;
  onUpload: (v: SongFile | null) => void;
}) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => () => audio.current?.pause(), []);

  const stop = () => {
    audio.current?.pause();
    setPlaying(null);
  };
  const toggle = (src: string) => {
    if (!audio.current) {
      audio.current = new Audio();
      audio.current.onended = () => setPlaying(null);
    }
    const a = audio.current;
    if (playing === src) return stop();
    a.src = src;
    a.play().then(() => setPlaying(src)).catch(() => setPlaying(null));
  };
  const pickFile = (file: File) => {
    if (!/\.mp3$/i.test(file.name) && !/^audio\/(mpeg|mp3)$/.test(file.type)) return setFileError("Тек MP3 файл жүктеуге болады.");
    if (file.size > MAX_SONG_MB * 1024 * 1024) return setFileError(`Файл тым үлкен. ${MAX_SONG_MB} МБ-тан аспасын.`);
    setFileError(null);
    stop();
    onUpload({ file, url: URL.createObjectURL(file) });
  };
  const playButton = (src: string) => (
    <button
      type="button"
      onClick={() => toggle(src)}
      aria-label={playing === src ? "Тоқтату" : "Тыңдау"}
      className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center"
      style={{ background: playing === src ? BLUE : "#E3F1FB", color: playing === src ? "#fff" : BLUE }}
    >
      {playing === src ? <FaPause size={11} /> : <FaPlay size={11} style={{ marginLeft: 2 }} />}
    </button>
  );

  // the default song first; choosing it stores nothing
  const options = [...SONG_OPTIONS].sort((x, y) => Number(y.key === fallback) - Number(x.key === fallback));
  return (
    <div className="space-y-2" role="radiogroup" aria-label="Ән">
      {options.map((o) => {
        const selected = !upload && (value || fallback) === o.key;
        const src = `/songs/${o.key}.mp3`;
        return (
          <div
            key={o.key}
            className="flex items-center gap-3 rounded-2xl p-3 transition"
            style={{ border: `1.5px solid ${selected ? BLUE : LINE}`, background: selected ? "#F0F8FE" : "#fff" }}
          >
            <button
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                if (upload) stop();
                onUpload(null);
                onChange(o.key === fallback ? "" : o.key);
              }}
              className="flex-1 flex items-center gap-3 text-left min-w-0"
            >
              <span
                className="w-5 h-5 shrink-0 rounded-full flex items-center justify-center"
                style={{ border: `2px solid ${selected ? BLUE : "#B8C4CF"}` }}
              >
                {selected && <span className="w-2.5 h-2.5 rounded-full" style={{ background: BLUE }} />}
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold truncate" style={{ color: NAVY }}>
                  {o.title}
                </span>
                {(o.artist || o.key === fallback) && (
                  <span className="block text-[12px] truncate" style={{ color: MUTED }}>
                    {[o.key === fallback && "Әдепкі ән", o.artist].filter(Boolean).join(" · ")}
                  </span>
                )}
              </span>
            </button>
            {playButton(src)}
          </div>
        );
      })}

      {/* their own mp3 */}
      <div
        className="flex items-center gap-3 rounded-2xl p-3"
        style={{ border: upload ? `1.5px solid ${BLUE}` : "1.5px dashed #9CC9E6", background: upload ? "#F0F8FE" : "#F5FAFE" }}
      >
        <label className="flex flex-1 min-w-0 cursor-pointer items-center gap-3 focus-within:underline">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full" style={{ background: BLUE, color: "#fff" }}>
            {upload ? <FaCheck size={9} /> : <FaPlus size={9} />}
          </span>
          <span className="min-w-0">
            <span className="block text-[14px] font-semibold truncate" style={{ color: NAVY }}>
              {upload ? upload.file.name : "Өз әніңізді жүктеу"}
            </span>
            <span className="block text-[12px] truncate" style={{ color: MUTED }}>
              {upload ? "Ауыстыру үшін басыңыз" : `MP3 файл, ${MAX_SONG_MB} МБ-қа дейін`}
            </span>
          </span>
          <input
            type="file"
            accept=".mp3,audio/mpeg"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) pickFile(file);
              e.target.value = "";
            }}
          />
        </label>
        {upload && playButton(upload.url)}
        {upload && (
          <button
            type="button"
            onClick={() => {
              stop();
              onUpload(null);
            }}
            aria-label="Өшіру"
            className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center"
            style={{ background: "#FDECEC", color: "#B42318" }}
          >
            <FaTimes size={12} />
          </button>
        )}
      </div>
      {fileError && (
        <p className="text-[12.5px]" style={{ color: "#B42318" }} role="alert">
          {fileError}
        </p>
      )}
    </div>
  );
}

function SuccessModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center px-5 pb-5" style={{ fontFamily: SANS }}>
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl">
        <div className="mx-auto mb-4 w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "#E5F6EC", color: "#1F9D55" }}>
          <FaCheck size={26} />
        </div>
        <h2 style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 28, color: NAVY }}>Шақыру сақталды!</h2>
        <p className="mt-2 text-[14px] leading-relaxed" style={{ color: BODY }}>
          Тойыңыздың мәліметтері тіркелді. Бізбен хабарласып, <b style={{ color: BLUE }}>төлемді төлеп</b>, шақыру сілтемесін алыңыз.
        </p>
        <div className="mt-5 space-y-2 text-left">
          <a href={SITE_TEL} className="flex items-center gap-3 rounded-2xl px-4 py-3" style={{ background: "#F0F8FE", color: NAVY }}>
            <FaPhoneAlt size={14} style={{ color: BLUE }} />
            <span className="text-[14px] font-semibold">+976 9952 1825</span>
          </a>
          <a
            href="https://www.facebook.com/naurizbyek.khuatbyekuli?mibextid=ZbWKwL"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl px-4 py-3"
            style={{ background: "#F0F8FE", color: NAVY }}
          >
            <FaFacebook size={15} style={{ color: "#1877F2" }} />
            <span className="text-[14px] font-semibold">Facebook арқылы жазу</span>
          </a>
        </div>
        <button onClick={onClose} className="mt-5 w-full rounded-2xl py-3.5 text-[15px] font-bold text-white" style={{ background: BLUE }}>
          Жабу
        </button>
      </div>
    </div>
  );
}

/* ======================================================================
   Form
   ====================================================================== */

type SectionId = "design" | "names" | "date" | "venue" | "program" | "texts" | "photos" | "extras" | "song";

export default function WeddingForm({
  kind = "toi",
  onSuccess,
}: {
  /** "toi" — үйлену тойы, bilingual, any design. "uzatu" — қыз ұзату, Kazakh only, 3 designs. */
  kind?: "toi" | "uzatu";
  onSuccess?: () => void;
}) {
  const uzatu = kind === "uzatu";
  const draftKey = uzatu ? "uzatu-form-draft-v1" : DRAFT_KEY;
  const TEMPLATES = TEMPLATES_BY_KIND[kind];
  const defaultTemplate: Template = uzatu ? "azure" : "romantic";
  /** Sections shown for this form, in order (numbers follow this list). */
  const order: SectionId[] = uzatu
    ? ["design", "names", "date", "venue", "program", "photos", "extras", "song"]
    : ["design", "names", "date", "venue", "program", "texts", "photos", "extras", "song"];
  const num = (id: SectionId) => order.indexOf(id) + 1;
  const [template, setTemplate] = useState<Template>(defaultTemplate);
  const [f, setF] = useState<FormState>(EMPTY_FORM);
  const [program, setProgram] = useState<ProgramItem[]>([]);

  const [mainPhoto, setMainPhoto] = useState<Photo | null>(null);
  const [gallery, setGallery] = useState<Photo[]>([]);
  const [photo3, setPhoto3] = useState<Photo | null>(null);
  const [photo4, setPhoto4] = useState<Photo | null>(null);
  const [photo5, setPhoto5] = useState<Photo | null>(null);
  const [songFile, setSongFile] = useState<SongFile | null>(null);

  const [open, setOpen] = useState<Record<SectionId, boolean>>({
    design: true,
    names: true,
    date: true,
    venue: false,
    program: false,
    texts: false,
    photos: false,
    extras: false,
    song: false,
  });
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [previewLang, setPreviewLang] = useState<Lang>("kk");
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);
  const loaded = useRef(false);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    setError(null);
  };
  const text = (k: TextKey) => ({
    value: f[k],
    onChange: (e: { target: { value: string } }) => set(k, e.target.value),
  });
  const bi = (k: BiKey) => ({ value: f[k], onChange: (v: Bilingual) => set(k, v) });

  /* Restore the text draft (photos can't be kept), then apply ?template=. */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const d = JSON.parse(raw);
        if (d?.f) setF({ ...EMPTY_FORM, ...d.f });
        if (Array.isArray(d?.program)) setProgram(d.program);
        if (TEMPLATES.some((t) => t.id === d?.template)) setTemplate(d.template);
        if (d?.f?.maleName || d?.f?.femaleName) setDraftRestored(true);
      }
    } catch {}
    const wanted = new URLSearchParams(window.location.search).get("template");
    const match = TEMPLATES.find((t) => t.id === wanted);
    if (match) {
      setTemplate(match.id);
      requestAnimationFrame(() =>
        document.getElementById(`template-option-${match.id}`)?.scrollIntoView({ block: "nearest", inline: "center" }),
      );
    }
    loaded.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Autosave text fields so a reload or a closed tab doesn't lose work. */
  useEffect(() => {
    if (!loaded.current) return;
    const id = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify({ f, program, template }));
      } catch {}
    }, 400);
    return () => clearTimeout(id);
  }, [f, program, template, draftKey]);

  const clearDraft = () => {
    localStorage.removeItem(draftKey);
    setF(EMPTY_FORM);
    setProgram([]);
    setTemplate(defaultTemplate);
    setMainPhoto(null);
    setGallery([]);
    setPhoto3(null);
    setPhoto4(null);
    setPhoto5(null);
    setSongFile(null);
    setDraftRestored(false);
    window.scrollTo({ top: 0 });
  };

  /* ─── Derived values ─── */
  const weddingDate = f.date ? (f.time ? `${f.date}T${f.time}` : f.date) : null;
  const programClean = program
    .map((p) => ({ time: p.time.trim(), kk: p.kk.trim(), mn: p.mn.trim() }))
    .filter((p) => p.kk || p.mn);

  const status: Record<SectionId, "done" | "required" | "optional"> = {
    design: "done",
    names: f.femaleName.trim() && (uzatu || f.maleName.trim()) ? "done" : "required",
    date: f.date ? "done" : "optional",
    venue: filled(f.venueName) || filled(f.venueAddress) ? "done" : "optional",
    program: programClean.length ? "done" : "optional",
    texts: filled(f.desc1) || filled(f.organizer) || filled(f.desc2) ? "done" : "optional",
    photos: mainPhoto || gallery.length || photo3 || photo4 || photo5 ? "done" : "optional",
    extras: f.phone.trim() || filled(f.extra1) || filled(f.extra2) || filled(f.extra3) || filled(f.extra4) ? "done" : "optional",
    song: f.song || songFile ? "done" : "optional",
  };
  const doneCount = order.filter((id) => status[id] === "done").length;

  // ұзату rows keep plain Kazakh text (as before); toi rows store "kk:…\nmn:…".
  const txt = (v: Bilingual) => (uzatu ? v.kk.trim() || null : combineBilingual(v));
  const fields = {
    male_name: uzatu ? "" : f.maleName.trim(),
    female_name: f.femaleName.trim(),
    wedding_date: weddingDate,
    venue_name: txt(f.venueName),
    venue_address: txt(f.venueAddress),
    latitude: null,
    longitude: null,
    organizer: txt(f.organizer),
    phone: f.phone.trim() || null,
    template,
    description1: txt(f.desc1),
    description2: txt(f.desc2),
    link1: f.link1.trim() || null,
    link2: f.link2.trim() || null,
    extra1: txt(f.extra1),
    extra2: txt(f.extra2),
    extra3: txt(f.extra3),
    extra4: txt(f.extra4),
    extra5: f.song || null,
  };

  // What the guests will see — used by «Қарау». The preview id keeps RSVP and
  // wishes from writing to the database.
  const previewWedding: Wedding = {
    ...fields,
    extra5: songFile?.url ?? fields.extra5,
    id: PREVIEW_WEDDING_ID,
    male_name: uzatu ? "" : fields.male_name || "Жасұлан",
    female_name: fields.female_name || "Альбина",
    main_photo_url: mainPhoto?.url ?? null,
    gallery_urls: gallery.length ? gallery.map((g) => g.url) : null,
    photo3_url: photo3?.url ?? null,
    photo4_url: photo4?.url ?? null,
    photo5_url: photo5?.url ?? null,
    program: programClean,
    payment: null,
    created_at: "",
  };

  const toggle = (id: SectionId) => setOpen((o) => ({ ...o, [id]: !o[id] }));
  const focusSection = (id: SectionId) => {
    setOpen((o) => ({ ...o, [id]: true }));
    requestAnimationFrame(() => document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const goPreview = () => {
    setMode("preview");
    window.scrollTo({ top: 0 });
  };

  /* ─── Save ─── */
  const handleSave = async () => {
    setError(null);
    if (!fields.female_name || (!uzatu && !fields.male_name)) {
      setMode("edit");
      setError(uzatu ? "Қыздың атын жазыңыз." : "Жігіт пен қыздың атын жазыңыз.");
      focusSection("names");
      return;
    }
    try {
      const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const jobs: { slot: string; photo: Photo }[] = [
        ...(mainPhoto ? [{ slot: "main", photo: mainPhoto }] : []),
        ...gallery.map((g, i) => ({ slot: `g${i + 1}`, photo: g })),
        ...(photo3 ? [{ slot: "p3", photo: photo3 }] : []),
        ...(photo4 ? [{ slot: "p4", photo: photo4 }] : []),
        ...(photo5 ? [{ slot: "p5", photo: photo5 }] : []),
      ];
      const urls: Record<string, string> = {};
      for (let i = 0; i < jobs.length; i++) {
        setSaving(`Суреттер жүктелуде… ${i + 1}/${jobs.length}`);
        const { blob, ext } = await prepareImage(jobs[i].photo.file);
        const file = new File([blob], `${jobs[i].slot}.${ext}`, { type: blob.type || jobs[i].photo.file.type });
        const url = await uploadImage(file, `${stamp}_${jobs[i].slot}.${ext}`);
        if (!url) throw new Error("Сурет жүктелмеді. Интернетті тексеріп, қайта басыңыз.");
        urls[jobs[i].slot] = url;
      }

      let songUrl: string | null = null;
      if (songFile) {
        setSaving("Ән жүктелуде…");
        const file = new File([songFile.file], "song.mp3", { type: "audio/mpeg" });
        songUrl = await uploadImage(file, `${stamp}_song.mp3`);
        if (!songUrl) throw new Error("Ән жүктелмеді. Интернетті тексеріп, қайта басыңыз немесе тізімнен ән таңдаңыз.");
      }

      setSaving("Сақталуда…");
      const row: Record<string, unknown> = {
        ...fields,
        main_photo_url: urls.main ?? null,
        gallery_urls: gallery.length ? gallery.map((_, i) => urls[`g${i + 1}`]) : null,
        photo3_url: urls.p3 ?? null,
        photo4_url: urls.p4 ?? null,
        photo5_url: urls.p5 ?? null,
        extra5: songUrl ?? fields.extra5,
        payment: null,
      };
      // Only send `program` when there is one, so weddings without a
      // programme still save before the column migration is applied.
      if (programClean.length) row.program = programClean;

      const { error: dbError } = await supabase.from("weddings").insert(row);
      if (dbError) {
        if (/program/i.test(dbError.message))
          throw new Error(
            "Той бағдарламасын сақтау үшін дерекқорға 'program' бағанын қосу керек (supabase/migrations/20261223_add_wedding_program.sql).",
          );
        throw new Error(dbError.message);
      }
      localStorage.removeItem(draftKey);
      setShowSuccess(true);
      onSuccess?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Белгісіз қате. Қайта көріңіз.");
    } finally {
      setSaving(null);
    }
  };

  const dateParts = parseWeddingDate(weddingDate);
  const fonts = (
    <StaticCss css={`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Montserrat:wght@400;500;600;700&display=swap');`} />
  );

  const bottomBar = (
    <div
      className="fixed bottom-0 z-[200] w-full px-4 pt-3"
      style={{
        left: "50%",
        transform: "translateX(-50%)",
        maxWidth: 480,
        paddingBottom: "max(14px, env(safe-area-inset-bottom))",
        background: "rgba(255,255,255,0.94)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderTop: `1px solid ${LINE}`,
        fontFamily: SANS,
      }}
    >
      {error && (
        <p className="mb-2 rounded-xl px-3 py-2 text-[13px] leading-snug" style={{ background: "#FDECEC", color: "#B42318" }} role="alert">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={goPreview} className="flex-1 rounded-2xl py-3.5 text-[14px] font-bold inline-flex items-center justify-center gap-2" style={{ background: "#E3F1FB", color: BLUE }}>
          <FaEye size={14} /> Қарау
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={!!saving}
          className="flex-[1.4] rounded-2xl py-3.5 text-[14px] font-bold text-white inline-flex items-center justify-center gap-2 disabled:opacity-70"
          style={{ background: BLUE, boxShadow: "0 10px 24px -12px rgba(30,125,181,0.8)" }}
        >
          {saving ?? (
            <>
              <FaCheck size={13} /> Сақтау
            </>
          )}
        </button>
      </div>
    </div>
  );

  /* ─── Preview mode ─── */
  if (mode === "preview") {
    return (
      <div style={{ fontFamily: SANS }}>
        {fonts}
        {showSuccess && <SuccessModal onClose={() => (window.location.href = "/")} />}
        <TemplateRenderer wedding={previewWedding} lang={previewLang} />

        {/* Floating controls, kept to the left so the template's music
            button (bottom right) stays usable. */}
        <div className="fixed bottom-4 z-[200] space-y-2" style={{ left: "max(12px, calc(50vw - 240px + 12px))", maxWidth: 300 }}>
          {(error || saving) && (
            <p
              className="rounded-2xl px-3 py-2 text-[12px] font-medium leading-snug shadow-lg"
              style={error ? { background: "#FDECEC", color: "#B42318" } : { background: "#fff", color: NAVY }}
              role={error ? "alert" : "status"}
            >
              {error || saving}
            </p>
          )}
          <div className="flex items-center gap-1 rounded-full bg-black/80 p-1 text-white shadow-xl backdrop-blur">
            <button type="button" onClick={() => setMode("edit")} aria-label="Өзгерту" className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10">
              <FaArrowLeft size={13} />
            </button>
            {(uzatu ? [] : (["kk", "mn"] as const)).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setPreviewLang(l)}
                className={`rounded-full px-3 py-2 text-[12px] font-bold ${previewLang === l ? "bg-white text-black" : "hover:bg-white/10"}`}
              >
                {l === "kk" ? "ҚАЗ" : "МОН"}
              </button>
            ))}
            <button
              type="button"
              onClick={handleSave}
              disabled={!!saving}
              className="ml-1 rounded-full px-4 py-2 text-[12px] font-bold inline-flex items-center gap-1.5 disabled:opacity-70"
              style={{ background: BLUE }}
            >
              <FaCheck size={11} /> {saving ? "…" : "Сақтау"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ─── Edit mode ─── */
  return (
    <div className="min-h-screen pb-36" style={{ background: "#F3F8FC", fontFamily: SANS }}>
      {fonts}
      {showSuccess && <SuccessModal onClose={() => (window.location.href = "/")} />}

      {/* Top bar */}
      <header className="sticky top-0 z-[100] px-4 pt-3 pb-3" style={{ background: "rgba(243,248,252,0.92)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}>
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="Басты бет" className="w-9 h-9 rounded-full flex items-center justify-center bg-white" style={{ border: `1px solid ${LINE}`, color: NAVY }}>
            <FaArrowLeft size={13} />
          </Link>
          <div className="flex-1">
            <p className="text-[15px] font-bold" style={{ color: NAVY }}>
              {uzatu ? "Қыз ұзату шақыруы" : "Үйлену тойына шақыру"}
            </p>
            <p className="text-[11px]" style={{ color: MUTED }}>
              {doneCount}/{order.length} бөлім толтырылды
            </p>
          </div>
        </div>
        <div className="mt-2.5 h-1.5 rounded-full overflow-hidden" style={{ background: "#DCE8F2" }}>
          <div className="h-full rounded-full transition-all" style={{ width: `${(doneCount / order.length) * 100}%`, background: "linear-gradient(90deg,#4AABDC,#1E7DB5)" }} />
        </div>
      </header>

      <main className="px-4 space-y-3">
        {/* Intro */}
        <div className="rounded-3xl p-5 text-white" style={{ background: "linear-gradient(150deg,#0D5A8E,#1E7DB5 60%,#4AABDC)" }}>
          <h1 style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 30, lineHeight: 1.1 }}>Шақыру жасау</h1>
          <ul className="mt-3 space-y-1.5 text-[13px] leading-snug" style={{ color: "rgba(255,255,255,0.9)" }}>
            {uzatu ? (
              <>
                <li>• Тек қыздың аты міндетті, қалғанын қалауыңызша толтырыңыз.</li>
                <li>• Шақыру қазақ тілінде шығады. 3 дизайнның бірін таңдаңыз.</li>
              </>
            ) : (
              <>
                <li>• Тек жұптың аты міндетті, қалғанын қалауыңызша толтырыңыз.</li>
                <li>
                  • Мәтіндерді <b>ҚАЗ</b> және <b>МОН</b> тілінде жазыңыз. Монголшасы бос болса, қазақшасы көрсетіледі.
                </li>
              </>
            )}
            <li>• «Қарау» батырмасы шақырудың қалай көрінетінін көрсетеді.</li>
          </ul>
        </div>

        {draftRestored && (
          <div className="flex items-center gap-3 rounded-2xl px-4 py-3 text-[13px]" style={{ background: "#FFF7E6", color: "#8A5A00" }}>
            <span className="flex-1">Алдыңғы толтырған мәліметтеріңіз қалпына келтірілді. Суреттерді қайта таңдаңыз.</span>
            <button type="button" onClick={clearDraft} className="shrink-0 inline-flex items-center gap-1 font-semibold underline">
              <FaUndo size={10} /> Тазалау
            </button>
          </div>
        )}

        {/* Design */}
        <Section id="section-design" n={num("design")} title="Дизайн" hint="Кейін де өзгертуге болады" status={status.design} open={open.design} onToggle={() => toggle("design")}>
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 snap-x" style={{ scrollbarWidth: "none", scrollPaddingInline: 16 }}>
            {TEMPLATES.map((t) => {
              const selected = template === t.id;
              return (
                <button
                  key={t.id}
                  id={`template-option-${t.id}`}
                  type="button"
                  onClick={() => setTemplate(t.id)}
                  className="snap-start shrink-0 w-[112px] text-left"
                  aria-pressed={selected}
                >
                  <div className="relative overflow-hidden rounded-2xl transition" style={{ outline: selected ? `3px solid ${BLUE}` : "none", outlineOffset: 2, opacity: selected ? 1 : 0.85 }}>
                    <TemplateSwatch id={t.id} swatch={t.swatch} number={t.number} className="h-[138px]" />
                    {selected && (
                      <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full flex items-center justify-center text-white" style={{ background: BLUE }}>
                        <FaCheck size={11} />
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-[13px] font-bold" style={{ color: selected ? BLUE : NAVY }}>
                    {t.name}
                  </p>
                  <p className="text-[11px] leading-snug" style={{ color: MUTED }}>
                    {t.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </Section>

        {/* Names */}
        {uzatu ? (
          <Section
            id="section-names"
            n={num("names")}
            title="Қыздың аты және той иелері"
            hint={`Шақыруда «${f.femaleName.trim() || "Альбина"}${kazGenitive(f.femaleName.trim() || "Альбина")} ұзату тойы» болып шығады`}
            status={status.names}
            open={open.names}
            onToggle={() => toggle("names")}
          >
            <Field label="Қыздың аты" required>
              <input {...text("femaleName")} placeholder="Альбина" className={INPUT} style={{ borderColor: LINE }} autoComplete="off" />
            </Field>
            <BiField single label="Той иелері" {...bi("organizer")} hint="Мысалы, ата-анасының есімдері." placeholder={{ kk: "Серікбол – Гүлназ", mn: "" }} />
          </Section>
        ) : (
        <Section id="section-names" n={num("names")} title="Жұптың аты" hint="Шақырудың басында үлкен болып шығады" status={status.names} open={open.names} onToggle={() => toggle("names")}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Жігіттің аты" required>
              <input {...text("maleName")} placeholder="Жасұлан" className={INPUT} style={{ borderColor: LINE }} autoComplete="off" />
            </Field>
            <Field label="Қыздың аты" required>
              <input {...text("femaleName")} placeholder="Альбина" className={INPUT} style={{ borderColor: LINE }} autoComplete="off" />
            </Field>
          </div>
        </Section>
        )}

        {/* 3. Date */}
        <Section id="section-date" n={num("date")} title="Той күні мен уақыты" hint="Шақыруда күнтізбе мен кері санақ шығады" status={status.date} open={open.date} onToggle={() => toggle("date")}>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Күні">
              <input type="date" {...text("date")} className={INPUT} style={{ borderColor: LINE }} />
            </Field>
            <Field label="Басталу уақыты">
              <TimeInput24 value={f.time} onChange={(v) => set("time", v)} label="Басталу уақыты" />
            </Field>
          </div>
          {dateParts && (
            <p className="rounded-xl px-3 py-2.5 text-[13px]" style={{ background: "#F0F8FE", color: NAVY }}>
              Шақыруда: <b>{formatWeddingDateLong(weddingDate, "kk")}, {WEEKDAYS.kk[dateParts.weekday]}</b>
              {dateParts.time && <> · <b>{dateParts.time}</b></>}
            </p>
          )}
        </Section>

        {/* 4. Venue */}
        <Section id="section-venue" n={num("venue")} title="Той өтетін орын" hint="Зал атауы мен мекенжайы" status={status.venue} open={open.venue} onToggle={() => toggle("venue")}>
          <BiField single={uzatu} label="Мейрамхана / зал атауы" {...bi("venueName")} placeholder={{ kk: "Sky Palace мейрамханасы", mn: "Sky Palace ресторан" }} />
          <BiField single={uzatu} label="Мекенжайы" {...bi("venueAddress")} placeholder={{ kk: "Өлгий қаласы, 5-баг", mn: "Өлгий хот, 5-р баг" }} />
        </Section>

        {/* 5. Programme */}
        <Section id="section-program" n={num("program")} title="Той бағдарламасы" hint="Кесте: қай уақытта не болады" status={status.program} open={open.program} onToggle={() => toggle("program")}>
          <ProgramEditor items={program} onChange={setProgram} single={uzatu} sample={uzatu ? SAMPLE_PROGRAM_UZATU : SAMPLE_PROGRAM} />
        </Section>

        {/* Texts (toi only — the ұзату design has its own invitation wording) */}
        {!uzatu && (
        <Section id="section-texts" n={num("texts")} title="Шақыру мәтіні" hint="Құттықтау сөз, той иелері, өлең" status={status.texts} open={open.texts} onToggle={() => toggle("texts")}>
          <BiField
            label="Шақыру сөзі"
            {...bi("desc1")}
            multiline
            rows={4}
            hint="Шақырудың басында, суреттің астында шығады."
            placeholder={{ kk: "Құрметті ағайын-туыс…", mn: "Эрхэм хүндэт ах дүү…" }}
            action={
              !filled(f.desc1) && (
                <SmallButton onClick={() => set("desc1", SAMPLE_INVITATION)}>
                  <FaMagic size={10} /> Үлгі мәтін
                </SmallButton>
              )
            }
          />
          <BiField label="Той иелері" {...bi("organizer")} hint="Мысалы, ата-анасының есімдері." placeholder={{ kk: "Серікбол – Гүлназ", mn: "Серикбол – Гулназ" }} />
          <BiField label="Өлең / тілек шумағы" {...bi("desc2")} multiline rows={4} placeholder={{ kk: "Екі жүрек бір арнаға тоғысып…", mn: "Хоёр зүрх нэг урсгалд нийлж…" }} />
        </Section>
        )}

        {/* 7. Photos */}
        <Section id="section-photos" n={num("photos")} title="Суреттер" hint={uzatu ? "Басты сурет, альбом, қосымша сурет" : "Басты сурет, альбом, жұптың суреттері"} status={status.photos} open={open.photos} onToggle={() => toggle("photos")}>
          <Field label="Басты сурет" hint="Шақырудың ең басында толық экранда шығады. Тік (портрет) сурет жақсы көрінеді.">
            <PhotoSlot photo={mainPhoto} onPick={(file) => setMainPhoto(photoFrom(file))} onRemove={() => setMainPhoto(null)} label="Басты суретті таңдау" className="h-56" />
          </Field>

          <Field label={`Альбом (${gallery.length}/${MAX_GALLERY})`} hint="Бір рет бірнеше суретті таңдауға болады.">
            <div className="grid grid-cols-3 gap-2">
              {gallery.map((g, i) => (
                <div key={g.url} className="relative aspect-square overflow-hidden rounded-xl">
                  <img src={g.url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setGallery((list) => list.filter((_, j) => j !== i))}
                    aria-label="Өшіру"
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(0,0,0,0.55)", color: "#fff" }}
                  >
                    <FaTimes size={11} />
                  </button>
                </div>
              ))}
              {gallery.length < MAX_GALLERY && (
                <label className="aspect-square rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer" style={{ border: "1.5px dashed #9CC9E6", background: "#F5FAFE", color: BLUE }}>
                  <FaPlus size={16} />
                  <span className="text-[11px] font-semibold">Қосу</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      setGallery((list) => [...list, ...files.map(photoFrom)].slice(0, MAX_GALLERY));
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>
          </Field>

          {uzatu ? (
            <Field label="Қосымша сурет" hint="Шақырудың басында, тақырыптың астында шығады.">
              <PhotoSlot photo={photo3} onPick={(file) => setPhoto3(photoFrom(file))} onRemove={() => setPhoto3(null)} label="Суретті таңдау" className="h-64" />
            </Field>
          ) : (
          <>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Жігіттің суреті", photo: photo3, setPhoto: setPhoto3, link: "link1" as const, ph: "Жігіттің Instagram" },
              { label: "Қыздың суреті", photo: photo4, setPhoto: setPhoto4, link: "link2" as const, ph: "Қыздың Instagram" },
            ].map((p) => (
              <Field key={p.link} label={p.label}>
                <PhotoSlot photo={p.photo} onPick={(file) => p.setPhoto(photoFrom(file))} onRemove={() => p.setPhoto(null)} label="Таңдау" className="aspect-[3/4]" />
                <div className="relative mt-2">
                  <FaInstagram size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#C13584" }} />
                  <input {...text(p.link)} placeholder={p.ph} className={`${INPUT} !py-2.5 !pl-9 !text-[13px]`} style={{ borderColor: LINE }} autoCapitalize="none" />
                </div>
              </Field>
            ))}
          </div>
          <p className="-mt-2 text-[12px]" style={{ color: MUTED }}>
            Instagram: сілтеме немесе жай ғана @аты жазуға болады.
          </p>

          <Field label="Той залының суреті" hint="Мекенжай тұсында шығады.">
            <PhotoSlot photo={photo5} onPick={(file) => setPhoto5(photoFrom(file))} onRemove={() => setPhoto5(null)} label="Суретті таңдау" className="h-40" />
          </Field>
          </>
          )}
        </Section>

        {/* 8. Contact & extras */}
        <Section id="section-extras" n={num("extras")} title="Байланыс және қосымша" hint="Телефон, дресс-код, ескертулер" status={status.extras} open={open.extras} onToggle={() => toggle("extras")}>
          <Field label="Байланыс телефоны" hint="Шақыруда «Хабарласу» батырмасы шығады.">
            <div className="relative">
              <FaPhoneAlt size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: BLUE }} />
              <input {...text("phone")} type="tel" inputMode="tel" placeholder="+976 9911 2233" className={`${INPUT} !pl-10`} style={{ borderColor: LINE }} />
            </div>
          </Field>
          <BiField single={uzatu} label="Дресс-код" {...bi("extra1")} placeholder={{ kk: "Классикалық стиль, ақ және пастель түстер", mn: "Сонгодог загвар, цагаан ба пастел өнгө" }} />
          <BiField single={uzatu} label="Қонақтарға ескерту" {...bi("extra2")} placeholder={{ kk: "Тойға кешікпей келулеріңізді сұраймыз", mn: "Баярт цагтаа ирэхийг хүсье" }} />
          <BiField single={uzatu} label="Қосымша ақпарат" {...bi("extra3")} placeholder={{ kk: "Мысалы: көлік тұрағы бар", mn: "Жишээ нь: зогсоол бий" }} />
          <BiField single={uzatu} label="Тағы бір ақпарат" {...bi("extra4")} />
        </Section>

        {/* 9. Song */}
        <Section id="section-song" n={num("song")} title="Ән" hint="Шақыру ашылғанда ойнайды" status={status.song} open={open.song} onToggle={() => toggle("song")}>
          <SongPicker value={f.song} onChange={(v) => set("song", v)} fallback={defaultSong(kind)} upload={songFile} onUpload={setSongFile} />
        </Section>

        <p className="pt-2 text-center text-[12px]" style={{ color: MUTED }}>
          Мәліметтер осы құрылғыда автоматты сақталып тұрады.
        </p>
      </main>

      {bottomBar}
    </div>
  );
}

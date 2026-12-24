"use client";

import { StaticCss } from "@/components/templates/kit/static";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { isUzatuTemplate } from "@/lib/sample-wedding";
import {
  MONTHS,
  formatWeddingDateLong,
  parseWeddingDate,
} from "@/lib/wedding-utils";

/* ======================================================================
   RSVP admin — the couple (or the site owner) finds a wedding by phone
   number, ID or invitation link and sees who answered and what they wished.
   ====================================================================== */

type Wedding = {
  id: string;
  male_name: string | null;
  female_name: string | null;
  wedding_date: string | null;
  phone: string | null;
  template: string | null;
};

type Status = "attending" | "maybe" | "not_attending";

type RSVP = {
  id: string;
  name: string;
  status: Status;
  created_at: string;
};

type Wish = {
  id: string;
  sender_name: string | null;
  message: string | null;
  created_at: string;
};

type Recent = { id: string; name: string };

const FIELDS = "id, male_name, female_name, wedding_date, phone, template";
const UUID_RE =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const RECENT_KEY = "admin_rsvp_recent";

/* Site palette (same as the home page) */
const NAVY = "#0B3556";
const BODY = "#4A6178";
const MUTED = "#8AA0B4";
const BLUE = "#1E7DB5";
const LINE = "#DCE7F0";
const BG = "#F3F8FC";
const DISPLAY = "'Cormorant Garamond', Georgia, serif";
const SANS = "'Montserrat', system-ui, sans-serif";

const STATUS: Record<Status, { label: string; color: string; soft: string }> = {
  attending: { label: "Келеді", color: "#1F9D63", soft: "#E8F6EE" },
  maybe: { label: "Мүмкін", color: "#C98A12", soft: "#FBF3E1" },
  not_attending: { label: "Келмейді", color: "#D2475B", soft: "#FBECEE" },
};
const ORDER: Status[] = ["attending", "maybe", "not_attending"];

type Filter = "all" | Status;
type Tab = "rsvp" | "wishes";

/* ---------------------------------------------------------------------- */

const pad = (n: number) => String(n).padStart(2, "0");

function coupleName(w: Wedding): string {
  const m = (w.male_name || "").trim();
  const f = (w.female_name || "").trim();
  if (m && f) return `${m} & ${f}`;
  return f || m || "Атауы жоқ";
}

function isUzatu(w: Wedding): boolean {
  return isUzatuTemplate(w.template) || !(w.male_name || "").trim();
}

function weddingWhen(raw: string | null): string {
  const d = parseWeddingDate(raw);
  if (!d) return "";
  return `${formatWeddingDateLong(raw, "kk")}${d.time ? `, ${d.time}` : ""}`;
}

/** "23 желтоқсан, 18:05" */
function stamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getDate()} ${MONTHS.kk[d.getMonth()]}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "23.12.2026 18:05" for Excel */
function excelStamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const normName = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

function readRecent(): Recent[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(raw)
      ? raw.filter((r) => r && typeof r.id === "string").slice(0, 4)
      : [];
  } catch {
    return [];
  }
}

/* ---------------------------------------------------------------------- */

export default function AdminRSVPPage({ initialId = "" }: { initialId?: string }) {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [results, setResults] = useState<Wedding[]>([]);
  const [recent, setRecent] = useState<Recent[]>([]);

  const [selected, setSelected] = useState<Wedding | null>(null);
  const [rsvps, setRsvps] = useState<RSVP[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(false);
  const [rsvpError, setRsvpError] = useState(false);
  const [wishError, setWishError] = useState(false);

  const [tab, setTab] = useState<Tab>("rsvp");
  const [filter, setFilter] = useState<Filter>("all");
  const [nameQuery, setNameQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Ignores answers that arrive after the user switched to another wedding.
  const currentId = useRef<string | null>(null);

  /* ---------- data ---------- */

  async function loadData(id: string) {
    currentId.current = id;
    setLoading(true);
    setRsvpError(false);
    setWishError(false);
    const [r, m] = await Promise.all([
      supabase
        .from("rsvp")
        .select("id, name, status, created_at")
        .eq("wedding_id", id)
        .order("created_at", { ascending: true }),
      supabase
        .from("wedding_messages")
        .select("id, sender_name, message, created_at")
        .eq("wedding_id", id)
        .order("created_at", { ascending: false }),
    ]);
    if (currentId.current !== id) return;
    setRsvps(r.error ? [] : ((r.data ?? []) as RSVP[]));
    setRsvpError(!!r.error);
    setWishes(m.error ? [] : ((m.data ?? []) as Wish[]));
    setWishError(!!m.error);
    setLoading(false);
  }

  function openWedding(w: Wedding) {
    setSelected(w);
    setRsvps([]);
    setWishes([]);
    setTab("rsvp");
    setFilter("all");
    setNameQuery("");
    setCopied(false);
    window.history.replaceState(null, "", `/admin?id=${w.id}`);

    const next = [
      { id: w.id, name: coupleName(w) },
      ...readRecent().filter((r) => r.id !== w.id),
    ].slice(0, 4);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      /* private mode */
    }
    setRecent(next);

    void loadData(w.id);
  }

  function closeWedding() {
    currentId.current = null;
    setSelected(null);
    setRsvps([]);
    setWishes([]);
    setLoading(false);
    window.history.replaceState(null, "", "/admin");
  }

  async function search(raw: string) {
    const q = raw.trim();
    if (!q) return;
    setSearchError("");
    setResults([]);
    closeWedding();

    const idMatch = q.match(UUID_RE);
    const digits = q.replace(/\D/g, "");
    if (!idMatch && digits.length < 6) {
      setSearchError(
        "Телефон нөмірін толық жазыңыз (кемінде 6 сан) немесе шақыру сілтемесін қойыңыз.",
      );
      return;
    }

    setSearching(true);
    const res = idMatch
      ? await supabase
          .from("weddings")
          .select(FIELDS)
          .eq("id", idMatch[0].toLowerCase())
          .limit(1)
      : await supabase
          .from("weddings")
          .select(FIELDS)
          // Last 8 digits, any separators in between: "9911 2233",
          // "+976-99112233" and "99112233" all match.
          .ilike("phone", `%${digits.slice(-8).split("").join("%")}%`)
          .order("created_at", { ascending: false })
          .limit(10);
    setSearching(false);

    if (res.error) {
      setSearchError("Қате шықты. Интернетті тексеріп, қайталап көріңіз.");
      return;
    }
    const list = (res.data ?? []) as Wedding[];
    if (list.length === 0) {
      setSearchError("Ештеңе табылмады. Нөмірді немесе сілтемені тексеріңіз.");
      return;
    }
    setResults(list);
    if (list.length === 1) openWedding(list[0]);
  }

  useEffect(() => {
    setRecent(readRecent());
    if (initialId) void search(initialId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- derived ---------- */

  const counts = useMemo(() => {
    const c: Record<Status, number> = { attending: 0, maybe: 0, not_attending: 0 };
    rsvps.forEach((r) => {
      if (r.status in c) c[r.status] += 1;
    });
    return c;
  }, [rsvps]);

  const dupes = useMemo(() => {
    const map = new Map<string, number>();
    rsvps.forEach((r) => map.set(normName(r.name), (map.get(normName(r.name)) ?? 0) + 1));
    return map;
  }, [rsvps]);
  const dupeCount = Array.from(dupes.values()).reduce((s, n) => s + (n > 1 ? n - 1 : 0), 0);

  const visible = useMemo(() => {
    const q = normName(nameQuery);
    return rsvps.filter(
      (r) =>
        (filter === "all" || r.status === filter) &&
        (!q || normName(r.name).includes(q)),
    );
  }, [rsvps, filter, nameQuery]);

  const total = rsvps.length;

  /* ---------- actions ---------- */

  async function copyLink() {
    if (!selected) return;
    const url = `${window.location.origin}/weddings/${selected.id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Сілтемені көшіріңіз:", url);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function exportExcel() {
    if (!selected || (total === 0 && wishes.length === 0)) return;
    setExporting(true);
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.utils.book_new();

      const head = ["№", "Аты-жөні", "Жауабы", "Уақыты"];
      const ws = XLSX.utils.json_to_sheet(
        rsvps.map((r, i) => ({
          "№": i + 1,
          "Аты-жөні": r.name,
          Жауабы: STATUS[r.status]?.label ?? r.status,
          Уақыты: excelStamp(r.created_at),
        })),
        { header: head },
      );
      ws["!cols"] = [{ wch: 5 }, { wch: 30 }, { wch: 12 }, { wch: 18 }];
      XLSX.utils.book_append_sheet(wb, ws, "Жауаптар");

      const summary = XLSX.utils.aoa_to_sheet([
        ["Той", coupleName(selected)],
        ["Күні", weddingWhen(selected.wedding_date) || "—"],
        [],
        ["Барлық жауап", total],
        ...ORDER.map((s) => [STATUS[s].label, counts[s]]),
        ["Тілектер", wishes.length],
      ]);
      summary["!cols"] = [{ wch: 16 }, { wch: 34 }];
      XLSX.utils.book_append_sheet(wb, summary, "Қорытынды");

      const ws3 = XLSX.utils.json_to_sheet(
        [...wishes].reverse().map((m, i) => ({
          "№": i + 1,
          Кімнен: m.sender_name ?? "",
          Тілек: m.message ?? "",
          Уақыты: excelStamp(m.created_at),
        })),
        { header: ["№", "Кімнен", "Тілек", "Уақыты"] },
      );
      ws3["!cols"] = [{ wch: 5 }, { wch: 24 }, { wch: 70 }, { wch: 18 }];
      XLSX.utils.book_append_sheet(wb, ws3, "Тілектер");

      const safe = coupleName(selected)
        .replace(/[\\/:*?"<>|&]+/g, " ")
        .trim()
        .replace(/\s+/g, "_");
      XLSX.writeFile(wb, `Қонақтар_${safe}.xlsx`);
    } finally {
      setExporting(false);
    }
  }

  /* ---------- render ---------- */

  const showResults = results.length > 1;

  return (
    <main className="min-h-screen" style={{ background: BG, fontFamily: SANS, color: NAVY }}>
      <StaticCss css={`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Montserrat:wght@400;500;600;700&display=swap');
@keyframes adm-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
.adm-in { animation: adm-in .35s ease both; }
@keyframes adm-spin { to { transform: rotate(360deg); } }
.adm-spin { animation: adm-spin .9s linear infinite; }
@media (prefers-reduced-motion: reduce) { .adm-in, .adm-spin { animation: none; } }`} />

      {/* Top bar */}
      <header className="flex items-center justify-between px-5 pt-5">
        <Link
          href="/"
          aria-label="Басты бет"
          className="w-9 h-9 rounded-full flex items-center justify-center bg-white"
          style={{ border: `1px solid ${LINE}`, color: NAVY }}
        >
          <Icon name="back" />
        </Link>
        <span
          className="text-[10px] font-semibold uppercase rounded-full px-3 py-1.5 bg-white"
          style={{ letterSpacing: "0.22em", color: MUTED, border: `1px solid ${LINE}` }}
        >
          Админ
        </span>
      </header>

      <div className="px-5 pb-28">
        {/* Heading */}
        <section className="pt-6 pb-5">
          <p
            className="text-[11px] font-semibold uppercase"
            style={{ letterSpacing: "0.26em", color: BLUE }}
          >
            RSVP · Қонақтар
          </p>
          <h1
            className="mt-2"
            style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 38, lineHeight: 1.05 }}
          >
            Қонақтар тізімі
          </h1>
          <p className="mt-2 text-[13.5px] leading-relaxed" style={{ color: BODY }}>
            Шақыруға кім жауап бергенін және қандай тілек жазғанын осы жерден
            көріңіз.
          </p>
        </section>

        {/* Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void search(query);
          }}
          className="rounded-2xl bg-white p-3"
          style={{ border: `1px solid ${LINE}`, boxShadow: "0 6px 24px rgba(11,53,86,0.05)" }}
        >
          <label htmlFor="adm-q" className="sr-only">
            Телефон, ID немесе шақыру сілтемесі
          </label>
          <div className="flex items-center gap-2">
            <div
              className="flex-1 min-w-0 flex items-center gap-2 rounded-xl px-3"
              style={{ background: BG, border: `1px solid ${LINE}` }}
            >
              <span style={{ color: MUTED }}>
                <Icon name="search" />
              </span>
              <input
                id="adm-q"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (searchError) setSearchError("");
                }}
                placeholder="Телефон немесе сілтеме"
                inputMode="text"
                autoComplete="off"
                className="w-full bg-transparent py-3 text-[14px] outline-none"
                style={{ color: NAVY }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Тазалау"
                  className="shrink-0"
                  style={{ color: MUTED }}
                >
                  <Icon name="close" size={14} />
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={searching || !query.trim()}
              className="shrink-0 rounded-xl px-4 py-3 text-[13px] font-semibold text-white flex items-center gap-2 transition-opacity disabled:opacity-45"
              style={{ background: NAVY }}
            >
              {searching ? <Icon name="spinner" className="adm-spin" /> : null}
              Іздеу
            </button>
          </div>

          <p className="mt-2.5 px-1 text-[11.5px] leading-relaxed" style={{ color: MUTED }}>
            Тапсырыс берген телефон нөмірі немесе шақыру сілтемесі (…/weddings/…).
          </p>

          {searchError && (
            <p
              role="alert"
              className="adm-in mt-2 mx-1 rounded-lg px-3 py-2 text-[12.5px]"
              style={{ background: STATUS.not_attending.soft, color: "#9A2F40" }}
            >
              {searchError}
            </p>
          )}
        </form>

        {/* Recently opened */}
        {!selected && !showResults && recent.length > 0 && (
          <section className="adm-in mt-5">
            <p
              className="text-[10.5px] font-semibold uppercase mb-2"
              style={{ letterSpacing: "0.2em", color: MUTED }}
            >
              Жуырда ашылған
            </p>
            <div className="flex flex-wrap gap-2">
              {recent.map((r) => (
                <button
                  key={r.id}
                  onClick={() => void search(r.id)}
                  className="rounded-full bg-white px-3.5 py-2 text-[12.5px] font-medium flex items-center gap-1.5"
                  style={{ border: `1px solid ${LINE}`, color: NAVY }}
                >
                  <Icon name="clock" size={13} />
                  {r.name}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Several weddings on one phone */}
        {showResults && (
          <section className="adm-in mt-5">
            <p
              className="text-[10.5px] font-semibold uppercase mb-2"
              style={{ letterSpacing: "0.2em", color: MUTED }}
            >
              Табылды · {results.length}
            </p>
            <div className="rounded-2xl bg-white overflow-hidden" style={{ border: `1px solid ${LINE}` }}>
              {results.map((w, i) => {
                const active = selected?.id === w.id;
                return (
                  <button
                    key={w.id}
                    onClick={() => openWedding(w)}
                    aria-current={active}
                    className="w-full text-left flex items-center gap-3 px-4 py-3.5 transition-colors"
                    style={{
                      borderTop: i ? `1px solid ${LINE}` : undefined,
                      background: active ? "#EAF3FA" : undefined,
                    }}
                  >
                    <span
                      className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-[11px] font-bold"
                      style={{ background: active ? NAVY : BG, color: active ? "#fff" : BLUE }}
                    >
                      {isUzatu(w) ? "ҚҰ" : "ТОЙ"}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block truncate text-[14px] font-semibold">
                        {coupleName(w)}
                      </span>
                      <span className="block truncate text-[12px] mt-0.5" style={{ color: MUTED }}>
                        {weddingWhen(w.wedding_date) || "Күні жоқ"}
                        {w.phone ? ` · ${w.phone}` : ""}
                      </span>
                    </span>
                    <span style={{ color: active ? NAVY : MUTED }}>
                      <Icon name="chevron" />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Selected wedding */}
        {selected && (
          <section className="adm-in mt-5" key={selected.id}>
            {/* Wedding header */}
            <div
              className="rounded-3xl p-5 text-white relative overflow-hidden"
              style={{ background: `linear-gradient(150deg, ${NAVY} 0%, #14507E 100%)` }}
            >
              <div
                aria-hidden
                className="absolute -right-10 -top-10 w-40 h-40 rounded-full"
                style={{ border: "1px solid rgba(255,255,255,0.12)" }}
              />
              <div className="flex items-start justify-between gap-3">
                <p
                  className="text-[10.5px] font-semibold uppercase"
                  style={{ letterSpacing: "0.24em", color: "#9CC7E6" }}
                >
                  {isUzatu(selected) ? "Қыз ұзату" : "Үйлену тойы"}
                </p>
                <button
                  onClick={closeWedding}
                  className="text-[11.5px] font-medium rounded-full px-2.5 py-1"
                  style={{ background: "rgba(255,255,255,0.12)", color: "#DCEBF6" }}
                >
                  Басқасын іздеу
                </button>
              </div>
              <h2
                className="mt-2"
                style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 32, lineHeight: 1.1 }}
              >
                {coupleName(selected)}
              </h2>
              {weddingWhen(selected.wedding_date) && (
                <p className="mt-1.5 text-[13px]" style={{ color: "#BFD9EC" }}>
                  {weddingWhen(selected.wedding_date)}
                </p>
              )}

              <div className="mt-4 grid grid-cols-3 gap-2">
                <a
                  href={`/weddings/${selected.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium"
                  style={{ background: "rgba(255,255,255,0.1)" }}
                >
                  <Icon name="open" />
                  Шақыру
                </a>
                <button
                  onClick={copyLink}
                  className="rounded-xl py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium"
                  style={{ background: copied ? "rgba(31,157,99,0.35)" : "rgba(255,255,255,0.1)" }}
                >
                  <Icon name={copied ? "check" : "copy"} />
                  {copied ? "Көшірілді" : "Сілтеме"}
                </button>
                <button
                  onClick={() => void loadData(selected.id)}
                  disabled={loading}
                  className="rounded-xl py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium disabled:opacity-60"
                  style={{ background: "rgba(255,255,255,0.1)" }}
                >
                  <Icon name="refresh" className={loading ? "adm-spin" : undefined} />
                  Жаңарту
                </button>
              </div>
            </div>

            {/* Stats */}
            <div
              className="mt-3 rounded-2xl bg-white p-4"
              style={{ border: `1px solid ${LINE}` }}
            >
              <div className="flex items-end justify-between">
                <div>
                  <p
                    className="text-[10.5px] font-semibold uppercase"
                    style={{ letterSpacing: "0.2em", color: MUTED }}
                  >
                    Барлық жауап
                  </p>
                  <p style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 44, lineHeight: 1 }} className="mt-1">
                    {loading && total === 0 ? "…" : total}
                  </p>
                </div>
                {dupeCount > 0 && (
                  <p className="text-[11.5px] text-right max-w-[55%]" style={{ color: MUTED }}>
                    Оның {dupeCount}-і қайталанған есім
                  </p>
                )}
              </div>

              <div
                className="mt-3 h-2.5 rounded-full overflow-hidden flex"
                style={{ background: BG }}
                role="img"
                aria-label={ORDER.map((s) => `${STATUS[s].label}: ${counts[s]}`).join(", ")}
              >
                {total > 0 &&
                  ORDER.map((s) =>
                    counts[s] ? (
                      <span
                        key={s}
                        style={{
                          width: `${(counts[s] / total) * 100}%`,
                          background: STATUS[s].color,
                          transition: "width .5s ease",
                        }}
                      />
                    ) : null,
                  )}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {ORDER.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setTab("rsvp");
                      setFilter((f) => (f === s ? "all" : s));
                    }}
                    aria-pressed={filter === s}
                    className="rounded-xl px-2.5 py-2 text-left transition-colors"
                    style={{
                      background: filter === s ? STATUS[s].soft : "transparent",
                      border: `1px solid ${filter === s ? STATUS[s].color + "55" : LINE}`,
                    }}
                  >
                    <span className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: BODY }}>
                      <span className="w-2 h-2 rounded-full" style={{ background: STATUS[s].color }} />
                      {STATUS[s].label}
                    </span>
                    <span className="block mt-0.5 text-[20px] font-bold" style={{ color: STATUS[s].color }}>
                      {counts[s]}
                      <span className="text-[11px] font-medium ml-1" style={{ color: MUTED }}>
                        {total ? `${Math.round((counts[s] / total) * 100)}%` : ""}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tabs */}
            <div
              role="tablist"
              className="mt-4 grid grid-cols-2 gap-1 rounded-full p-1 bg-white"
              style={{ border: `1px solid ${LINE}` }}
            >
              {(
                [
                  ["rsvp", "Жауаптар", total],
                  ["wishes", "Тілектер", wishes.length],
                ] as const
              ).map(([key, label, n]) => (
                <button
                  key={key}
                  role="tab"
                  aria-selected={tab === key}
                  onClick={() => setTab(key)}
                  className="rounded-full py-2.5 text-[13px] font-semibold transition-colors"
                  style={{
                    background: tab === key ? NAVY : "transparent",
                    color: tab === key ? "#fff" : BODY,
                  }}
                >
                  {label}
                  <span className="ml-1.5 text-[11px] font-medium" style={{ opacity: 0.7 }}>
                    {n}
                  </span>
                </button>
              ))}
            </div>

            {/* RSVP list */}
            {tab === "rsvp" && (
              <div className="mt-3">
                {total > 0 && (
                  <div className="flex items-center gap-2 mb-2.5">
                    <div
                      className="flex-1 flex items-center gap-2 rounded-xl px-3 bg-white"
                      style={{ border: `1px solid ${LINE}` }}
                    >
                      <span style={{ color: MUTED }}>
                        <Icon name="search" size={14} />
                      </span>
                      <input
                        value={nameQuery}
                        onChange={(e) => setNameQuery(e.target.value)}
                        placeholder="Есім бойынша табу"
                        aria-label="Есім бойынша табу"
                        className="w-full bg-transparent py-2.5 text-[13px] outline-none"
                      />
                    </div>
                    {filter !== "all" && (
                      <button
                        onClick={() => setFilter("all")}
                        className="shrink-0 rounded-xl px-3 py-2.5 text-[12px] font-semibold flex items-center gap-1"
                        style={{ background: STATUS[filter].soft, color: STATUS[filter].color }}
                      >
                        {STATUS[filter].label}
                        <Icon name="close" size={11} />
                      </button>
                    )}
                  </div>
                )}

                {loading && total === 0 ? (
                  <Skeleton />
                ) : rsvpError ? (
                  <Empty text="Жауаптарды жүктеу мүмкін болмады. «Жаңарту» басып көріңіз." />
                ) : total === 0 ? (
                  <Empty text="Әзірге ешкім жауап бермеді. Шақыру сілтемесін қонақтарға жіберіңіз." />
                ) : visible.length === 0 ? (
                  <Empty text="Сәйкес қонақ табылмады." />
                ) : (
                  <ul className="rounded-2xl bg-white overflow-hidden" style={{ border: `1px solid ${LINE}` }}>
                    {visible.map((r, i) => {
                      const st = STATUS[r.status] ?? STATUS.maybe;
                      const dup = (dupes.get(normName(r.name)) ?? 0) > 1;
                      return (
                        <li
                          key={r.id}
                          className="flex items-center gap-3 px-4 py-3"
                          style={{ borderTop: i ? `1px solid ${LINE}` : undefined }}
                        >
                          <span className="w-6 shrink-0 text-[11.5px] font-semibold tabular-nums" style={{ color: MUTED }}>
                            {i + 1}
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="flex items-center gap-1.5">
                              <span className="truncate text-[14px] font-semibold">{r.name}</span>
                              {dup && (
                                <span
                                  className="shrink-0 text-[9.5px] font-semibold uppercase rounded px-1.5 py-0.5"
                                  style={{ background: BG, color: MUTED, letterSpacing: "0.08em" }}
                                  title="Бұл есіммен бірнеше жауап келген"
                                >
                                  қайталанған
                                </span>
                              )}
                            </span>
                            <span className="block text-[11.5px] mt-0.5" style={{ color: MUTED }}>
                              {stamp(r.created_at)}
                            </span>
                          </span>
                          <span
                            className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                            style={{ background: st.soft, color: st.color }}
                          >
                            {st.label}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}

            {/* Wishes */}
            {tab === "wishes" && (
              <div className="mt-3">
                {loading && wishes.length === 0 ? (
                  <Skeleton />
                ) : wishError ? (
                  <Empty text="Тілектерді жүктеу мүмкін болмады. «Жаңарту» басып көріңіз." />
                ) : wishes.length === 0 ? (
                  <Empty text="Әзірге тілек жазылмаған." />
                ) : (
                  <ul className="flex flex-col gap-2.5">
                    {wishes.map((m) => (
                      <li
                        key={m.id}
                        className="rounded-2xl bg-white px-4 py-3.5"
                        style={{ border: `1px solid ${LINE}` }}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-[13px] font-bold"
                            style={{ background: "#EAF3FA", color: BLUE }}
                          >
                            {(m.sender_name || "?").trim().charAt(0).toUpperCase()}
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="block truncate text-[13.5px] font-semibold">
                              {m.sender_name || "Аты жоқ"}
                            </span>
                            <span className="block text-[11px]" style={{ color: MUTED }}>
                              {stamp(m.created_at)}
                            </span>
                          </span>
                        </div>
                        <p
                          className="mt-2.5 text-[13.5px] leading-relaxed whitespace-pre-line break-words"
                          style={{ color: BODY }}
                        >
                          {m.message}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Excel — pinned to the bottom of the 480px column */}
      {selected && (
        <div className="fixed bottom-0 inset-x-0 z-30 pointer-events-none">
          <div className="max-w-[480px] mx-auto px-5 pb-4 pt-6" style={{ background: `linear-gradient(to top, ${BG} 55%, rgba(243,248,252,0))` }}>
            <button
              onClick={() => void exportExcel()}
              disabled={exporting || loading || (total === 0 && wishes.length === 0)}
              className="pointer-events-auto w-full rounded-full py-3.5 text-[13.5px] font-semibold text-white flex items-center justify-center gap-2 transition-opacity disabled:opacity-40"
              style={{ background: "#1F7A4D", boxShadow: "0 10px 26px rgba(31,122,77,0.28)" }}
            >
              {exporting ? <Icon name="spinner" className="adm-spin" /> : <Icon name="download" />}
              Excel файлын жүктеу
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

/* ======================================================================
   Small pieces
   ====================================================================== */

function Empty({ text }: { text: string }) {
  return (
    <div
      className="rounded-2xl px-6 py-9 text-center text-[13px] leading-relaxed"
      style={{ border: `1px dashed ${LINE}`, color: MUTED, background: "rgba(255,255,255,0.5)" }}
    >
      {text}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="rounded-2xl bg-white overflow-hidden" style={{ border: `1px solid ${LINE}` }} aria-busy>
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex items-center gap-3 px-4 py-3.5 animate-pulse"
          style={{ borderTop: i ? `1px solid ${LINE}` : undefined }}
        >
          <span className="w-5 h-3 rounded" style={{ background: BG }} />
          <span className="flex-1">
            <span className="block h-3.5 w-2/5 rounded" style={{ background: "#E6EEF5" }} />
            <span className="block h-2.5 w-1/4 rounded mt-1.5" style={{ background: BG }} />
          </span>
          <span className="w-16 h-6 rounded-full" style={{ background: BG }} />
        </div>
      ))}
    </div>
  );
}

type IconName =
  | "back"
  | "search"
  | "close"
  | "chevron"
  | "clock"
  | "open"
  | "copy"
  | "check"
  | "refresh"
  | "download"
  | "spinner";

function Icon({ name, size = 16, className }: { name: IconName; size?: number; className?: string }) {
  const paths: Record<IconName, JSX.Element> = {
    back: <path d="M15 18l-6-6 6-6" />,
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </>
    ),
    close: <path d="M18 6L6 18M6 6l12 12" />,
    chevron: <path d="M9 18l6-6-6-6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    open: (
      <>
        <path d="M14 4h6v6" />
        <path d="M20 4l-9 9" />
        <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
      </>
    ),
    copy: (
      <>
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V5a1 1 0 0 1 1-1h10" />
      </>
    ),
    check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
    refresh: (
      <>
        <path d="M20 11a8 8 0 0 0-14.6-4.5L4 8" />
        <path d="M4 4v4h4" />
        <path d="M4 13a8 8 0 0 0 14.6 4.5L20 16" />
        <path d="M20 20v-4h-4" />
      </>
    ),
    download: (
      <>
        <path d="M12 4v11" />
        <path d="M7 10l5 5 5-5" />
        <path d="M5 20h14" />
      </>
    ),
    spinner: <path d="M21 12a9 9 0 1 1-6.2-8.56" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {paths[name]}
    </svg>
  );
}

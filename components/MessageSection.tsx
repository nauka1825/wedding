"use client";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { isPreviewWeddingId } from "@/lib/sample-wedding";
import { MONTHS } from "@/lib/wedding-utils";

type Message = {
  id: string;
  wedding_id: string;
  sender_name: string;
  message: string;
  created_at: string;
};

type Lang = "kk" | "mn";



/* ======================================================================
   BILINGUAL SUPPORT (Kazakh / Mongolian)
   ====================================================================== */
interface MessageTranslationSet {
  leaveWish: string;
  wishAriaLabel: (n: number) => string;
  emptyState: string;
  writeYourWish: string;
  nameLabel: string;
  namePlaceholder: string;
  wishLabel: string;
  wishPlaceholder: string;
  sent: string;
  sending: string;
  send: string;
  hide: string;
  viewAll: (n: number) => string;
  dateLocale: string;
}

const MESSAGE_TRANSLATIONS: Record<Lang, MessageTranslationSet> = {
  kk: {
    leaveWish: "Тілек қалдыру",
    wishAriaLabel: (n) => `Тілек ${n}`,
    emptyState: "Алғашқы тілекті сіз қалдырыңыз",
    writeYourWish: "Тілегіңізді жазыңыз",
    nameLabel: "Есіміңіз",
    namePlaceholder: "Сіздің есіміңіз...",
    wishLabel: "Тілегіңіз",
    wishPlaceholder: "Жас жұпқа жылы тілектеріңізді жазыңыз...",
    sent: "Жіберілді!",
    sending: "Жіберілуде...",
    send: "Жіберу",
    hide: "Жасыру",
    viewAll: (n) => `Барлық тілектерді көру (${n})`,
    dateLocale: "kk-KZ",
  },
  mn: {
    leaveWish: "Ерөөл үлдээх",
    wishAriaLabel: (n) => `Ерөөл ${n}`,
    emptyState: "Анхны ерөөлийг та үлдээгээрэй",
    writeYourWish: "Ерөөлөө бичнэ үү",
    nameLabel: "Нэр",
    namePlaceholder: "Таны нэр...",
    wishLabel: "Таны ерөөл",
    wishPlaceholder: "Залуу гэр бүлд дулаан ерөөл хүсэлтээ бичнэ үү...",
    sent: "Илгээгдлээ!",
    sending: "Илгээж байна...",
    send: "Илгээх",
    hide: "Нуух",
    viewAll: (n) => `Бүх ерөөлийг харах (${n})`,
    dateLocale: "mn-MN",
  },
};

const MAX_LEN = 500;

/**
 * Guests' wishes, shared by every template. Flat and modern on purpose — no
 * cards: a large rotating quote of the latest wishes, an underlined form and a
 * plain list separated by thin lines. Fonts are inherited from the template;
 * `displayFont` is used for the quotes.
 */
export default function MessageSection({
  weddingId,
  accentColor = "#602846",
  lang = "kk",
  dark = false,
  displayFont = "'Playfair', Georgia, serif",
  showTitle = true,
}: {
  weddingId: string;
  accentColor?: string;
  /** Kept for older call sites; no longer used (the section has no cards). */
  lightColor?: string;
  /** Kept for older call sites; no longer used. */
  borderColor?: string;
  lang?: Lang;
  /** Set on dark templates: light text and lines. */
  dark?: boolean;
  displayFont?: string;
  /** The small "leave a wish" heading; turn off when the template has its own. */
  showTitle?: boolean;
}) {
  const t = MESSAGE_TRANSLATIONS[lang];
  const ink = dark ? "#f3f4f6" : "#1e1b18";
  const muted = dark ? "rgba(243,244,246,0.62)" : "rgba(30,27,24,0.55)";
  const line = dark ? "rgba(255,255,255,0.22)" : "rgba(30,27,24,0.16)";
  const onAccent = dark ? "#0f172a" : "#fff";

  const [messages, setMessages] = useState<Message[]>([]);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [current, setCurrent] = useState(0);
  const [focus, setFocus] = useState<"name" | "text" | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetchMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingId]);

  const top = messages.slice(0, 5);
  useEffect(() => {
    if (top.length <= 1) return;
    timer.current = setInterval(() => setCurrent((c) => (c + 1) % top.length), 4200);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [top.length]);

  async function fetchMessages() {
    // Demo / unsaved preview: nothing to load from the database.
    if (isPreviewWeddingId(weddingId)) return;
    const { data, error } = await supabase
      .from("wedding_messages")
      .select("*")
      .eq("wedding_id", weddingId)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("wedding_messages fetch error:", error);
      return;
    }
    if (data) setMessages(data);
  }

  function afterSend() {
    setName("");
    setText("");
    setSent(true);
    setCurrent(0);
    setTimeout(() => setSent(false), 3000);
  }

  async function handleSubmit() {
    if (!name.trim() || !text.trim()) return;
    // Demo / unsaved preview: show the wish locally without saving it.
    if (isPreviewWeddingId(weddingId)) {
      setMessages((prev) => [
        {
          id: String(Date.now()),
          wedding_id: weddingId,
          sender_name: name.trim(),
          message: text.trim(),
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
      afterSend();
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("wedding_messages").insert({
      wedding_id: weddingId,
      sender_name: name.trim(),
      message: text.trim(),
    });
    if (!error) {
      afterSend();
      await fetchMessages();
    } else {
      console.error("wedding_messages insert error:", error);
    }
    setLoading(false);
  }

  const disabled = loading || !name.trim() || !text.trim();
  const label: React.CSSProperties = {
    display: "block",
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.2em",
    textTransform: "uppercase",
    color: muted,
    margin: 0,
  };
  const field = (active: boolean): React.CSSProperties => ({
    width: "100%",
    padding: "12px 0 10px",
    fontSize: 17,
    fontFamily: "inherit",
    color: ink,
    background: "transparent",
    border: 0,
    borderBottom: `1px solid ${active ? accentColor : line}`,
    borderRadius: 0,
    outline: "none",
    resize: "none",
    transition: "border-color .25s",
  });
  // Browsers lack short Kazakh month names ("M12 23"), so use our own.
  const fmtDate = (iso: string) => {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return "";
    return lang === "mn"
      ? `${dt.getMonth() + 1}-р сарын ${dt.getDate()}`
      : `${dt.getDate()} ${MONTHS.kk[dt.getMonth()]}`;
  };

  return (
    <div style={{ fontFamily: "inherit", color: ink, textAlign: "left" }}>
      <style
        dangerouslySetInnerHTML={{
          __html:
            "@import url('https://fonts.googleapis.com/css2?family=Playfair:ital,wght@0,400;0,500;1,400;1,500&display=swap');",
        }}
      />

      {showTitle && (
        <div className="flex items-center justify-center gap-3" style={{ marginBottom: 28 }}>
          <span style={{ width: 36, height: 1, background: line }} />
          <span style={{ ...label, color: accentColor }}>{t.leaveWish}</span>
          <span style={{ width: 36, height: 1, background: line }} />
        </div>
      )}

      {/* ── Latest wishes, one at a time ── */}
      {top.length > 0 ? (
        <figure style={{ margin: "0 0 40px", textAlign: "center" }}>
          <span
            aria-hidden
            style={{ display: "block", fontFamily: displayFont, fontSize: 64, lineHeight: 0.6, height: 30, color: accentColor, opacity: 0.55 }}
          >
            “
          </span>
          <div className="grid" aria-live="polite">
            {top.map((m, i) => (
              <div
                key={m.id}
                aria-hidden={i !== current}
                style={{
                  gridArea: "1 / 1",
                  opacity: i === current ? 1 : 0,
                  translate: i === current ? "0 0" : "0 8px",
                  transition: "opacity .7s ease, translate .7s ease",
                  pointerEvents: i === current ? "auto" : "none",
                }}
              >
                <blockquote
                  style={{
                    fontFamily: displayFont,
                    fontStyle: "italic",
                    fontSize: 21,
                    lineHeight: 1.5,
                    margin: 0,
                    color: ink,
                    overflowWrap: "anywhere",
                    whiteSpace: "pre-line",
                  }}
                >
                  {m.message}
                </blockquote>
                <figcaption style={{ ...label, marginTop: 14, color: accentColor }}>— {m.sender_name}</figcaption>
              </div>
            ))}
          </div>
          {top.length > 1 && (
            <div className="flex items-center justify-center gap-1.5" style={{ marginTop: 18 }}>
              {top.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={t.wishAriaLabel(i + 1)}
                  onClick={() => setCurrent(i)}
                  style={{
                    width: i === current ? 18 : 6,
                    height: 6,
                    borderRadius: 3,
                    border: 0,
                    padding: 0,
                    background: i === current ? accentColor : line,
                    transition: "width .3s, background .3s",
                    cursor: "pointer",
                  }}
                />
              ))}
            </div>
          )}
        </figure>
      ) : (
        <p style={{ textAlign: "center", fontFamily: displayFont, fontStyle: "italic", fontSize: 18, color: muted, margin: "0 0 32px" }}>
          {t.emptyState}
        </p>
      )}

      {/* ── Write a wish ── */}
      <label htmlFor={`wish-name-${weddingId}`} style={label}>
        {t.nameLabel}
      </label>
      <input
        id={`wish-name-${weddingId}`}
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setSent(false);
        }}
        onFocus={() => setFocus("name")}
        onBlur={() => setFocus(null)}
        placeholder={t.namePlaceholder}
        autoComplete="name"
        style={field(focus === "name")}
      />
      <div className="flex items-baseline justify-between" style={{ marginTop: 26 }}>
        <label htmlFor={`wish-text-${weddingId}`} style={label}>
          {t.wishLabel}
        </label>
        <span style={{ fontSize: 11, color: muted }}>
          {text.length}/{MAX_LEN}
        </span>
      </div>
      <textarea
        id={`wish-text-${weddingId}`}
        value={text}
        onChange={(e) => {
          setText(e.target.value.slice(0, MAX_LEN));
          setSent(false);
        }}
        onFocus={() => setFocus("text")}
        onBlur={() => setFocus(null)}
        placeholder={t.wishPlaceholder}
        rows={3}
        style={field(focus === "text")}
      />

      <button
        type="button"
        onClick={handleSubmit}
        disabled={disabled}
        className="w-full flex items-center justify-center gap-2 rounded-full transition-opacity"
        style={{
          marginTop: 26,
          padding: "15px 0",
          background: accentColor,
          color: onAccent,
          fontFamily: "inherit",
          fontSize: 13,
          fontWeight: 600,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          border: 0,
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled && !sent ? 0.45 : 1,
        }}
      >
        {sent ? (
          <>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
              <polyline points="20 6 9 17 4 12" />
            </svg>
            {t.sent}
          </>
        ) : loading ? (
          t.sending
        ) : (
          <>
            {t.send}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </>
        )}
      </button>

      {/* ── All wishes ── */}
      {messages.length > 1 && (
        <div style={{ marginTop: 30 }}>
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            aria-expanded={showAll}
            className="w-full flex items-center justify-center gap-2"
            style={{ ...label, display: "flex", color: accentColor, background: "none", border: 0, padding: "8px 0", cursor: "pointer" }}
          >
            {showAll ? t.hide : t.viewAll(messages.length)}
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              style={{ rotate: showAll ? "180deg" : "0deg", transition: "rotate .3s" }}
              aria-hidden
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          {showAll && (
            <ul style={{ listStyle: "none", margin: "12px 0 0", padding: 0 }}>
              {messages.map((m) => (
                <li key={m.id} className="flex gap-3" style={{ padding: "16px 0", borderTop: `1px solid ${line}` }}>
                  <span
                    aria-hidden
                    className="flex items-center justify-center shrink-0"
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      background: `${accentColor}1f`,
                      color: accentColor,
                      fontWeight: 600,
                      fontSize: 14,
                    }}
                  >
                    {(m.sender_name || "?").trim().charAt(0).toUpperCase()}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: ink }}>
                      {m.sender_name}
                      <span style={{ fontWeight: 400, fontSize: 12, color: muted, marginLeft: 8 }}>{fmtDate(m.created_at)}</span>
                    </p>
                    <p style={{ margin: "4px 0 0", fontSize: 15, lineHeight: 1.55, color: ink, overflowWrap: "anywhere", whiteSpace: "pre-line" }}>
                      {m.message}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

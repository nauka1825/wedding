"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { isPreviewWeddingId } from "@/lib/sample-wedding";

type RSVPStatus = "attending" | "not_attending" | "maybe";
type Lang = "kk" | "mn";

const STORAGE_KEY = (weddingId: string) => `rsvp_sent_${weddingId}`;


/* ======================================================================
   BILINGUAL SUPPORT (Kazakh / Mongolian)
   ====================================================================== */
interface RsvpTranslationSet {
  options: { value: RSVPStatus; label: string; desc: string }[];
  writeYourName: string;
  namePlaceholder: string;
  attendingQuestion: string;
  errorMsg: string;
  thanks: string;
  received: string;
  sending: string;
  send: string;
}

const RSVP_TRANSLATIONS: Record<Lang, RsvpTranslationSet> = {
  kk: {
    options: [
      { value: "attending", label: "Келемін", desc: "Тойға қатысамын" },
      { value: "maybe", label: "Мүмкін", desc: "Әлі белгісіз" },
      {
        value: "not_attending",
        label: "Келе алмаймын",
        desc: "Қатыса алмаймын",
      },
    ],
    writeYourName: "Атыңызды жазыңыз",
    namePlaceholder: "Сіздің атыңыз",
    attendingQuestion: "Тойға қатысасыз ба?",
    errorMsg: "Қате орын алды. Қайталап көріңіз.",
    thanks: "Рахмет!",
    received: "Жауабыңыз қабылданды.",
    sending: "Жіберілуде...",
    send: "Жіберу",
  },
  mn: {
    options: [
      { value: "attending", label: "Ирнэ", desc: "Хуримд оролцоно" },
      { value: "maybe", label: "Магадгүй", desc: "Одоохондоо тодорхойгүй" },
      { value: "not_attending", label: "Ирэхгүй", desc: "Оролцох боломжгүй" },
    ],
    writeYourName: "Нэрээ бичнэ үү",
    namePlaceholder: "Таны нэр",
    attendingQuestion: "Хуримд ирэх үү?",
    errorMsg: "Алдаа гарлаа. Дахин оролдоно уу.",
    thanks: "Баярлалаа!",
    received: "Таны хариулт хүлээн авлаа.",
    sending: "Илгээж байна...",
    send: "Илгээх",
  },
};

/**
 * Guest reply form, shared by every template. Flat and modern on purpose: an
 * underlined name field, three pill choices and one button — no boxes, so it
 * sits naturally inside any design. Fonts are inherited from the template;
 * `displayFont` is used for the "thank you" line.
 */
export default function RSVPSection({
  weddingId,
  accentColor = "#7B3F5E",
  lang = "kk",
  dark = false,
  displayFont = "'Playfair', Georgia, serif",
}: {
  weddingId: string;
  accentColor?: string;
  /** Kept for older call sites; no longer used (the form has no background). */
  lightColor?: string;
  lang?: Lang;
  /** Set on dark templates: light text and lines, dark button text. */
  dark?: boolean;
  displayFont?: string;
}) {
  const t = RSVP_TRANSLATIONS[lang];
  const text = dark ? "#f3f4f6" : "#1e1b18";
  const muted = dark ? "rgba(243,244,246,0.62)" : "rgba(30,27,24,0.55)";
  const line = dark ? "rgba(255,255,255,0.22)" : "rgba(30,27,24,0.16)";
  const onAccent = dark ? "#0f172a" : "#fff";

  const [name, setName] = useState("");
  const [status, setStatus] = useState<RSVPStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (isPreviewWeddingId(weddingId)) return;
    if (localStorage.getItem(STORAGE_KEY(weddingId))) setDone(true);
  }, [weddingId]);

  async function handleSubmit() {
    if (!name.trim() || !status) return;
    // Demo / unsaved preview: show the success state without saving.
    if (isPreviewWeddingId(weddingId)) {
      setDone(true);
      return;
    }
    setLoading(true);
    setError("");
    const { error: err } = await supabase.from("rsvp").insert({
      wedding_id: weddingId,
      name: name.trim(),
      status,
    });
    if (err) {
      setError(t.errorMsg);
    } else {
      localStorage.setItem(STORAGE_KEY(weddingId), "1");
      setDone(true);
    }
    setLoading(false);
  }

  const label: React.CSSProperties = {
    display: "block",
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.2em",
    textTransform: "uppercase",
    color: muted,
    margin: 0,
  };

  // ── Already sent ──
  if (done) {
    return (
      <div className="rsvp-in" style={{ textAlign: "center", padding: "8px 0", fontFamily: "inherit" }}>
        <style dangerouslySetInnerHTML={{ __html: "@keyframes rsvp-in{from{opacity:0;translate:0 12px}}.rsvp-in{animation:rsvp-in .7s ease both}" }} />
        <span
          className="inline-flex items-center justify-center"
          style={{ width: 52, height: 52, borderRadius: "50%", border: `1px solid ${accentColor}`, color: accentColor }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
        <p style={{ fontFamily: displayFont, fontStyle: "italic", fontSize: 28, color: text, margin: "14px 0 4px" }}>
          {t.thanks}
        </p>
        <p style={{ fontSize: 14, color: muted, margin: 0 }}>{t.received}</p>
      </div>
    );
  }

  const ready = !!name.trim() && !!status;

  // ── Form ──
  return (
    <div style={{ fontFamily: "inherit", color: text, textAlign: "left" }}>
      <label htmlFor={`rsvp-name-${weddingId}`} style={label}>
        {t.writeYourName}
      </label>
      <input
        id={`rsvp-name-${weddingId}`}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={t.namePlaceholder}
        autoComplete="name"
        style={{
          width: "100%",
          padding: "12px 0 10px",
          fontSize: 18,
          fontFamily: "inherit",
          color: text,
          background: "transparent",
          border: 0,
          borderBottom: `1px solid ${focused ? accentColor : line}`,
          borderRadius: 0,
          outline: "none",
          transition: "border-color .25s",
        }}
      />

      <p style={{ ...label, marginTop: 28 }}>{t.attendingQuestion}</p>
      <div role="radiogroup" aria-label={t.attendingQuestion} className="flex flex-wrap gap-2" style={{ marginTop: 12 }}>
        {t.options.map((opt) => {
          const selected = status === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              title={opt.desc}
              onClick={() => setStatus(opt.value)}
              className="inline-flex items-center gap-2 rounded-full transition-colors active:scale-95"
              style={{
                padding: "10px 16px",
                fontSize: 14,
                fontWeight: selected ? 600 : 500,
                fontFamily: "inherit",
                cursor: "pointer",
                border: `1px solid ${selected ? accentColor : line}`,
                background: selected ? accentColor : "transparent",
                color: selected ? onAccent : text,
              }}
            >
              {selected && (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden>
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
              {opt.label}
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" style={{ color: "#c0392b", fontSize: 13, margin: "16px 0 0" }}>
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading || !ready}
        className="w-full flex items-center justify-center gap-2 rounded-full transition-opacity"
        style={{
          marginTop: 28,
          padding: "15px 0",
          background: accentColor,
          color: onAccent,
          fontFamily: "inherit",
          fontSize: 13,
          fontWeight: 600,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          border: 0,
          cursor: ready ? "pointer" : "not-allowed",
          opacity: loading || !ready ? 0.45 : 1,
        }}
      >
        {loading ? (
          <>
            <style dangerouslySetInnerHTML={{ __html: "@keyframes rsvp-spin{to{rotate:360deg}}" }} />
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "rsvp-spin 1s linear infinite" }} aria-hidden>
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            {t.sending}
          </>
        ) : (
          <>
            {t.send}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </>
        )}
      </button>
    </div>
  );
}

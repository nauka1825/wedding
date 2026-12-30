"use client";

import { StaticCss } from "@/components/templates/kit/static";
/* The first screen of a үйлену той invitation: the wedding photo full
   screen, the couple's names, and the language choice (Қазақша / Монгол).
   The invitation then opens in that language — the designs have no
   language switch of their own. ұзату invitations are Kazakh only and open
   directly. */

import { useState, type CSSProperties } from "react";
import type { Wedding } from "@/lib/supabase";
import TemplateRenderer from "@/components/TemplateRenderer";
import { formatWeddingDateDots, type Lang } from "@/lib/wedding-utils";
import { isUzatuTemplate } from "@/lib/sample-wedding";
import { CanvasFx, prefersReducedMotion } from "@/components/templates/kit/canvas";

const SERIF = "'Cormorant Garamond', Georgia, serif";
const SANS = "'Onest', system-ui, sans-serif";
const CHAMPAGNE = "#F3DDB3";
const INK = "#15110E";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,400;1,500&family=Onest:wght@400;500;600;700&display=swap');
@keyframes lg-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
.lg-rise { animation: lg-rise .9s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d, 0ms); }
@keyframes lg-zoom { from { transform: scale(1.14); } to { transform: scale(1.02); } }
.lg-photo { animation: lg-zoom 2.6s cubic-bezier(.22,1,.36,1) both; }
.lg-photo-wrap, .lg-panel { transition: opacity .5s ease, transform .55s cubic-bezier(.22,1,.36,1), filter .55s ease; }
.lg-leave .lg-photo-wrap { opacity: 0; transform: scale(1.08); filter: blur(8px); }
.lg-leave .lg-panel { opacity: 0; transform: translateY(28px); }
.lg-choice:focus-visible { outline: 3px solid ${CHAMPAGNE}; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .lg-rise, .lg-photo { animation: none; } }
`;

const CHOICES: { lang: Lang; name: string }[] = [
  { lang: "kk", name: "Қазақша" },
  { lang: "mn", name: "Монгол" },
];

const delay = (ms: number) => ({ ["--d" as string]: `${ms}ms` }) as CSSProperties;

function LanguagePicker({ wedding, onSelect }: { wedding: Wedding; onSelect: (lang: Lang) => void }) {
  const [picked, setPicked] = useState<Lang | null>(null);
  const photo = wedding.main_photo_url || wedding.gallery_urls?.[0] || wedding.photo5_url || null;
  const names = [wedding.male_name, wedding.female_name].map((n) => (n || "").trim()).filter(Boolean);
  const date = formatWeddingDateDots(wedding.wedding_date);

  const choose = (lang: Lang) => {
    if (picked) return;
    setPicked(lang);
    window.setTimeout(() => onSelect(lang), prefersReducedMotion() ? 0 : 520);
  };

  return (
    <div
      className={`relative h-[100svh] min-h-[600px] w-full overflow-hidden ${picked ? "lg-leave" : ""}`}
      style={{ background: INK, fontFamily: SANS }}
    >
      <StaticCss css={CSS} />

      {/* The wedding photo, full screen */}
      <div className="lg-photo-wrap absolute inset-0">
        {photo ? (
          <img src={photo} alt="" className="lg-photo h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full" style={{ background: "radial-gradient(ellipse at 50% 30%, #4A3A2C 0%, #15110E 70%)" }} />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,8,7,0.5) 0%, rgba(10,8,7,0) 20%, rgba(10,8,7,0) 42%, rgba(10,8,7,0.62) 66%, rgba(10,8,7,0.92) 86%, rgba(10,8,7,0.97) 100%)",
          }}
        />
      </div>
      <CanvasFx kind="bokeh" colors={["#FFFFFF", CHAMPAGNE]} density={0.45} />

      {/* Names, date and the language choice */}
      <div className="lg-panel absolute inset-x-0 bottom-0 z-10 px-5 text-center text-white" style={{ paddingBottom: "max(40px, calc(env(safe-area-inset-bottom) + 20px))" }}>
        <h1 className="lg-rise" style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: "clamp(40px, 12vw, 56px)", lineHeight: 1.02, ...delay(220) }}>
          {names.map((n, i) => (
            <span key={i}>
              {i > 0 && (
                <span className="mx-2.5 inline-block align-middle" style={{ fontSize: "0.55em", color: CHAMPAGNE }}>
                  &amp;
                </span>
              )}
              <span className="inline-block">{n}</span>
            </span>
          ))}
        </h1>
        {date && (
          <div className="lg-rise mt-4 flex items-center justify-center gap-3 text-[12px] font-medium tracking-[0.32em] text-white/80" style={delay(320)}>
            <span className="h-px w-9 bg-white/35" />
            {date}
            <span className="h-px w-9 bg-white/35" />
          </div>
        )}

        <p className="lg-rise mt-9 text-[13px] text-white/80" style={delay(420)}>
          Тілді таңдаңыз · Хэлээ сонгоно уу
        </p>
        <div className="lg-rise mx-auto mt-4 grid max-w-[290px] grid-cols-2 gap-3" style={delay(500)}>
          {CHOICES.map((c) => {
            const on = picked === c.lang;
            return (
              <button
                key={c.lang}
                type="button"
                lang={c.lang}
                onClick={() => choose(c.lang)}
                disabled={!!picked}
                className="lg-choice h-[46px] rounded-full transition-all duration-300 active:scale-[0.97] disabled:cursor-default"
                style={{
                  background: on ? CHAMPAGNE : "rgba(255,255,255,0.16)",
                  color: on ? INK : "#fff",
                  border: `1px solid ${on ? CHAMPAGNE : "rgba(255,255,255,0.4)"}`,
                  backdropFilter: "blur(14px)",
                  WebkitBackdropFilter: "blur(14px)",
                  opacity: picked && !on ? 0.5 : 1,
                  fontFamily: SERIF,
                  fontStyle: "italic",
                  fontSize: 21,
                  fontWeight: 500,
                  lineHeight: 1,
                }}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function WeddingLanguageGate({
  wedding,
  onLang,
}: {
  wedding: Wedding;
  /** Called with the chosen language instead of opening the invitation here
   *  (the design preview uses it to switch to its own URL). */
  onLang?: (lang: Lang) => void;
}) {
  const [lang, setLang] = useState<Lang | null>(null);

  // ұзату designs are Kazakh only — no language choice, open them directly.
  if (isUzatuTemplate(wedding.template) || !(wedding.male_name || "").trim()) {
    return (
      <div className="relative">
        <TemplateRenderer wedding={wedding} lang="kk" />
      </div>
    );
  }

  if (!lang) {
    return <LanguagePicker wedding={wedding} onSelect={(l) => (onLang ? onLang(l) : setLang(l))} />;
  }

  return (
    <div className="relative">
      <TemplateRenderer wedding={wedding} lang={lang} />
    </div>
  );
}

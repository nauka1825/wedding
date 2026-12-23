"use client";

/* Той бағдарламасы / Хуримын хөтөлбөр — a vertical timeline shared by all
   templates. Each template passes its own colours and fonts. Renders nothing
   when the wedding has no programme. */

import type { CSSProperties } from "react";
import { parseProgram, programTitle, type Lang } from "@/lib/wedding-utils";

const HEADING: Record<Lang, string> = {
  kk: "Той бағдарламасы",
  mn: "Хуримын хөтөлбөр",
};

export type ProgramTheme = {
  title: string;
  text: string;
  muted: string;
  accent: string;
  line: string;
  card?: string;
  cardBorder?: string;
  displayFont: string;
  bodyFont: string;
  labelFont?: string;
};

export default function WeddingProgram({
  program,
  lang,
  theme: th,
  showHeading = true,
  radius = 20,
  style,
}: {
  program: unknown;
  lang: Lang;
  theme: ProgramTheme;
  showHeading?: boolean;
  radius?: number;
  style?: CSSProperties;
}) {
  const items = parseProgram(program);
  if (items.length === 0) return null;

  return (
    <section
      aria-label={HEADING[lang]}
      style={{
        background: th.card ?? "transparent",
        border: th.cardBorder ? `1px solid ${th.cardBorder}` : undefined,
        borderRadius: radius,
        padding: th.card ? "26px 20px 22px" : "8px 0",
        ...style,
      }}
    >
      {showHeading && (
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={th.accent} strokeWidth="1.5" strokeLinecap="round" aria-hidden>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          <h3
            style={{
              fontFamily: th.displayFont,
              fontSize: 26,
              fontWeight: 500,
              color: th.title,
              lineHeight: 1.2,
              marginTop: 6,
            }}
          >
            {HEADING[lang]}
          </h3>
        </div>
      )}

      <ol style={{ listStyle: "none", margin: 0, padding: 0, textAlign: "left" }}>
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li
              key={i}
              style={{
                display: "grid",
                gridTemplateColumns: "64px 18px 1fr",
                columnGap: 12,
                alignItems: "stretch",
              }}
            >
              <span
                style={{
                  fontFamily: th.labelFont ?? th.bodyFont,
                  fontWeight: 700,
                  fontSize: 16,
                  letterSpacing: "0.04em",
                  color: th.accent,
                  textAlign: "right",
                  paddingTop: 1,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {item.time}
              </span>
              <span style={{ position: "relative", display: "flex", justifyContent: "center" }} aria-hidden>
                <span
                  style={{
                    width: 11,
                    height: 11,
                    marginTop: 5,
                    borderRadius: "50%",
                    background: th.accent,
                    boxShadow: `0 0 0 4px ${th.accent}26`,
                    position: "relative",
                    zIndex: 1,
                  }}
                />
                {!last && (
                  <span
                    style={{
                      position: "absolute",
                      top: 16,
                      bottom: -4,
                      width: 1.5,
                      background: th.line,
                    }}
                  />
                )}
              </span>
              <p
                className="whitespace-pre-line"
                style={{
                  fontFamily: th.bodyFont,
                  fontSize: 16,
                  lineHeight: 1.45,
                  color: th.text,
                  paddingBottom: last ? 0 : 20,
                  margin: 0,
                }}
              >
                {programTitle(item, lang)}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

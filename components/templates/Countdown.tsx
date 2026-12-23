"use client";

import { useEffect, useState } from "react";
import { parseWeddingDate, type Lang } from "@/lib/wedding-utils";

const LABELS: Record<Lang, { title: string; units: string[]; today: string }> = {
  kk: {
    title: "Тойға дейін",
    units: ["күн", "сағат", "минут", "секунд"],
    today: "Той бүгін! Күтеміз!",
  },
  mn: {
    title: "Хурим хүртэл",
    units: ["өдөр", "цаг", "минут", "секунд"],
    today: "Хурим өнөөдөр! Хүлээж байна!",
  },
};

/** Live "days / hours / minutes / seconds until the wedding" strip.
 *  Each template passes its own colours and fonts so it blends in.
 *  Renders nothing when the date is missing or already well in the past. */
export default function Countdown({
  dateStr,
  lang,
  color,
  mutedColor,
  tileBackground,
  tileBorder,
  numberFont,
  labelFont,
  showTitle = true,
}: {
  dateStr: string | null | undefined;
  lang: Lang;
  color: string;
  mutedColor: string;
  tileBackground: string;
  tileBorder: string;
  numberFont: string;
  labelFont: string;
  showTitle?: boolean;
}) {
  const parts = parseWeddingDate(dateStr);
  const target = parts?.date.getTime() ?? null;
  // Rendered only after mount so server and client HTML always match.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (target === null) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (target === null || now === null) return null;
  const diff = target - now;
  const t = LABELS[lang];
  // More than a day after the wedding: hide the block entirely.
  if (diff < -24 * 3600 * 1000) return null;

  const labelStyle: React.CSSProperties = {
    fontFamily: labelFont,
    fontSize: 10,
    letterSpacing: "0.18em",
    textTransform: "uppercase",
    color: mutedColor,
    fontWeight: 600,
  };

  if (diff <= 0) {
    return (
      <p
        style={{
          ...labelStyle,
          fontSize: 12,
          color,
          textAlign: "center",
          margin: 0,
        }}
      >
        {t.today}
      </p>
    );
  }

  const s = Math.floor(diff / 1000);
  const values = [
    Math.floor(s / 86400),
    Math.floor((s % 86400) / 3600),
    Math.floor((s % 3600) / 60),
    s % 60,
  ];

  return (
    <div style={{ textAlign: "center" }}>
      {showTitle && (
        <p style={{ ...labelStyle, margin: "0 0 12px" }}>{t.title}</p>
      )}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: 8,
          maxWidth: 340,
          margin: "0 auto",
        }}
      >
        {values.map((v, i) => (
          <div
            key={i}
            style={{
              background: tileBackground,
              border: `1px solid ${tileBorder}`,
              borderRadius: 14,
              padding: "12px 4px 10px",
            }}
          >
            <div
              style={{
                fontFamily: numberFont,
                fontSize: 26,
                lineHeight: 1,
                fontWeight: 600,
                color,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {i === 0 ? v : String(v).padStart(2, "0")}
            </div>
            <div style={{ ...labelStyle, fontSize: 9, marginTop: 6, letterSpacing: "0.12em" }}>
              {t.units[i]}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

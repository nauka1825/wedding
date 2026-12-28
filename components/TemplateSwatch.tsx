import type { Template } from "@/lib/supabase";
import { CanvasFx, type FxKind } from "@/components/templates/kit/canvas";
import { isUzatuTemplate } from "@/lib/sample-wedding";

/** Each design's own moving layer, in its colours (the same effect the
 *  invitation itself uses). The canvas pauses when it is off screen. */
const FX: Record<Template, { kind: FxKind; colors: string[]; density?: number }> = {
  romantic: { kind: "petals", colors: ["#FFFFFF", "#F6B7C8", "#E3D3FA"] },
  luxury: { kind: "petals", colors: ["#F3EEE6", "#E9CFC0", "#D9C3A0"] },
  bohemian: { kind: "confetti", colors: ["#E9C46A", "#E39B7B", "#B7C9A8", "#ADC4E6"] },
  sage: { kind: "petals", colors: ["#FFFFFF", "#F2A7B4", "#E2809A"] },
  blush: { kind: "bokeh", colors: ["#FFFFFF", "#F2C94C", "#DCE8F7"], density: 2 },
  midnight: { kind: "dust", colors: ["#FFFFFF", "#E2CB9B"], density: 2 },
  terracotta: { kind: "bokeh", colors: ["#FFE2C6", "#F4C7B0", "#FFFFFF"], density: 2 },
  voyage: { kind: "dust", colors: ["#FFFFFF", "#F5E6B8", "#D4AF4F"], density: 2 },
  oyu: { kind: "dust", colors: ["#FFFFFF", "#EACB7C", "#9DB1D6"], density: 2 },
  azure: { kind: "bokeh", colors: ["#FFFFFF", "#F6E7E2", "#E3CBA0"], density: 2 },
  saukele: { kind: "butterflies", colors: ["#FFFFFF", "#D9C8F2", "#F6CADB", "#4A2C63"], density: 2.5 },
  aqqu: { kind: "petals", colors: ["#FFFFFF", "#F7B2BE", "#F29C8F"], density: 1.6 },
};

/** Small "mini invitation" thumbnail for a template: its colour gradient,
 *  its moving canvas layer (when `id` is given) and a framed card in the
 *  middle. Used on the home page, on /preview and in the forms. */
export default function TemplateSwatch({
  id,
  swatch,
  number,
  className = "",
  large = false,
}: {
  id?: Template;
  swatch: string;
  number: number;
  className?: string;
  large?: boolean;
}) {
  const shadow = "0 1px 6px rgba(0,0,0,0.35)";
  const fx = id ? FX[id] : undefined;
  // қыз ұзату has no groom: the bride's name alone, in bold
  const uzatu = isUzatuTemplate(id);
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: swatch }}>
      {fx && <CanvasFx kind={fx.kind} colors={fx.colors} density={fx.density ?? 1.5} />}
      <div
        className="absolute rounded-xl flex flex-col items-center justify-center text-center"
        style={{
          inset: large ? 16 : 12,
          border: "1px solid rgba(255,255,255,0.55)",
          background: "rgba(255,255,255,0.12)",
        }}
      >
        <span
          style={{
            color: "#fff",
            fontSize: large ? 10 : 8,
            fontWeight: 600,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            textShadow: shadow,
          }}
        >
          Шақыру
        </span>
        <span
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontStyle: "italic",
            fontWeight: uzatu ? 700 : 600,
            fontSize: uzatu ? (large ? 34 : 24) : large ? 30 : 22,
            color: "#fff",
            lineHeight: 1.1,
            marginTop: 4,
            textShadow: shadow,
          }}
        >
          {uzatu ? (
            "Альбина"
          ) : (
            <>
              Ж <span style={{ fontSize: large ? 20 : 15 }}>&amp;</span> А
            </>
          )}
        </span>
      </div>
      <span
        className="absolute top-2 left-2 rounded-full px-2 py-0.5"
        style={{ background: "rgba(0,0,0,0.32)", color: "#fff", fontSize: 10, fontWeight: 700 }}
      >
        {number}
      </span>
    </div>
  );
}

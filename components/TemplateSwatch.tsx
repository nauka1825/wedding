/** Small "mini invitation" thumbnail for a template: its colour gradient with
 *  a framed card in the middle. Used on the home page and on /preview. */
export default function TemplateSwatch({
  swatch,
  number,
  className = "",
  large = false,
}: {
  swatch: string;
  number: number;
  className?: string;
  large?: boolean;
}) {
  const shadow = "0 1px 6px rgba(0,0,0,0.35)";
  return (
    <div className={`relative ${className}`} style={{ background: swatch }}>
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
            fontWeight: 600,
            fontSize: large ? 30 : 22,
            color: "#fff",
            lineHeight: 1.1,
            marginTop: 4,
            textShadow: shadow,
          }}
        >
          Ж <span style={{ fontSize: large ? 20 : 15 }}>&amp;</span> А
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

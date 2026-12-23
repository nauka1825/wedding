"use client";

/**
 * Full-screen opening screen shared by all templates. The names write themselves
 * in, the photo slowly zooms out, and a "scroll down" cue invites the guest further.
 * Each template passes its own colours, fonts, frame and layout so they stay distinct:
 *  - "bottom": photo fills the screen, names over a tinted gradient at the bottom
 *  - "center": photo fills the screen, names in the middle over an even tint
 *  - "window": photo in an arched window on the template's paper, names below it
 */
import { useRef, type CSSProperties, type ReactNode } from "react";

export type HeroTheme = {
  layout?: "bottom" | "center" | "window";
  /** "r, g, b" of the overlay tint that keeps the text readable on the photo */
  tint: string;
  /** names */
  text: string;
  /** eyebrow, subtitle, scroll cue */
  soft: string;
  /** "&", lines, frame */
  accent: string;
  nameFont: string;
  nameStyle?: CSSProperties;
  /** font of the "&" between the names (defaults to nameFont) */
  joinerFont?: string;
  labelFont: string;
  /** background when there is no photo */
  fallback: string;
  /** "window" layout: background around the window (defaults to fallback) */
  paper?: string;
  frame?: "none" | "line" | "double" | "arch";
};

const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` }) as CSSProperties;
const ARCH = "50% 50% 16px 16px / 36% 36% 16px 16px";

export default function CinematicHero({
  id = "section-hero",
  photo,
  eyebrow,
  names,
  joiner = "&",
  subtitle,
  date,
  cue,
  theme: th,
  offset = 0,
  bottomInset = 0,
  children,
}: {
  id?: string;
  photo?: string | null;
  eyebrow?: string;
  /** one name (ұзату) or two (bride & groom); empty ones are skipped */
  names: (string | null | undefined)[];
  joiner?: string;
  subtitle?: string;
  date?: string | null;
  /** "scroll down" label */
  cue: string;
  theme: HeroTheme;
  /** height of a fixed header above the hero, so the hero fills exactly the rest of the screen */
  offset?: number;
  /** height of a fixed bar at the bottom of the screen (bottom navigation) */
  bottomInset?: number;
  /** extra decoration layered over the photo (hearts, stars…) */
  children?: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const shown = names.map((n) => (n ?? "").trim()).filter(Boolean);
  const layout = th.layout ?? "bottom";
  const windowed = layout === "window";
  const frame = th.frame ?? "line";

  const scrollDown = () => {
    // Works whether the page or an inner container scrolls.
    let next = ref.current?.nextElementSibling as HTMLElement | null;
    while (next && getComputedStyle(next).position === "fixed") next = next.nextElementSibling as HTMLElement | null;
    if (next) next.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollBy({ top: window.innerHeight * 0.9, behavior: "smooth" });
  };

  const tint = (a: number) => `rgba(${th.tint}, ${a})`;
  const frameRadius =
    frame === "arch" ? "999px 999px 20px 20px / 200px 200px 20px 20px" : frame === "none" ? 0 : 6;
  const lineW = windowed ? 26 : 34;

  const text = (
    <>
      {eyebrow && (
        <p
          className="hero-in"
          style={{
            ...d(300),
            fontFamily: th.labelFont,
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.32em",
            textTransform: "uppercase",
            color: th.soft,
            margin: 0,
          }}
        >
          {eyebrow}
        </p>
      )}
      <h1
        style={{
          margin: windowed ? "10px 0 0" : "14px 0 0",
          color: th.text,
          fontFamily: th.nameFont,
          fontSize: windowed ? "clamp(36px, 10.5vw, 50px)" : "clamp(42px, 12.5vw, 60px)",
          fontWeight: 400,
          lineHeight: 1.08,
          overflowWrap: "anywhere",
          textShadow: windowed ? "none" : "0 2px 18px rgba(0,0,0,0.25)",
          ...th.nameStyle,
          ...(windowed ? { fontSize: "clamp(36px, 10.5vw, 50px)" } : null),
        }}
      >
        {shown.map((n, i) => (
          <span key={i} className="block">
            {i > 0 && (
              <span
                className="hero-in block"
                style={{
                  ...d(550 + i * 250),
                  fontFamily: th.joinerFont ?? th.nameFont,
                  fontSize: "0.58em",
                  color: th.accent,
                  margin: "0.06em 0",
                  fontStyle: "normal",
                }}
              >
                {joiner}
              </span>
            )}
            <span className="hero-in block" style={d(500 + i * 500)}>
              {n}
            </span>
          </span>
        ))}
      </h1>
      {subtitle && (
        <p
          className="hero-in"
          style={{
            ...d(1100),
            fontFamily: th.nameFont,
            fontStyle: "italic",
            fontSize: 20,
            color: th.soft,
            margin: "10px 0 0",
          }}
        >
          {subtitle}
        </p>
      )}
      {date && (
        <div className="flex items-center gap-3" style={{ marginTop: windowed ? 16 : 22 }}>
          <span className="hero-line" style={{ ...d(1250), width: lineW, height: 1, background: th.accent }} />
          <span
            className="hero-in"
            style={{
              ...d(1350),
              fontFamily: th.labelFont,
              fontSize: 13,
              fontWeight: 500,
              letterSpacing: "0.3em",
              color: th.text,
              whiteSpace: "nowrap",
            }}
          >
            {date}
          </span>
          <span className="hero-line" style={{ ...d(1250), width: lineW, height: 1, background: th.accent }} />
        </div>
      )}
    </>
  );

  const cueButton = (
    <button
      type="button"
      onClick={scrollDown}
      className="hero-in absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
      style={{ ...d(1900), bottom: windowed ? 18 : 26, color: th.soft, background: "none", border: 0, cursor: "pointer", zIndex: 4 }}
    >
      <span
        style={{
          fontFamily: th.labelFont,
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: "0.34em",
          textTransform: "uppercase",
        }}
      >
        {cue}
      </span>
      <svg className="scroll-cue" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M6 7l6 6 6-6M6 12l6 6 6-6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );

  const height = `calc(100svh - ${offset + bottomInset}px)`;

  if (windowed) {
    return (
      <section
        ref={ref}
        id={id}
        className="relative w-full overflow-hidden flex flex-col items-center"
        style={{ height, minHeight: 600, maxHeight: 1000, background: th.paper ?? th.fallback }}
      >
        {children}
        {/* arched photo window with a thin outline floating around it */}
        <div
          className="hero-in relative shrink-0"
          style={{ ...d(100), marginTop: 30, height: "min(54%, 450px)", aspectRatio: "3 / 4" }}
        >
          <div
            aria-hidden
            className="hero-line absolute"
            style={{ ...d(700), inset: -9, borderRadius: ARCH, border: `1px solid ${th.accent}`, opacity: 0.75 }}
          />
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ borderRadius: ARCH, background: th.fallback, boxShadow: `0 22px 44px ${tint(0.22)}` }}
          >
            {photo && (
              <img
                src={photo}
                alt=""
                className="hero-kenburns w-full h-full object-cover"
                style={{ display: "block" }}
              />
            )}
          </div>
        </div>
        <div className="relative flex flex-col items-center text-center" style={{ padding: "22px 28px 0", zIndex: 2 }}>
          {text}
        </div>
        {cueButton}
      </section>
    );
  }

  const centered = layout === "center";
  return (
    <section
      ref={ref}
      id={id}
      className="relative w-full overflow-hidden"
      style={{ height, minHeight: 560, maxHeight: 1000, background: th.fallback }}
    >
      {photo && (
        <img
          src={photo}
          alt=""
          className="hero-kenburns absolute inset-0 w-full h-full object-cover"
          style={{ display: "block" }}
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background: centered
            ? // even veil with a soft vignette so the centred text reads on any photo
              `radial-gradient(ellipse at 50% 52%, ${tint(0.62)} 0%, ${tint(0.38)} 55%, ${tint(0.6)} 100%)`
            : // light veil on top (header stays readable), strong at the bottom where the text sits
              `linear-gradient(180deg, ${tint(0.42)} 0%, ${tint(0)} 20%, ${tint(0)} 38%, ${tint(0.5)} 62%, ${tint(0.9)} 100%)`,
        }}
      />
      {children}

      {frame !== "none" && (
        <>
          <div
            aria-hidden
            className="hero-in absolute pointer-events-none"
            style={{ inset: 14, border: `1px solid ${th.accent}`, opacity: 0.55, borderRadius: frameRadius, ...d(200) }}
          />
          {frame === "double" && (
            <div
              aria-hidden
              className="hero-in absolute pointer-events-none"
              style={{ inset: 20, border: `1px solid ${th.accent}`, opacity: 0.3, borderRadius: frameRadius, ...d(350) }}
            />
          )}
        </>
      )}

      <div
        className={`absolute inset-x-0 flex flex-col items-center text-center ${centered ? "inset-y-0 justify-center" : "bottom-0"}`}
        style={{ padding: centered ? "0 34px 40px" : "0 34px 104px", zIndex: 2 }}
      >
        {text}
      </div>
      {cueButton}
    </section>
  );
}

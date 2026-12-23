"use client";
import type { Wedding } from "@/lib/supabase";
import ClassicInvitation, { type ClassicTheme } from "./ClassicInvitation";

export type Lang = "kk" | "mn";

/* Midnight — dark navy with silver-blue accents and a starry hero. */
const MIDNIGHT: ClassicTheme = {
  dark: true,
  background: "linear-gradient(180deg, #0A0E1A 0%, #0D1525 55%, #0A0E1A 100%)",
  fade: "#0A0E1A",
  stripe: "linear-gradient(to right, #3D5A8A, #9DB8DA, #3D5A8A)",
  heroImageOpacity: 0.72,
  heroFallback: "linear-gradient(135deg, #1A2540 0%, #0A0E1A 50%, #1A2540 100%)",
  heroTint: "8, 12, 30",
  heroAccent: "#9DB8DA",
  title: "#E3ECF8",
  text: "#B9CCE3",
  muted: "#8AA6C8",
  accent: "#9DB8DA",
  onAccent: "#0A0E1A",
  line: "#3D5A8A",
  card: "rgba(22, 34, 60, 0.55)",
  cardBorder: "#2A3E62",
  ornament: "✦",
  divider: "☾",
  displayFont: "'Cormorant Garamond', Georgia, serif",
  labelFont: "'Montserrat', system-ui, sans-serif",
  bodyFont: "'Cormorant Garamond', Georgia, serif",
  fontImport:
    "@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Montserrat:wght@400;500;600&display=swap');",
  stars: true,
  cornerFrames: true,
  song: "man",
};

export default function Template7({
  wedding,
  defaultLang = "kk",
}: {
  wedding: Wedding;
  defaultLang?: Lang;
}) {
  return <ClassicInvitation wedding={wedding} lang={defaultLang} theme={MIDNIGHT} />;
}

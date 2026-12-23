"use client";
import type { Wedding } from "@/lib/supabase";
import ClassicInvitation, { type ClassicTheme } from "./ClassicInvitation";

export type Lang = "kk" | "mn";

/* Terracotta — warm peach paper with burnt-orange accents. */
const TERRACOTTA: ClassicTheme = {
  dark: false,
  background: "linear-gradient(180deg, #FBF1E9 0%, #FAEDE2 50%, #FBF1E9 100%)",
  fade: "#FBF1E9",
  stripe: "linear-gradient(to right, #C4622D, #E8926A, #C4622D)",
  heroImageOpacity: 1,
  heroFallback: "linear-gradient(135deg, #F0C4A8 0%, #FDF0E8 50%, #F0C4A8 100%)",
  heroTint: "78, 34, 14",
  heroAccent: "#F3B48E",
  title: "#7E3416",
  text: "#5E3522",
  muted: "#B0603A",
  accent: "#C4622D",
  onAccent: "#FFFFFF",
  line: "#E3A888",
  card: "rgba(255, 255, 255, 0.62)",
  cardBorder: "#F0CDB6",
  ornament: "❧",
  divider: "❦",
  displayFont: "'Lora', Georgia, serif",
  labelFont: "'Montserrat', system-ui, sans-serif",
  bodyFont: "'Lora', Georgia, serif",
  fontImport:
    "@import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Montserrat:wght@400;500;600&display=swap');",
  cornerFrames: false,
  song: "jasjubailar",
};

export default function Template8({
  wedding,
  defaultLang = "kk",
}: {
  wedding: Wedding;
  defaultLang?: Lang;
}) {
  return <ClassicInvitation wedding={wedding} lang={defaultLang} theme={TERRACOTTA} />;
}

"use client";

import type { Wedding } from "@/lib/supabase";
import type { Lang } from "@/lib/wedding-utils";
import { RevealObserver } from "@/components/templates/motion";
import Aurora from "@/components/templates/designs/Aurora";
import Noir from "@/components/templates/designs/Noir";
import Polaroid from "@/components/templates/designs/Polaroid";
import Rosa from "@/components/templates/designs/Rosa";
import Riviera from "@/components/templates/designs/Riviera";
import Celestial from "@/components/templates/designs/Celestial";
import Sunset from "@/components/templates/designs/Sunset";
import Aspan from "@/components/templates/designs/Aspan";
import Saukele from "@/components/templates/designs/Saukele";
import Aqqu from "@/components/templates/designs/Aqqu";

export type { Lang };

/** Single place that maps a wedding's `template` value to its design.
 *  7 designs for үйлену той, 3 for қыз ұзату (those are Kazakh only). */
export default function TemplateRenderer({ wedding, lang }: { wedding: Wedding; lang: Lang }) {
  return (
    <>
      {/* Drives the scroll-in motion (data-reveal) of every design */}
      <RevealObserver />
      {renderTemplate(wedding, lang)}
    </>
  );
}

function renderTemplate(wedding: Wedding, lang: Lang) {
  const props = { wedding, defaultLang: lang };
  switch (wedding.template) {
    case "luxury":
      return <Noir key={lang} {...props} />;
    case "bohemian":
      return <Polaroid key={lang} {...props} />;
    case "sage":
      return <Rosa key={lang} {...props} />;
    case "blush":
      return <Riviera key={lang} {...props} />;
    case "midnight":
      return <Celestial key={lang} {...props} />;
    case "terracotta":
      return <Sunset key={lang} {...props} />;
    case "azure":
      return <Aspan {...props} />;
    case "saukele":
      return <Saukele {...props} />;
    case "aqqu":
      return <Aqqu {...props} />;
    case "romantic":
      return <Aurora key={lang} {...props} />;
    default:
      // Unknown or empty template: a ұзату row has no groom's name.
      return (wedding.male_name || "").trim() ? <Aurora key={lang} {...props} /> : <Aspan {...props} />;
  }
}

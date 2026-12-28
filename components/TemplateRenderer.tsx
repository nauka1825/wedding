"use client";

import type { Wedding } from "@/lib/supabase";
import type { Lang } from "@/lib/wedding-utils";
import { RevealObserver } from "@/components/templates/motion";
import Aurora from "@/components/templates/designs/Aurora";
import Noir from "@/components/templates/designs/Noir";
import Polaroid from "@/components/templates/designs/Polaroid";
import Rosa from "@/components/templates/designs/Rosa";
import Riviera from "@/components/templates/designs/Riviera";
import Lettre from "@/components/templates/designs/Lettre";
import Amour from "@/components/templates/designs/Amour";
import Voyage from "@/components/templates/designs/Voyage";
import Oyu from "@/components/templates/designs/Oyu";
import Inju from "@/components/templates/designs/Inju";
import Kobelek from "@/components/templates/designs/Kobelek";
import Qyzgaldaq from "@/components/templates/designs/Qyzgaldaq";

export type { Lang };

/** Single place that maps a wedding's `template` value to its design.
 *  9 designs for үйлену той, 3 for қыз ұзату (those are Kazakh only). */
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
      return <Lettre key={lang} {...props} />;
    case "terracotta":
      return <Amour key={lang} {...props} />;
    case "voyage":
      return <Voyage key={lang} {...props} />;
    case "oyu":
      return <Oyu key={lang} {...props} />;
    // қыз ұзату: the keys are kept from the first designs (stored rows use them)
    case "azure":
      return <Inju {...props} />;
    case "saukele":
      return <Kobelek {...props} />;
    case "aqqu":
      return <Qyzgaldaq {...props} />;
    case "romantic":
      return <Aurora key={lang} {...props} />;
    default:
      // Unknown or empty template: a ұзату row has no groom's name.
      return (wedding.male_name || "").trim() ? <Aurora key={lang} {...props} /> : <Inju {...props} />;
  }
}

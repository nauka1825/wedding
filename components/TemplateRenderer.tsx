"use client";

import type { Wedding } from "@/lib/supabase";
import Template1, { type Lang } from "@/components/templates/Template1";
import Template2 from "@/components/templates/Template2";
import Template3 from "@/components/templates/Template3";
import Template4 from "@/components/templates/Template4";
import Template5 from "@/components/templates/Template5";
import Template6 from "@/components/templates/Template6";
import Template7 from "@/components/templates/Template7";
import Template8 from "@/components/templates/Template8";
import { RevealObserver } from "@/components/templates/motion";

/** Single place that maps a wedding's `template` value to its component.
 *  Every template receives the chosen language, so the language picked on
 *  the gate (Қазақша / Монгол) is respected by all eight designs. */
export default function TemplateRenderer({
  wedding,
  lang,
}: {
  wedding: Wedding;
  lang: Lang;
}) {
  return (
    <>
      {/* Drives the scroll-in motion (data-reveal) of every template */}
      <RevealObserver />
      {renderTemplate(wedding, lang)}
    </>
  );
}

function renderTemplate(wedding: Wedding, lang: Lang) {
  const props = { wedding, defaultLang: lang };
  switch (wedding.template) {
    case "luxury":
      return <Template2 key={lang} {...props} />;
    case "bohemian":
      return <Template3 key={lang} {...props} />;
    case "azure":
      return <Template4 key={lang} {...props} />;
    case "sage":
      return <Template5 key={lang} {...props} />;
    case "blush":
      return <Template6 key={lang} {...props} />;
    case "midnight":
      return <Template7 key={lang} {...props} />;
    case "terracotta":
      return <Template8 key={lang} {...props} />;
    default:
      return <Template1 key={lang} {...props} />;
  }
}

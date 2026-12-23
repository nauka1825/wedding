import Link from "next/link";
import type { Metadata } from "next";
import { TEMPLATE_LIST } from "@/lib/sample-wedding";
import TemplateSwatch from "@/components/TemplateSwatch";

export const metadata: Metadata = {
  title: "Дизайн үлгілері",
  description: "Шақыру дизайндарын үлгі мәліметтермен алдын ала қарау",
};

const DISPLAY = "'Cormorant Garamond', Georgia, serif";
const SANS = "'Montserrat', system-ui, sans-serif";
const NAVY = "#0B3556";
const BODY = "#4A6178";
const BLUE = "#1E7DB5";

/** Where "choose this design" goes: Azure is the ұзату template with its own form. */
const formHref = (id: string) => (id === "azure" ? "/uzatu" : `/toi?template=${id}`);

export default function PreviewIndexPage() {
  return (
    <main className="min-h-screen px-5 pt-6 pb-12" style={{ background: "#F3F8FC", fontFamily: SANS }}>
      <style
        dangerouslySetInnerHTML={{
          __html: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Montserrat:wght@400;500;600;700&display=swap');`,
        }}
      />

      <Link href="/" className="inline-flex items-center gap-1.5" style={{ color: BLUE, fontSize: 13, fontWeight: 600 }}>
        ← Басты бет
      </Link>

      <header className="mt-5 mb-6">
        <h1 style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 34, color: NAVY, lineHeight: 1.1 }}>
          Дизайн үлгілері
        </h1>
        <p style={{ color: BODY, fontSize: 13, marginTop: 6, lineHeight: 1.5 }}>
          Үлгі мәліметтермен қарап шығыңыз · Жишээ мэдээллээр үзнэ үү
        </p>
      </header>

      <ul className="grid grid-cols-2 gap-3">
        {TEMPLATE_LIST.map((t) => (
          <li
            key={t.id}
            className="rounded-2xl bg-white overflow-hidden flex flex-col"
            style={{ boxShadow: "0 8px 24px -16px rgba(11,53,86,0.5)", border: "1px solid rgba(11,53,86,0.06)" }}
          >
            <Link href={`/preview/${t.id}?lang=kk`} aria-label={t.name}>
              <TemplateSwatch swatch={t.swatch} number={t.number} className="aspect-[4/5]" large />
            </Link>
            <div className="p-3 flex-1 flex flex-col">
              <p style={{ color: NAVY, fontSize: 14, fontWeight: 700 }}>{t.name}</p>
              <p style={{ color: BODY, fontSize: 11, lineHeight: 1.4, marginTop: 2 }}>{t.desc}</p>
              {/* The ұзату design (azure) is Kazakh-only: one "view" button instead of ҚАЗ/МОН. */}
              <div className={`mt-auto pt-3 grid gap-1.5 ${t.id === "azure" ? "grid-cols-1" : "grid-cols-2"}`}>
                {(t.id === "azure" ? (["kk"] as const) : (["kk", "mn"] as const)).map((l) => (
                  <Link
                    key={l}
                    href={`/preview/${t.id}?lang=${l}`}
                    className="text-center rounded-lg py-2"
                    style={{ border: "1px solid rgba(11,53,86,0.14)", color: NAVY, fontSize: 11, fontWeight: 700 }}
                  >
                    {t.id === "azure" ? "Қарау" : l === "kk" ? "ҚАЗ" : "МОН"}
                  </Link>
                ))}
              </div>
              <Link
                href={formHref(t.id)}
                className="mt-1.5 text-center rounded-lg py-2"
                style={{ background: BLUE, color: "#fff", fontSize: 12, fontWeight: 700 }}
              >
                Осыны таңдау
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

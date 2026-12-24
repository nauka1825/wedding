"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import TemplateRenderer from "@/components/TemplateRenderer";
import WeddingLanguageGate from "@/components/WeddingLanguageGate";
import {
  TEMPLATE_LIST,
  isTemplateId,
  sampleWedding,
} from "@/lib/sample-wedding";

export default function TemplatePreviewPage({
  params,
}: {
  params: { template: string };
}) {
  const search = useSearchParams();
  const router = useRouter();
  const langParam = search.get("lang");
  const lang = langParam === "mn" ? "mn" : "kk";

  if (!isTemplateId(params.template)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-slate-600">Дизайн табылмады · Загвар олдсонгүй</p>
        <Link href="/preview" className="text-sky-600 underline">
          ← Барлық дизайн
        </Link>
      </div>
    );
  }

  const info = TEMPLATE_LIST.find((t) => t.id === params.template)!;
  const wedding = sampleWedding(params.template);

  // Without ?lang= a үйлену той design starts like the real invitation:
  // the opening screen with the language choice.
  if (info.kind === "toi" && !langParam) {
    return (
      <>
        <WeddingLanguageGate wedding={wedding} onLang={(l) => router.replace(`/preview/${info.id}?lang=${l}`)} />
        <Link
          href="/preview"
          className="fixed top-4 z-[10000] rounded-full bg-black/60 backdrop-blur px-3 py-1.5 text-xs text-white"
          style={{ fontFamily: "system-ui, sans-serif", left: "max(16px, calc(50vw - 240px + 16px))" }}
        >
          ← {info.number}. {info.name}
        </Link>
      </>
    );
  }

  return (
    <>
      <TemplateRenderer wedding={wedding} lang={lang} />

      {/* Floating demo bar — switch language or go back to the list */}
      <div
        className="fixed bottom-4 z-[10000] flex items-center gap-1 rounded-full bg-black/75 backdrop-blur px-1.5 py-1.5 text-white shadow-xl"
        // Left edge of the 480px column, so it never covers the music button on the right.
        style={{ fontFamily: "system-ui, sans-serif", left: "max(16px, calc(50vw - 240px + 16px))" }}
      >
        <Link
          href="/preview"
          className="px-3 py-1.5 text-xs rounded-full hover:bg-white/10"
        >
          ← {info.number}. {info.name}
        </Link>
        {/* Back to the opening screen (language choice) of a үйлену той design. */}
        {info.kind !== "uzatu" && (
          <Link href={`/preview/${info.id}`} className="px-3 py-1.5 text-xs rounded-full hover:bg-white/10">
            Кіріспе
          </Link>
        )}
        {/* ұзату designs are Kazakh only, so they get no language switch. */}
        {info.kind !== "uzatu" && (["kk", "mn"] as const).map((l) => (
          <Link
            key={l}
            href={`/preview/${info.id}?lang=${l}`}
            replace
            className={`px-3 py-1.5 text-xs font-semibold rounded-full ${
              lang === l ? "bg-white text-black" : "hover:bg-white/10"
            }`}
          >
            {l === "kk" ? "ҚАЗ" : "МОН"}
          </Link>
        ))}
        <Link
          href={info.kind === "uzatu" ? `/uzatu?template=${info.id}` : `/toi?template=${info.id}`}
          className="ml-1 px-3 py-1.5 text-xs font-semibold rounded-full bg-sky-500 hover:bg-sky-400"
        >
          Таңдау
        </Link>
      </div>
    </>
  );
}

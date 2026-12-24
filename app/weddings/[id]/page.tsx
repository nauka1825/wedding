import { cache } from "react";
import { supabase, type Wedding } from "@/lib/supabase";
import WeddingLanguageGate from "@/components/WeddingLanguageGate";
import { isUzatuTemplate } from "@/lib/sample-wedding";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { unstable_noStore as noStore } from "next/cache";
import {
  formatWeddingDateLong,
  kazGenitive,
  parseWeddingDate,
  pickLang,
} from "@/lib/wedding-utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

/** One Supabase read per request, shared by generateMetadata and the page. */
const getWedding = cache(async (id: string): Promise<Wedding | null> => {
  const { data, error } = await supabase
    .from("weddings")
    .select("*")
    .eq("id", id)
    .single();
  return error ? null : (data as Wedding | null);
});

/** The address the link was actually opened on (ulgiiwedding.vercel.app,
 *  ulgiitoi.vercel.app, a custom domain…). Share previews must point back to
 *  this same site: Facebook/WhatsApp follow og:url, and a different deployment
 *  may not have this wedding, which leaves the preview without a photo. */
function requestOrigin(): string {
  const h = headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) {
    const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    return prod ? `https://${prod}` : "http://localhost:3000";
  }
  const proto =
    h.get("x-forwarded-proto")?.split(",")[0].trim() ||
    (/^(localhost|127\.)/.test(host) ? "http" : "https");
  return `${proto}://${host}`;
}

/** Messengers skip big images (WhatsApp ≈ 300 KB), so Supabase photos are
 *  sent through Next's optimizer as a 1200px-wide JPEG of ~100–200 KB. */
function shareImageUrl(origin: string, raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw, origin);
    if (
      u.hostname.endsWith(".supabase.co") &&
      u.pathname.startsWith("/storage/v1/object/public/")
    ) {
      return `${origin}/_next/image?url=${encodeURIComponent(u.href)}&w=1200&q=75`;
    }
    return u.href;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  noStore();

  const origin = requestOrigin();
  const url = `${origin}/weddings/${params.id}`;
  const wedding = await getWedding(params.id);

  if (!wedding) {
    const title = "Онлайн шақыру";
    const description = "Үйлену тойына арналған онлайн шақыру";
    return {
      title,
      description,
      openGraph: { title, description, url, type: "website" },
    };
  }

  const male = (wedding.male_name || "").trim();
  const female = (wedding.female_name || "").trim();
  const isUzatu = isUzatuTemplate(wedding.template) || !male;

  const title = isUzatu
    ? `${female}${kazGenitive(female)} қыз ұзату тойына шақыру`
    : `${[male, female].filter(Boolean).join(" & ")} — Тойға шақыру`;

  const d = parseWeddingDate(wedding.wedding_date);
  const when = d
    ? `${formatWeddingDateLong(wedding.wedding_date, "kk")}${d.time ? `, ${d.time}` : ""}`
    : "";
  const venue = pickLang(wedding.venue_name, "kk");
  const description = [
    isUzatu ? "Сізді қыз ұзату тойына шақырамыз" : "Сізді тойымызға шақырамыз",
    when,
    venue,
  ]
    .filter(Boolean)
    .join(" · ");

  const image =
    shareImageUrl(
      origin,
      wedding.main_photo_url ||
        wedding.photo3_url ||
        wedding.photo5_url ||
        wedding.gallery_urls?.[0],
    ) ?? `${origin}/images/${isUzatu ? "khiz_uzatu.jpeg" : "uilenu_toi.jpg"}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "Онлайн шақыру",
      type: "website",
      locale: "kk_KZ",
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function WeddingDetailPage({
  params,
}: {
  params: { id: string };
}) {
  noStore();

  const wedding = await getWedding(params.id);

  if (!wedding) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-6 px-6"
        style={{
          background:
            "linear-gradient(160deg, #EAF6FF 0%, #F5FBFF 40%, #DDEEFA 100%)",
          fontFamily: "'Jost', sans-serif",
        }}
      >
        <style dangerouslySetInnerHTML={{ __html: `@import url('https://fonts.googleapis.com/css2?family=Playfair:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Jost:wght@300;400&display=swap');` }} />

        <div className="relative flex items-center justify-center mb-2">
          <div
            className="absolute w-24 h-24 rounded-full border"
            style={{
              borderColor: "rgba(168,216,240,0.35)",
              animation: "spin 20s linear infinite",
            }}
          />
          <div
            className="absolute w-16 h-16 rounded-full border"
            style={{
              borderColor: "rgba(168,216,240,0.25)",
              animation: "spin 14s linear infinite reverse",
            }}
          />
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center"
            style={{
              background: "rgba(255,255,255,0.7)",
              border: "1px solid rgba(168,216,240,0.4)",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                fill="#A8D8F0"
                opacity="0.6"
              />
            </svg>
          </div>
        </div>

        <p
          style={{
            fontFamily: "'Playfair', serif",
            fontStyle: "italic",
            fontSize: "22px",
            color: "#2F6E91",
            fontWeight: 400,
          }}
        >
          Тіркеме табылмады
        </p>

        <p
          style={{
            fontSize: "13px",
            color: "rgba(107,184,216,0.8)",
            letterSpacing: "0.06em",
            fontWeight: 300,
            textAlign: "center",
          }}
        >
          Сілтеме қате немесе мазмұн жойылған болуы мүмкін
        </p>
        <a
          href="/"
          style={{
            fontSize: "11px",
            letterSpacing: "0.38em",
            textTransform: "uppercase",
            color: "#2F6E91",
            fontWeight: 400,
            padding: "10px 24px",
            borderRadius: "999px",
            border: "1px solid rgba(168,216,240,0.5)",
            background: "rgba(255,255,255,0.65)",
            backdropFilter: "blur(12px)",
            textDecoration: "none",
            transition: "all 0.2s ease",
          }}
        >
          ← қайта бастаңыз.
        </a>

        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        ` }} />
      </div>
    );
  }

  return <WeddingLanguageGate wedding={wedding} />;
}

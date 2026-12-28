"use client";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { supabase, Wedding } from "@/lib/supabase";

const TEMPLATE_STYLES = {
  romantic: {
    bg: "bg-rose-50",
    border: "border-rose-200",
    accent: "bg-rose-400",
    name: "bg-rose-100 text-rose-600",
    title: "text-rose-800",
    sub: "text-rose-400",
    badge: "Romantic",
    btn: "border-rose-200 text-rose-700 hover:bg-rose-100",
  },
  luxury: {
    bg: "bg-neutral-900",
    border: "border-amber-800/40",
    accent: "bg-amber-400",
    name: "bg-amber-900/40 text-amber-400",
    title: "text-amber-200",
    sub: "text-amber-600",
    badge: "Luxury",
    btn: "border-amber-800/40 text-amber-400 hover:bg-amber-900/20",
  },
  bohemian: {
    bg: "bg-stone-50",
    border: "border-emerald-200",
    accent: "bg-emerald-500",
    name: "bg-emerald-50 text-emerald-700",
    title: "text-stone-800",
    sub: "text-stone-500",
    badge: "Bohemian",
    btn: "border-emerald-200 text-emerald-700 hover:bg-emerald-50",
  },
  azure: {
    bg: "bg-rose-50",
    border: "border-rose-200",
    accent: "bg-rose-300",
    name: "bg-rose-100 text-rose-800",
    title: "text-rose-950",
    sub: "text-rose-500",
    badge: "Інжу",
    btn: "border-rose-200 text-rose-800 hover:bg-rose-100",
  },
  saukele: {
    bg: "bg-violet-50",
    border: "border-violet-200",
    accent: "bg-violet-400",
    name: "bg-violet-100 text-violet-800",
    title: "text-violet-950",
    sub: "text-violet-500",
    badge: "Көбелек",
    btn: "border-violet-200 text-violet-800 hover:bg-violet-100",
  },
  aqqu: {
    bg: "bg-orange-50",
    border: "border-rose-200",
    accent: "bg-rose-500",
    name: "bg-rose-100 text-rose-700",
    title: "text-rose-950",
    sub: "text-rose-500",
    badge: "Қызғалдақ",
    btn: "border-rose-200 text-rose-700 hover:bg-rose-100",
  },
  sage: {
    bg: "bg-rose-50",
    border: "border-rose-300",
    accent: "bg-rose-600",
    name: "bg-rose-100 text-rose-800",
    title: "text-rose-950",
    sub: "text-rose-500",
    badge: "Rosa",
    btn: "border-rose-300 text-rose-800 hover:bg-rose-100",
  },
  blush: {
    bg: "bg-pink-50",
    border: "border-pink-200",
    accent: "bg-pink-400",
    name: "bg-pink-100 text-pink-600",
    title: "text-pink-900",
    sub: "text-pink-400",
    badge: "Blush",
    btn: "border-pink-200 text-pink-700 hover:bg-pink-100",
  },
  midnight: {
    bg: "bg-slate-50",
    border: "border-slate-200",
    accent: "bg-blue-900",
    name: "bg-blue-100 text-blue-950",
    title: "text-slate-900",
    sub: "text-slate-500",
    badge: "Lettre",
    btn: "border-slate-300 text-blue-950 hover:bg-slate-100",
  },
  terracotta: {
    bg: "bg-orange-50",
    border: "border-rose-200",
    accent: "bg-rose-400",
    name: "bg-orange-100 text-rose-800",
    title: "text-rose-950",
    sub: "text-rose-400",
    badge: "Amour",
    btn: "border-rose-200 text-rose-800 hover:bg-orange-100",
  },
  voyage: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    accent: "bg-amber-400",
    name: "bg-amber-100 text-amber-900",
    title: "text-stone-900",
    sub: "text-amber-700",
    badge: "Voyage",
    btn: "border-amber-200 text-amber-900 hover:bg-amber-100",
  },
  oyu: {
    bg: "bg-slate-50",
    border: "border-slate-200",
    accent: "bg-amber-400",
    name: "bg-slate-100 text-slate-800",
    title: "text-slate-900",
    sub: "text-slate-500",
    badge: "Oyu",
    btn: "border-slate-300 text-slate-800 hover:bg-slate-100",
  },
};

export default function TemplateCard({ wedding }: { wedding: Wedding }) {
  const router = useRouter();
  const style =
    TEMPLATE_STYLES[
      (wedding.template as keyof typeof TEMPLATE_STYLES) ?? "romantic"
    ] ?? TEMPLATE_STYLES.romantic;

  const [payment, setPayment] = useState<string | null>(
    (wedding as any).payment ?? null,
  );
  const [updating, setUpdating] = useState(false);

  const date = wedding.wedding_date
    ? new Date(wedding.wedding_date).toLocaleDateString("mn-MN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  async function handlePaymentChange(e: React.MouseEvent, newValue: "1" | "2") {
    e.stopPropagation(); // card-ийн onClick navigate-г түлхэхээс сэргийлнэ
    if (updating || payment === newValue) return;

    const prev = payment;
    setPayment(newValue); // optimistic update
    setUpdating(true);

    const { error } = await supabase
      .from("weddings")
      .update({ payment: newValue })
      .eq("id", wedding.id);

    if (error) {
      setPayment(prev); // алдаа гарвал буцаана
      console.error("Payment update failed:", error);
    }
    setUpdating(false);
  }

  const isPaid = payment === "1";
  const isUnpaid = payment === "2";

  return (
    <div
      className={`rounded-xl border overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer active:scale-[0.98] ${style.bg} ${style.border}`}
      onClick={() => router.push(`/weddings/${wedding.id}`)}
    >
      {/* Top accent */}
      <div className={`h-0.5 w-full ${style.accent} opacity-70`} />

      {/* Photo */}
      {wedding.main_photo_url ? (
        <div className="relative w-full aspect-[4/3] overflow-hidden">
          <Image
            src={wedding.main_photo_url}
            alt="Гол зураг"
            fill
            className="object-cover hover:scale-105 transition-transform duration-500"
          />
          {/* Badge over image */}
          <div className="absolute top-2 right-2">
            <span
              className={`text-[9px] px-2 py-0.5 rounded-full backdrop-blur-sm font-semibold tracking-wide ${style.name}`}
              style={{ fontFamily: "'Jost', sans-serif" }}
            >
              {style.badge}
            </span>
          </div>
        </div>
      ) : (
        /* No photo placeholder */
        <div
          className={`w-full aspect-[4/3] flex items-center justify-center ${style.accent} opacity-10`}
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            className="opacity-40"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </div>
      )}

      {/* Body */}
      <div className="p-2.5">
        {/* Names */}
        <h2
          className={`font-light leading-tight truncate ${style.title}`}
          style={{
            fontFamily: "'Playfair', Georgia, serif",
            fontStyle: "italic",
            fontSize: "13px",
          }}
        >
          {wedding.female_name || wedding.male_name}
        </h2>

        {/* Date */}
        {date && (
          <p
            className={`mt-0.5 truncate ${style.sub}`}
            style={{
              fontFamily: "'Jost', sans-serif",
              fontSize: "10px",
              letterSpacing: "0.02em",
            }}
          >
            {date}
          </p>
        )}

        {/* Venue */}
        {wedding.venue_name && (
          <p
            className={`truncate ${style.sub}`}
            style={{ fontFamily: "'Jost', sans-serif", fontSize: "10px" }}
          >
            {wedding.venue_name}
          </p>
        )}

        {/* Payment toggle */}
        <div className="mt-2 flex gap-1.5">
          <button
            onClick={(e) => handlePaymentChange(e, "1")}
            disabled={updating}
            className={`flex-1 text-center py-1.5 rounded-lg border text-[9px] tracking-widest uppercase transition-colors disabled:opacity-50 ${
              isPaid
                ? "bg-emerald-500 border-emerald-500 text-white"
                : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            }`}
            style={{ fontFamily: "'Jost', sans-serif" }}
          >
            Төлсөн
          </button>
          <button
            onClick={(e) => handlePaymentChange(e, "2")}
            disabled={updating}
            className={`flex-1 text-center py-1.5 rounded-lg border text-[9px] tracking-widest uppercase transition-colors disabled:opacity-50 ${
              isUnpaid
                ? "bg-red-500 border-red-500 text-white"
                : "border-red-200 text-red-700 hover:bg-red-50"
            }`}
            style={{ fontFamily: "'Jost', sans-serif" }}
          >
            Төлөгдөөгүй
          </button>
        </div>

        {/* View button */}
        <div
          className={`mt-1.5 w-full text-center py-1.5 rounded-lg border text-[9px] tracking-widest uppercase transition-colors ${style.btn}`}
          style={{ fontFamily: "'Jost', sans-serif" }}
        >
          Харах →
        </div>
      </div>
    </div>
  );
}

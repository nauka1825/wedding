"use client";

/* Guest actions shared by every design: the RSVP answer and the wishes
   wall. Only the data and wording live here — each template draws its own
   form. Demo / form-preview weddings never write to the database. */

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { isPreviewWeddingId } from "@/lib/sample-wedding";
import { MONTHS, type Lang } from "@/lib/wedding-utils";
import type { InviteKind } from "./data";

export type RsvpStatus = "attending" | "maybe" | "not_attending";

const RSVP_TEXT = {
  kk: {
    options: [
      { value: "attending", label: "Келемін", short: "Иә", desc: "Қуана қатысамын" },
      { value: "maybe", label: "Мүмкін", short: "Мүмкін", desc: "Әлі нақты емес" },
      { value: "not_attending", label: "Келе алмаймын", short: "Жоқ", desc: "Өкінішке қарай" },
    ] as { value: RsvpStatus; label: string; short: string; desc: string }[],
    question: { toi: "Тойға келесіз бе?", uzatu: "Ұзату тойына келесіз бе?" },
    name: "Есіміңіз",
    namePlaceholder: "Аты-жөніңіз",
    send: "Жіберу",
    sending: "Жіберілуде…",
    thanks: "Рахмет!",
    received: "Жауабыңыз қабылданды.",
    another: "Тағы бір қонақ жауап береді",
    error: "Қате шықты. Қайталап көріңіз.",
    pickAnswer: "Жауапты таңдаңыз",
  },
  mn: {
    options: [
      { value: "attending", label: "Ирнэ", short: "Тийм", desc: "Баяртайгаар оролцоно" },
      { value: "maybe", label: "Магадгүй", short: "Магадгүй", desc: "Одоохондоо тодорхойгүй" },
      { value: "not_attending", label: "Ирэх боломжгүй", short: "Үгүй", desc: "Харамсалтай нь" },
    ] as { value: RsvpStatus; label: string; short: string; desc: string }[],
    question: { toi: "Хуримд ирэх үү?", uzatu: "Хуримд ирэх үү?" },
    name: "Таны нэр",
    namePlaceholder: "Овог нэр",
    send: "Илгээх",
    sending: "Илгээж байна…",
    thanks: "Баярлалаа!",
    received: "Таны хариулт хүлээн авлаа.",
    another: "Өөр зочин хариулах",
    error: "Алдаа гарлаа. Дахин оролдоно уу.",
    pickAnswer: "Хариултаа сонгоно уу",
  },
};

const sentKey = (id: string) => `rsvp_sent_${id}`;

/** RSVP form state. `onDone` fires after a successful answer (confetti etc.). */
export function useRsvp(weddingId: string, lang: Lang, kind: InviteKind, onDone?: () => void) {
  const base = RSVP_TEXT[lang];
  const t = { ...base, question: base.question[kind] };
  const [name, setName] = useState("");
  const [status, setStatus] = useState<RsvpStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPreviewWeddingId(weddingId)) return;
    try {
      if (localStorage.getItem(sentKey(weddingId))) setDone(true);
    } catch {
      /* private mode */
    }
  }, [weddingId]);

  const canSubmit = !!name.trim() && !!status && !loading;

  const submit = useCallback(async () => {
    if (!name.trim() || !status || loading) return;
    setError("");
    if (isPreviewWeddingId(weddingId)) {
      setDone(true);
      onDone?.();
      return;
    }
    setLoading(true);
    const { error: err } = await supabase
      .from("rsvp")
      .insert({ wedding_id: weddingId, name: name.trim(), status });
    setLoading(false);
    if (err) {
      setError(t.error);
      return;
    }
    try {
      localStorage.setItem(sentKey(weddingId), "1");
    } catch {
      /* private mode */
    }
    setDone(true);
    onDone?.();
  }, [name, status, loading, weddingId, onDone, t.error]);

  /** Lets another guest on the same phone answer too. */
  const again = () => {
    setName("");
    setStatus(null);
    setDone(false);
  };

  return { t, name, setName, status, setStatus, loading, done, error, canSubmit, submit, again };
}

export type Wish = { id: string; sender_name: string; message: string; created_at: string };

const WISH_TEXT = {
  kk: {
    name: "Есіміңіз",
    namePlaceholder: "Аты-жөніңіз",
    message: "Тілегіңіз",
    messagePlaceholder: "Жас жұпқа жылы лебізіңізді жазыңыз…",
    messagePlaceholderUzatu: "Қызға ақ батаңызды жазыңыз…",
    send: "Жіберу",
    sending: "Жіберілуде…",
    sent: "Тілегіңіз жарияланды!",
    empty: "Алғашқы тілекті сіз жазыңыз",
    more: (n: number) => `Тағы ${n} тілек`,
    less: "Жасыру",
    count: (n: number) => `${n} тілек`,
    error: "Жіберілмеді. Қайталап көріңіз.",
  },
  mn: {
    name: "Таны нэр",
    namePlaceholder: "Овог нэр",
    message: "Ерөөл",
    messagePlaceholder: "Шинэ гэр бүлд дулаан ерөөлөө бичээрэй…",
    messagePlaceholderUzatu: "Ерөөлөө бичээрэй…",
    send: "Илгээх",
    sending: "Илгээж байна…",
    sent: "Ерөөл нийтлэгдлээ!",
    empty: "Анхны ерөөлийг та бичээрэй",
    more: (n: number) => `Өөр ${n} ерөөл`,
    less: "Нуух",
    count: (n: number) => `${n} ерөөл`,
    error: "Илгээгдсэнгүй. Дахин оролдоно уу.",
  },
};

export const WISH_MAX = 500;

/** "23 желтоқсан" / "12-р сарын 23" — browsers lack short Kazakh months. */
export function wishDate(iso: string, lang: Lang): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return lang === "mn" ? `${d.getMonth() + 1}-р сарын ${d.getDate()}` : `${d.getDate()} ${MONTHS.kk[d.getMonth()]}`;
}

/** Wishes list + form state. */
export function useWishes(weddingId: string, lang: Lang, kind: InviteKind = "toi") {
  const base = WISH_TEXT[lang];
  const t = { ...base, messagePlaceholder: kind === "uzatu" ? base.messagePlaceholderUzatu : base.messagePlaceholder };
  const [list, setList] = useState<Wish[]>([]);
  const [name, setName] = useState("");
  const [text, setTextRaw] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (isPreviewWeddingId(weddingId)) return;
    const { data, error: err } = await supabase
      .from("wedding_messages")
      .select("id, sender_name, message, created_at")
      .eq("wedding_id", weddingId)
      .order("created_at", { ascending: false });
    if (!err && data) setList(data as Wish[]);
  }, [weddingId]);

  useEffect(() => {
    void load();
  }, [load]);

  const setText = (v: string) => {
    setTextRaw(v.slice(0, WISH_MAX));
    setSent(false);
  };

  const canSubmit = !!name.trim() && !!text.trim() && !loading;

  const submit = async () => {
    if (!name.trim() || !text.trim() || loading) return;
    setError("");
    const wish: Wish = {
      id: `local-${Date.now()}`,
      sender_name: name.trim(),
      message: text.trim(),
      created_at: new Date().toISOString(),
    };
    if (!isPreviewWeddingId(weddingId)) {
      setLoading(true);
      const { error: err } = await supabase
        .from("wedding_messages")
        .insert({ wedding_id: weddingId, sender_name: wish.sender_name, message: wish.message });
      setLoading(false);
      if (err) {
        setError(t.error);
        return;
      }
    }
    setList((prev) => [wish, ...prev]);
    setName("");
    setTextRaw("");
    setSent(true);
    window.setTimeout(() => setSent(false), 3200);
    if (!isPreviewWeddingId(weddingId)) void load();
  };

  return {
    t,
    list,
    name,
    setName,
    text,
    setText,
    loading,
    sent,
    error,
    canSubmit,
    submit,
    date: (iso: string) => wishDate(iso, lang),
  };
}

/** Live countdown parts; null until mounted (keeps SSR and client equal). */
export function useCountdown(target: Date | null | undefined) {
  const ms = target ? target.getTime() : null;
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (ms === null) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [ms]);
  if (ms === null || now === null) return null;
  const diff = ms - now;
  if (diff < -24 * 3600 * 1000) return { state: "past" as const, parts: [0, 0, 0, 0] };
  if (diff <= 0) return { state: "today" as const, parts: [0, 0, 0, 0] };
  const s = Math.floor(diff / 1000);
  return {
    state: "before" as const,
    parts: [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60],
  };
}

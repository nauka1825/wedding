"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  FaArrowRight,
  FaLanguage,
  FaMapMarkedAlt,
  FaUserCheck,
  FaMusic,
  FaPhoneAlt,
  FaEye,
} from "react-icons/fa";
import { TEMPLATE_LIST } from "@/lib/sample-wedding";
import TemplateSwatch from "@/components/TemplateSwatch";

// Cormorant Garamond + Montserrat both include the Kazakh letters (Ә Ғ Қ Ң Ө Ұ Ү Һ І).
const DISPLAY = "'Cormorant Garamond', Georgia, serif";
const SANS = "'Montserrat', system-ui, sans-serif";

const NAVY = "#0B3556";
const BODY = "#4A6178";
const BLUE = "#1E7DB5";

const PHONE = "+976 9952 1825";

const EVENTS = [
  {
    href: "/toi",
    title: "Үйлену тойы",
    desc: "Қазақша және моңғолша",
    image: "/images/uilenu_toi.jpg",
  },
  {
    href: "/uzatu",
    title: "Қыз ұзату",
    desc: "Ұзату кешіне шақыру",
    image: "/images/khiz_uzatu.jpeg",
  },
];

const STEPS = [
  { title: "Түрін таңдаңыз", desc: "Үйлену тойы немесе қыз ұзату" },
  { title: "Мәліметтерді толтырыңыз", desc: "Аты-жөні, күні, мекенжайы, суреттер" },
  { title: "Сілтемені жіберіңіз", desc: "Қонақтар шақыруды телефоннан ашады" },
];

const FEATURES = [
  { icon: FaLanguage, title: "Екі тілде", desc: "Қазақша · моңғолша" },
  { icon: FaMapMarkedAlt, title: "Карта", desc: "Жол сілтеу бір түртумен" },
  { icon: FaUserCheck, title: "Қонақ жауабы", desc: "Кім келетінін біліңіз" },
  { icon: FaMusic, title: "Ән мен таймер", desc: "Тойға дейінгі уақыт" },
];

export default function Home() {
  return (
    <main className="min-h-screen" style={{ background: "#F3F8FC", fontFamily: SANS }}>
      <style
        dangerouslySetInnerHTML={{
          __html: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Montserrat:wght@400;500;600;700&display=swap');`,
        }}
      />

      {/* ─── HERO ─── */}
      <section
        className="relative overflow-hidden px-5 pt-12 pb-8"
        style={{
          background: "linear-gradient(160deg, #0D5A8E 0%, #1E7DB5 50%, #4AABDC 100%)",
          borderRadius: "0 0 36px 36px",
        }}
      >
        <Particles />
        <div
          className="absolute -top-24 -right-16 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(255,255,255,0.22) 0%, transparent 70%)" }}
        />

        <div className="relative text-center">
          <span
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5"
            style={{
              background: "rgba(255,255,255,0.16)",
              border: "1px solid rgba(255,255,255,0.28)",
              color: "#fff",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-sky-200" />
            Онлайн шақыру
          </span>

          <h1
            className="mt-5 text-white"
            style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 40, lineHeight: 1.1 }}
          >
            Тойға шақыруды
            <br />
            оңай жасаңыз
          </h1>
          <p className="mt-3 mx-auto max-w-[320px]" style={{ color: "rgba(255,255,255,0.88)", fontSize: 14, lineHeight: 1.6 }}>
            Әдемі электронды шақыру жасап, сілтемесін қонақтарыңызға жіберіңіз.
          </p>
        </div>

        {/* Event choice */}
        <div className="relative mt-8 space-y-3">
          <p className="text-center" style={{ color: "rgba(255,255,255,0.8)", fontSize: 11, fontWeight: 600, letterSpacing: "0.2em", textTransform: "uppercase" }}>
            Не жасайсыз?
          </p>
          {EVENTS.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              className="group relative block overflow-hidden rounded-3xl transition-transform duration-300 active:scale-[0.98] hover:-translate-y-0.5"
              style={{ height: 150, boxShadow: "0 18px 40px -18px rgba(4,30,55,0.7)" }}
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{ backgroundImage: `url('${e.image}')` }}
              />
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(100deg, rgba(5,32,58,0.88) 0%, rgba(5,32,58,0.55) 50%, rgba(5,32,58,0.1) 100%)" }}
              />
              <div className="relative h-full flex flex-col justify-end p-5 text-left">
                <h2 className="text-white" style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 30, lineHeight: 1.05 }}>
                  {e.title}
                </h2>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p style={{ color: "rgba(255,255,255,0.82)", fontSize: 13 }}>{e.desc}</p>
                  <span
                    className="inline-flex items-center gap-2 rounded-full px-4 py-2 transition-transform group-hover:translate-x-0.5"
                    style={{ background: "#fff", color: NAVY, fontSize: 12, fontWeight: 700, flexShrink: 0 }}
                  >
                    Бастау
                    <FaArrowRight size={11} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── DESIGNS ─── */}
      <section className="pt-10">
        <div className="px-5 flex items-end justify-between">
          <div>
            <h2 style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 28, color: NAVY, lineHeight: 1.1 }}>
              Дизайн үлгілері
            </h2>
            <p style={{ color: BODY, fontSize: 13, marginTop: 4 }}>Толтырмас бұрын қарап шығыңыз</p>
          </div>
          <Link href="/preview" className="inline-flex items-center gap-1.5" style={{ color: BLUE, fontSize: 13, fontWeight: 600 }}>
            Барлығы <FaArrowRight size={10} />
          </Link>
        </div>

        <div
          className="mt-4 flex gap-3 overflow-x-auto snap-x snap-mandatory px-5 pb-3"
          style={{ scrollbarWidth: "none", scrollPaddingInline: 20 }}
        >
          {TEMPLATE_LIST.map((t) => (
            <Link
              key={t.id}
              href={`/preview/${t.id}?lang=kk`}
              className="group snap-start flex-shrink-0 w-[132px] overflow-hidden rounded-2xl bg-white transition-transform active:scale-[0.97]"
              style={{ boxShadow: "0 8px 24px -14px rgba(11,53,86,0.45)", border: "1px solid rgba(11,53,86,0.06)" }}
            >
              <div className="relative">
                <TemplateSwatch swatch={t.swatch} number={t.number} className="h-[150px]" />
                <span
                  className="absolute bottom-2 right-2 w-7 h-7 rounded-full flex items-center justify-center opacity-90 group-hover:opacity-100"
                  style={{ background: "rgba(255,255,255,0.9)", color: NAVY }}
                >
                  <FaEye size={12} />
                </span>
              </div>
              <div className="px-3 py-2.5">
                <p style={{ color: NAVY, fontSize: 13, fontWeight: 700 }}>{t.name}</p>
                <p style={{ color: BODY, fontSize: 11, marginTop: 2, lineHeight: 1.35, minHeight: 30 }}>{t.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="px-5 pt-8">
        <h2 style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 28, color: NAVY }}>Қалай жасалады?</h2>
        <ol className="mt-4 rounded-3xl bg-white p-5 space-y-4" style={{ border: "1px solid rgba(11,53,86,0.06)" }}>
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex items-start gap-4">
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #4AABDC, #1E7DB5)", color: "#fff", fontWeight: 700, fontSize: 14 }}
              >
                {i + 1}
              </span>
              <div className="pt-0.5">
                <p style={{ color: NAVY, fontSize: 15, fontWeight: 600 }}>{s.title}</p>
                <p style={{ color: BODY, fontSize: 13, marginTop: 2 }}>{s.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ─── FEATURES ─── */}
      <section className="px-5 pt-8">
        <h2 style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 28, color: NAVY }}>Шақыруда бәрі бар</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl bg-white p-4" style={{ border: "1px solid rgba(11,53,86,0.06)" }}>
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: "#E3F1FB", color: BLUE }}
              >
                <Icon size={17} />
              </span>
              <p className="mt-3" style={{ color: NAVY, fontSize: 14, fontWeight: 600 }}>{title}</p>
              <p style={{ color: BODY, fontSize: 12, marginTop: 2, lineHeight: 1.45 }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="px-5 pt-10 pb-10">
        <div
          className="rounded-3xl p-6 text-center"
          style={{ background: "linear-gradient(160deg, #0D5A8E 0%, #1E7DB5 100%)" }}
        >
          <p className="text-white" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 500, fontSize: 24 }}>
            Қазақтың тойы бітпесін
          </p>
          <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 13, marginTop: 6 }}>Сұрағыңыз болса, хабарласыңыз</p>
          <a
            href={`tel:${PHONE.replace(/\s/g, "")}`}
            className="mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5"
            style={{ background: "#fff", color: NAVY, fontSize: 14, fontWeight: 700 }}
          >
            <FaPhoneAlt size={12} />
            {PHONE}
          </a>
        </div>
      </footer>
    </main>
  );
}

/** Soft floating dots in the hero. Skipped for people who prefer reduced motion. */
function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const dots = Array.from({ length: 28 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.5,
      speed: Math.random() * 0.25 + 0.08,
      opacity: Math.random() * 0.35 + 0.08,
      drift: (Math.random() - 0.5) * 0.25,
    }));

    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of dots) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${p.opacity})`;
        ctx.fill();
        p.y -= p.speed;
        p.x += p.drift;
        if (p.y < -4) {
          p.y = canvas.height + 4;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -4) p.x = canvas.width + 4;
        if (p.x > canvas.width + 4) p.x = -4;
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" />;
}

"use client";

import { StaticCss } from "@/components/templates/kit/static";
import { CanvasFx, type FxKind } from "@/components/templates/kit/canvas";
import Link from "next/link";
import { useEffect, useRef, type ComponentType } from "react";
import {
  FaArrowRight,
  FaLanguage,
  FaCommentDots,
  FaUserCheck,
  FaMusic,
  FaPhoneAlt,
  FaEye,
  FaRing,
} from "react-icons/fa";
import { GiButterfly } from "react-icons/gi";
import { TOI_TEMPLATES, UZATU_TEMPLATES, TEMPLATE_LIST } from "@/lib/sample-wedding";
import TemplateSwatch from "@/components/TemplateSwatch";
import { SITE_PHONE as PHONE, SITE_TEL } from "@/lib/site";

// Cormorant Garamond + Montserrat both include the Kazakh letters (Ә Ғ Қ Ң Ө Ұ Ү Һ І).
const DISPLAY = "'Cormorant Garamond', Georgia, serif";
const SANS = "'Montserrat', system-ui, sans-serif";

const NAVY = "#0B3556";
const BODY = "#4A6178";
const BLUE = "#1E7DB5";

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
  { title: "Түрін таңдаңыз", desc: "Үйлену тойы немесе қыз ұзату", color: "linear-gradient(135deg, #F7A1B8, #D9577A)" },
  { title: "Мәліметтерді толтырыңыз", desc: "Аты-жөні, күні, мекенжайы, суреттер", color: "linear-gradient(135deg, #6CC0EA, #1E7DB5)" },
  { title: "Сілтемені жіберіңіз", desc: "Қонақтар шақыруды телефоннан ашады", color: "linear-gradient(135deg, #F4CF7E, #D99A2B)" },
];

const FEATURES = [
  { icon: FaLanguage, title: "Екі тілде", desc: "Қазақша · моңғолша", bg: "#FDE7EE", fg: "#D9577A" },
  { icon: FaCommentDots, title: "Тілек-баталар", desc: "Қонақтар жылы лебіз қалдырады", bg: "#E3F1FB", fg: BLUE },
  { icon: FaUserCheck, title: "Қонақ жауабы", desc: "Кім келетінін біліңіз", bg: "#E4F5EC", fg: "#2F9E6B" },
  { icon: FaMusic, title: "Ән мен таймер", desc: "Тойға дейінгі уақыт", bg: "#FCF0D9", fg: "#C98A1B" },
];

type Item = (typeof TEMPLATE_LIST)[number];

/** One kind of invitation (той or ұзату): its own colours, its own canvas
 *  layer, and a row of its designs. */
const GROUPS: {
  key: string;
  title: string;
  desc: string;
  href: string;
  icon: ComponentType<{ size?: number }>;
  items: Item[];
  bg: string;
  accent: string;
  ink: string;
  fx: { kind: FxKind; colors: string[] };
}[] = [
  {
    key: "toi",
    title: "Үйлену тойы",
    desc: "Қазақша және моңғолша",
    href: "/toi",
    icon: FaRing,
    items: TOI_TEMPLATES,
    bg: "linear-gradient(160deg, #FFF1F5 0%, #FFE0EA 55%, #FDEBDC 100%)",
    accent: "#D9577A",
    ink: "#5E1530",
    fx: { kind: "petals", colors: ["#F6B7C8", "#FFFFFF", "#F9D7A8"] },
  },
  {
    key: "uzatu",
    title: "Қыз ұзату",
    desc: "Ұзату кешіне шақыру",
    href: "/uzatu",
    icon: GiButterfly,
    items: UZATU_TEMPLATES,
    bg: "linear-gradient(160deg, #F6F0FC 0%, #F6E4EE 52%, #FFEBE2 100%)",
    accent: "#7350AE",
    ink: "#4A2C63",
    fx: { kind: "butterflies", colors: ["#D9C8F2", "#F6CADB", "#F7B2BE", "#4A2C63"] },
  },
];

export default function Home() {
  return (
    <main className="min-h-screen" style={{ background: "#F6F8FC", fontFamily: SANS }}>
      <StaticCss css={`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Montserrat:wght@400;500;600;700&display=swap');`} />

      {/* ─── HERO ─── */}
      <section
        className="relative overflow-hidden px-5 pt-12 pb-8"
        style={{
          background: [
            "radial-gradient(circle at 0% 100%, rgba(255,170,198,0.55) 0%, transparent 52%)",
            "radial-gradient(circle at 100% 0%, rgba(255,222,160,0.5) 0%, transparent 45%)",
            "linear-gradient(160deg, #0D5A8E 0%, #1E7DB5 50%, #4AABDC 100%)",
          ].join(", "),
          borderRadius: "0 0 36px 36px",
        }}
      >
        <HeartSky />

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
              backdropFilter: "blur(6px)",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#FFC2D4" }} />
            Онлайн шақыру
          </span>

          <h1
            className="mt-5 text-white"
            style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 40, lineHeight: 1.1, textShadow: "0 2px 18px rgba(5,32,58,0.25)" }}
          >
            Тойға шақыруды
            <br />
            оңай жасаңыз
          </h1>
          <p className="mt-3 mx-auto max-w-[320px]" style={{ color: "rgba(255,255,255,0.9)", fontSize: 14, lineHeight: 1.6 }}>
            Әдемі электронды шақыру жасап, сілтемесін қонақтарыңызға жіберіңіз.
          </p>
        </div>

        {/* Event choice */}
        <div className="relative mt-8 space-y-3">
          <p className="text-center" style={{ color: "rgba(255,255,255,0.85)", fontSize: 11, fontWeight: 600, letterSpacing: "0.2em", textTransform: "uppercase" }}>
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

      {/* ─── DESIGNS: той and ұзату apart ─── */}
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

        {GROUPS.map((g) => (
          <DesignGroup key={g.key} g={g} />
        ))}
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="px-5 pt-9">
        <h2 style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 28, color: NAVY }}>Қалай жасалады?</h2>
        <ol className="mt-4 rounded-3xl bg-white p-5 space-y-4" style={{ border: "1px solid rgba(11,53,86,0.06)", boxShadow: "0 14px 30px -24px rgba(11,53,86,0.4)" }}>
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex items-start gap-4">
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: s.color, color: "#fff", fontWeight: 700, fontSize: 14, boxShadow: "0 8px 16px -10px rgba(11,53,86,0.6)" }}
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
          {FEATURES.map(({ icon: Icon, title, desc, bg, fg }) => (
            <div key={title} className="rounded-2xl bg-white p-4" style={{ border: "1px solid rgba(11,53,86,0.06)", boxShadow: "0 14px 30px -26px rgba(11,53,86,0.45)" }}>
              <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: bg, color: fg }}>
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
          className="relative overflow-hidden rounded-3xl p-6 text-center"
          style={{
            background: [
              "radial-gradient(circle at 100% 100%, rgba(255,170,198,0.45) 0%, transparent 55%)",
              "linear-gradient(160deg, #0D5A8E 0%, #1E7DB5 100%)",
            ].join(", "),
          }}
        >
          <HeartSky count={8} />
          <div className="relative">
            <p className="text-white" style={{ fontFamily: DISPLAY, fontStyle: "italic", fontWeight: 500, fontSize: 24 }}>
              Қазақтың тойы бітпесін
            </p>
            <p style={{ color: "rgba(255,255,255,0.82)", fontSize: 13, marginTop: 6 }}>Сұрағыңыз болса, хабарласыңыз</p>
            <a
              href={SITE_TEL}
              className="mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5"
              style={{ background: "#fff", color: NAVY, fontSize: 14, fontWeight: 700 }}
            >
              <FaPhoneAlt size={12} />
              {PHONE}
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

function DesignGroup({ g }: { g: (typeof GROUPS)[number] }) {
  const Icon = g.icon;
  return (
    <div className="relative mx-3 mt-4 overflow-hidden rounded-[30px] pt-5 pb-4" style={{ background: g.bg, boxShadow: "0 18px 40px -30px rgba(11,53,86,0.5)" }}>
      <CanvasFx kind={g.fx.kind} colors={g.fx.colors} density={0.7} />
      <div className="relative flex items-center justify-between gap-3 px-4">
        <div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1"
            style={{ background: "rgba(255,255,255,0.75)", color: g.accent, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}
          >
            <Icon size={11} /> {g.items.length} дизайн
          </span>
          <h3 className="mt-2" style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 27, color: g.ink, lineHeight: 1.05 }}>
            {g.title}
          </h3>
          <p style={{ color: g.ink, opacity: 0.7, fontSize: 12.5, marginTop: 3 }}>{g.desc}</p>
        </div>
        <Link
          href={g.href}
          className="inline-flex flex-shrink-0 items-center gap-2 rounded-full px-4 py-2.5 transition-transform active:scale-95"
          style={{ background: g.accent, color: "#fff", fontSize: 12, fontWeight: 700, boxShadow: "0 10px 20px -12px rgba(11,53,86,0.7)" }}
        >
          Бастау <FaArrowRight size={10} />
        </Link>
      </div>

      <div className="relative mt-4 flex gap-3 overflow-x-auto snap-x snap-mandatory px-4 pb-2" style={{ scrollbarWidth: "none", scrollPaddingInline: 16 }}>
        {g.items.map((t) => (
          <Link
            key={t.id}
            href={`/preview/${t.id}`}
            className="group snap-start flex-shrink-0 w-[132px] overflow-hidden rounded-2xl bg-white transition-transform active:scale-[0.97]"
            style={{ boxShadow: "0 10px 24px -14px rgba(11,53,86,0.5)" }}
          >
            <div className="relative">
              <TemplateSwatch id={t.id} swatch={t.swatch} number={t.number} className="h-[150px]" />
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
    </div>
  );
}

/** Hearts and small sparkles drifting up over a blue panel. Pauses when off
 *  screen or in a hidden tab; one still frame for reduced-motion users. */
function HeartSky({ count = 22 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const COLORS = ["255,255,255", "255,186,210", "255,214,229"];
    let w = 0;
    let h = 0;

    const fit = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();

    const hearts = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      s: 7 + Math.random() * 11,
      speed: 8 + Math.random() * 16,
      sway: 6 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.6,
      alpha: 0.22 + Math.random() * 0.38,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));
    const sparks = Array.from({ length: Math.round(count * 0.9) }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      s: 1.5 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
      rate: 1 + Math.random() * 2,
    }));

    const heart = (s: number) => {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.5);
      ctx.bezierCurveTo(-s * 0.15, s * 0.35, -s * 0.55, s * 0.1, -s * 0.55, -s * 0.15);
      ctx.bezierCurveTo(-s * 0.55, -s * 0.42, -s * 0.25, -s * 0.55, 0, -s * 0.3);
      ctx.bezierCurveTo(s * 0.25, -s * 0.55, s * 0.55, -s * 0.42, s * 0.55, -s * 0.15);
      ctx.bezierCurveTo(s * 0.55, s * 0.1, s * 0.15, s * 0.35, 0, s * 0.5);
      ctx.fill();
    };

    const paint = (t: number, dt: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of sparks) {
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * p.rate + p.phase));
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.beginPath();
        // a four-point sparkle
        ctx.moveTo(0, -p.s * 2);
        ctx.quadraticCurveTo(0, 0, p.s * 2, 0);
        ctx.quadraticCurveTo(0, 0, 0, p.s * 2);
        ctx.quadraticCurveTo(0, 0, -p.s * 2, 0);
        ctx.quadraticCurveTo(0, 0, 0, -p.s * 2);
        ctx.fill();
        ctx.restore();
      }
      for (const p of hearts) {
        p.y -= p.speed * dt;
        if (p.y < -20) {
          p.y = h + 20;
          p.x = Math.random() * w;
        }
        const x = p.x + Math.sin(t * 0.8 + p.phase) * p.sway;
        ctx.save();
        ctx.translate(x, p.y);
        ctx.rotate(Math.sin(t * 0.6 + p.phase) * 0.35 + p.spin);
        ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
        heart(p.s);
        ctx.restore();
      }
    };

    let raf = 0;
    let visible = true;
    let last = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      paint((now - t0) / 1000, dt);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (still || raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    const onResize = () => {
      fit();
      if (still) paint(0, 0);
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    paint(0, 0);
    start();
    return () => {
      stop();
      io.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [count]);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 w-full h-full pointer-events-none" />;
}

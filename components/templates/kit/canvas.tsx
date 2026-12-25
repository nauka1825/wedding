"use client";

/* Canvas decorations shared by the invitation designs:
   - <CanvasFx>      an animated layer behind a block (petals, gold dust, stars…)
   - <CanvasDivider> an animated separator between sections (ornament, waves…)
   - burstConfetti() a short confetti burst, e.g. after an RSVP
   - grainUrl() / tileUrl() small generated textures for CSS backgrounds
   Every canvas pauses when it is off screen or the tab is hidden, caps the
   pixel ratio at 2, and shows one still frame for reduced-motion users. */

import { useEffect, useRef, useState, type CSSProperties } from "react";

type Draw = (t: number, dt: number) => void;
type Make = (ctx: CanvasRenderingContext2D, w: number, h: number) => Draw;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Seeded random numbers, so shapes stay the same between renders. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** "#RRGGBB" (or "#RGB") → "rgba(r,g,b,a)". Other colour strings pass through. */
export function rgba(color: string, a: number) {
  let hex = color.trim();
  if (!hex.startsWith("#")) return color;
  hex = hex.slice(1);
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  const n = parseInt(hex.slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/** A soft round sprite (radial gradient) drawn once and reused. */
function glowSprite(color: string, size = 32) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = size / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, rgba(color, 1));
  grad.addColorStop(0.25, rgba(color, 0.55));
  grad.addColorStop(1, rgba(color, 0));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

function useScene(make: Make, deps: unknown[]) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = prefersReducedMotion();
    let draw: Draw | null = null;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = false;
    let t0 = -1;
    let last = 0;

    const paint = (t: number, dt: number) => {
      if (!draw) return;
      ctx.clearRect(0, 0, w, h);
      draw(t, dt);
    };
    const fit = () => {
      const r = canvas.getBoundingClientRect();
      const nw = Math.max(1, Math.round(r.width));
      const nh = Math.max(1, Math.round(r.height));
      if (draw && Math.abs(nw - w) < 2 && Math.abs(nh - h) < 2) return;
      w = nw;
      h = nh;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw = make(ctx, w, h);
      paint(still ? 60 : t0 < 0 ? 0 : (performance.now() - t0) / 1000, 0);
    };
    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      if (t0 < 0) t0 = now;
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
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) start();
        else stop();
      },
      { rootMargin: "80px" },
    );
    const ro = new ResizeObserver(fit);
    const onVis = () => (document.hidden ? stop() : start());
    fit();
    io.observe(canvas);
    ro.observe(canvas);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

/* ======================================================================
   Background layers
   ====================================================================== */

export type FxKind =
  | "petals"
  | "dust"
  | "stars"
  | "confetti"
  | "clouds"
  | "feathers"
  | "aurora"
  | "dots"
  | "rays"
  | "bokeh"
  | "butterflies";

function makeFx(kind: FxKind, colors: string[], density: number): Make {
  const pick = (r: () => number) => colors[Math.floor(r() * colors.length) % colors.length];
  return (ctx, w, h) => {
    const r = rng(kind.length * 977 + Math.round(w));
    const area = (w * h) / 10000;
    const count = (per: number, cap: number) => Math.max(4, Math.min(cap, Math.round(area * per * density)));

    switch (kind) {
      case "petals": {
        const ps = Array.from({ length: count(1.1, 46) }, () => ({
          x: r() * w,
          y: r() * h,
          s: 5 + r() * 8,
          rot: r() * Math.PI * 2,
          vr: (r() - 0.5) * 1.6,
          vy: 16 + r() * 26,
          sw: 10 + r() * 24,
          ph: r() * Math.PI * 2,
          c: pick(r),
          a: 0.45 + r() * 0.45,
        }));
        return (t, dt) => {
          for (const p of ps) {
            p.y += p.vy * dt;
            p.rot += p.vr * dt;
            if (p.y > h + 20) {
              p.y = -20;
              p.x = r() * w;
            }
            const x = p.x + Math.sin(t * 0.8 + p.ph) * p.sw;
            ctx.save();
            ctx.translate(x, p.y);
            ctx.rotate(p.rot);
            ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(t * 1.3 + p.ph)));
            ctx.fillStyle = rgba(p.c, p.a);
            ctx.beginPath();
            ctx.moveTo(0, -p.s);
            ctx.quadraticCurveTo(p.s * 0.9, -p.s * 0.2, 0, p.s);
            ctx.quadraticCurveTo(-p.s * 0.9, -p.s * 0.2, 0, -p.s);
            ctx.fill();
            ctx.restore();
          }
        };
      }
      case "dust":
      case "bokeh": {
        const big = kind === "bokeh";
        const sprites = colors.map((c) => glowSprite(c, big ? 64 : 24));
        const ps = Array.from({ length: big ? count(0.5, 18) : count(4, 130) }, () => ({
          x: r() * w,
          y: r() * h,
          s: big ? 14 + r() * 40 : 2 + r() * 6,
          vy: big ? -(4 + r() * 8) : -(5 + r() * 14),
          vx: (r() - 0.5) * 6,
          f: 0.6 + r() * 1.8,
          ph: r() * Math.PI * 2,
          sp: sprites[Math.floor(r() * sprites.length)],
          a: big ? 0.12 + r() * 0.2 : 1,
        }));
        return (t, dt) => {
          for (const p of ps) {
            p.y += p.vy * dt;
            p.x += p.vx * dt;
            if (p.y < -p.s) {
              p.y = h + p.s;
              p.x = r() * w;
            }
            if (p.x < -p.s) p.x = w + p.s;
            if (p.x > w + p.s) p.x = -p.s;
            ctx.globalAlpha = p.a * (big ? 1 : 0.25 + 0.75 * Math.abs(Math.sin(t * p.f + p.ph)));
            ctx.drawImage(p.sp, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
          }
          ctx.globalAlpha = 1;
        };
      }
      case "stars": {
        const sprites = colors.map((c) => glowSprite(c, 24));
        const ps = Array.from({ length: count(5, 220) }, () => ({
          x: r() * w,
          y: r() * h,
          s: 2 + Math.pow(r(), 3) * 9,
          f: 0.4 + r() * 2.2,
          ph: r() * Math.PI * 2,
          sp: sprites[Math.floor(r() * sprites.length)],
        }));
        let shoot = { x: 0, y: 0, t: -10 };
        let next = 2 + r() * 3;
        return (t) => {
          for (const p of ps) {
            ctx.globalAlpha = 0.2 + 0.8 * Math.abs(Math.sin(t * p.f + p.ph));
            ctx.drawImage(p.sp, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
          }
          ctx.globalAlpha = 1;
          if (t > next) {
            shoot = { x: w * (0.3 + r() * 0.7), y: h * r() * 0.45, t };
            next = t + 4 + r() * 5;
          }
          const k = (t - shoot.t) / 0.9;
          if (k >= 0 && k <= 1) {
            const len = 120;
            const x = shoot.x - k * w * 0.5;
            const y = shoot.y + k * w * 0.25;
            const g = ctx.createLinearGradient(x, y, x + len, y - len / 2);
            g.addColorStop(0, rgba(colors[0], 0.95 * (1 - k)));
            g.addColorStop(1, rgba(colors[0], 0));
            ctx.strokeStyle = g;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + len, y - len / 2);
            ctx.stroke();
          }
        };
      }
      case "confetti": {
        const ps = Array.from({ length: count(0.9, 40) }, () => ({
          x: r() * w,
          y: r() * h,
          w: 5 + r() * 7,
          h: 3 + r() * 4,
          rot: r() * Math.PI,
          vr: (r() - 0.5) * 2.2,
          vy: 18 + r() * 30,
          ph: r() * Math.PI * 2,
          c: pick(r),
        }));
        return (t, dt) => {
          for (const p of ps) {
            p.y += p.vy * dt;
            p.rot += p.vr * dt;
            if (p.y > h + 12) {
              p.y = -12;
              p.x = r() * w;
            }
            ctx.save();
            ctx.translate(p.x + Math.sin(t + p.ph) * 12, p.y);
            ctx.rotate(p.rot);
            ctx.scale(1, Math.cos(t * 2.4 + p.ph));
            ctx.fillStyle = rgba(p.c, 0.85);
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
          }
        };
      }
      case "clouds": {
        const clouds = Array.from({ length: Math.max(3, Math.round(4 * density)) }, (_, i) => {
          const cw = 140 + r() * 140;
          const ch = cw * 0.5;
          const c = document.createElement("canvas");
          c.width = cw;
          c.height = ch;
          const g = c.getContext("2d")!;
          for (let k = 0; k < 7; k++) {
            const cx = cw * (0.2 + r() * 0.6);
            const cy = ch * (0.45 + r() * 0.25);
            const rad = ch * (0.25 + r() * 0.3);
            const grad = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
            grad.addColorStop(0, rgba(colors[0], 0.75));
            grad.addColorStop(1, rgba(colors[0], 0));
            g.fillStyle = grad;
            g.fillRect(0, 0, cw, ch);
          }
          return { img: c, x: r() * (w + cw) - cw, y: (h / (4 * density + 1)) * (i + 0.5) + (r() - 0.5) * 40, v: 4 + r() * 8 };
        });
        return (_t, dt) => {
          for (const c of clouds) {
            c.x += c.v * dt;
            if (c.x > w + 10) c.x = -c.img.width;
            ctx.drawImage(c.img, c.x, c.y);
          }
        };
      }
      case "feathers": {
        const ps = Array.from({ length: count(0.35, 14) }, () => ({
          x: r() * w,
          y: r() * h,
          s: 14 + r() * 14,
          vy: 10 + r() * 14,
          sw: 14 + r() * 26,
          ph: r() * Math.PI * 2,
          c: pick(r),
        }));
        return (t, dt) => {
          for (const p of ps) {
            p.y += p.vy * dt;
            if (p.y > h + 40) {
              p.y = -40;
              p.x = r() * w;
            }
            ctx.save();
            ctx.translate(p.x + Math.sin(t * 0.7 + p.ph) * p.sw, p.y);
            ctx.rotate(Math.sin(t * 0.7 + p.ph) * 0.6 + 0.4);
            const s = p.s;
            ctx.fillStyle = rgba(p.c, 0.75);
            ctx.beginPath();
            ctx.moveTo(0, -s);
            ctx.bezierCurveTo(s * 0.42, -s * 0.6, s * 0.36, s * 0.4, 0, s * 0.8);
            ctx.bezierCurveTo(-s * 0.3, s * 0.35, -s * 0.38, -s * 0.55, 0, -s);
            ctx.fill();
            ctx.strokeStyle = rgba(p.c, 0.95);
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(0, -s * 0.9);
            ctx.quadraticCurveTo(s * 0.05, s * 0.2, -s * 0.05, s * 1.1);
            ctx.stroke();
            ctx.restore();
          }
        };
      }
      case "butterflies": {
        // colours: wing colours first, the last one is the body
        const wings = colors.length > 1 ? colors.slice(0, -1) : colors;
        const body = colors[colors.length - 1];
        const ps = Array.from({ length: count(0.16, 9) }, () => ({
          x: r() * w,
          y: r() * h,
          s: 8 + r() * 8,
          vx: (r() < 0.5 ? -1 : 1) * (12 + r() * 16),
          vy: -(5 + r() * 9),
          ph: r() * Math.PI * 2,
          f: 7 + r() * 5,
          a: wings[Math.floor(r() * wings.length)],
          b: wings[Math.floor(r() * wings.length)],
        }));
        const wing = (s: number, upper: boolean) => {
          ctx.beginPath();
          if (upper) {
            ctx.moveTo(0, -0.05 * s);
            ctx.bezierCurveTo(-0.2 * s, -0.7 * s, -0.9 * s, -0.95 * s, -1.02 * s, -0.5 * s);
            ctx.bezierCurveTo(-1.1 * s, -0.12 * s, -0.66 * s, 0.06 * s, 0, 0);
          } else {
            ctx.moveTo(0, 0.04 * s);
            ctx.bezierCurveTo(-0.48 * s, 0.07 * s, -0.82 * s, 0.36 * s, -0.68 * s, 0.66 * s);
            ctx.bezierCurveTo(-0.54 * s, 0.9 * s, -0.2 * s, 0.62 * s, 0, 0.1 * s);
          }
          ctx.fill();
        };
        return (t, dt) => {
          for (const p of ps) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if (p.x < -30) p.x = w + 30;
            if (p.x > w + 30) p.x = -30;
            if (p.y < -30) {
              p.y = h + 30;
              p.x = r() * w;
            }
            const x = p.x + Math.sin(t * 0.9 + p.ph) * 10;
            const y = p.y + Math.sin(t * 2.1 + p.ph) * 6;
            // wings fold towards the body and open again
            const flap = 0.2 + 0.8 * Math.abs(Math.cos(t * p.f + p.ph));
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate((p.vx > 0 ? 0.35 : -0.35) + Math.sin(t * 1.1 + p.ph) * 0.15);
            for (const side of [-1, 1]) {
              ctx.save();
              ctx.scale(side * flap, 1);
              ctx.fillStyle = rgba(p.a, 0.82);
              wing(p.s, true);
              ctx.fillStyle = rgba(p.b, 0.78);
              wing(p.s, false);
              ctx.restore();
            }
            ctx.fillStyle = rgba(body, 0.75);
            ctx.beginPath();
            ctx.ellipse(0, 0.1 * p.s, 0.07 * p.s, 0.42 * p.s, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        };
      }
      case "aurora": {
        const blobs = colors.map((c, i) => ({
          c,
          fx: 0.07 + r() * 0.08,
          fy: 0.05 + r() * 0.07,
          ph: i * 1.7 + r(),
          rad: 0.55 + r() * 0.35,
        }));
        return (t) => {
          for (const b of blobs) {
            const x = w * (0.5 + 0.42 * Math.sin(t * b.fx * 6 + b.ph));
            const y = h * (0.5 + 0.42 * Math.cos(t * b.fy * 6 + b.ph * 1.3));
            const rad = Math.max(w, h) * b.rad;
            const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
            g.addColorStop(0, rgba(b.c, 0.55));
            g.addColorStop(1, rgba(b.c, 0));
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, w, h);
          }
        };
      }
      case "dots": {
        const gap = 18;
        return (t) => {
          const cx = w * (0.5 + 0.35 * Math.sin(t * 0.25));
          const cy = h * (0.5 + 0.35 * Math.cos(t * 0.2));
          ctx.fillStyle = rgba(colors[0], 0.9);
          ctx.beginPath();
          for (let y = gap / 2; y < h; y += gap) {
            for (let x = gap / 2; x < w; x += gap) {
              const d = Math.hypot(x - cx, y - cy);
              const s = 0.4 + 1.9 * (0.5 + 0.5 * Math.sin(d / 26 - t * 2.2));
              ctx.moveTo(x + s, y);
              ctx.arc(x, y, s, 0, Math.PI * 2);
            }
          }
          ctx.fill();
        };
      }
      case "rays": {
        const n = 18;
        return (t) => {
          const cx = w / 2;
          const cy = h * 1.02;
          const R = Math.hypot(w, h);
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.04);
          for (let i = 0; i < n; i++) {
            const a0 = (i / n) * Math.PI * 2;
            const a1 = a0 + (Math.PI * 2) / n / 2;
            ctx.fillStyle = rgba(colors[i % colors.length], 0.12);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, R, a0, a1);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
          for (let i = 0; i < 4; i++) {
            const rr = (h * 0.16 + i * h * 0.08) * (1 + 0.02 * Math.sin(t * 1.2 + i));
            ctx.strokeStyle = rgba(colors[(i + 1) % colors.length], 0.35);
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(cx, cy, rr, Math.PI, Math.PI * 2);
            ctx.stroke();
          }
        };
      }
    }
  };
}

export function CanvasFx({
  kind,
  colors,
  density = 1,
  className = "",
  style,
}: {
  kind: FxKind;
  colors: string[];
  density?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useScene(makeFx(kind, colors, density), [kind, colors.join(","), density]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={style}
    />
  );
}

/* ======================================================================
   Dividers
   ====================================================================== */

export type DividerKind =
  | "silk"
  | "sparkle"
  | "scribble"
  | "dotwave"
  | "waves"
  | "constellation"
  | "arches"
  | "ornament"
  | "ripple"
  | "breeze";

type Pt = [number, number];

/** Strokes the first `progress` (0–1) of several polylines, in order. */
function strokeProgress(ctx: CanvasRenderingContext2D, lines: Pt[][], progress: number) {
  const lens = lines.map((l) => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0));
  let left = lens.reduce((a, b) => a + b, 0) * progress;
  for (let k = 0; k < lines.length && left > 0; k++) {
    const l = lines[k];
    ctx.beginPath();
    ctx.moveTo(l[0][0], l[0][1]);
    for (let i = 1; i < l.length && left > 0; i++) {
      const seg = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
      if (seg <= left) {
        ctx.lineTo(l[i][0], l[i][1]);
        left -= seg;
      } else {
        const f = left / seg;
        ctx.lineTo(l[i - 1][0] + (l[i][0] - l[i - 1][0]) * f, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * f);
        left = 0;
      }
    }
    ctx.stroke();
  }
}

/** Logarithmic spiral points: centre, start radius, start angle, turn (radians, signed). */
function spiral(cx: number, cy: number, r0: number, a0: number, turn: number, shrink = 0.25, steps = 60): Pt[] {
  const b = Math.log(1 / shrink) / Math.abs(turn);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const k = (i / steps) * turn;
    const rad = r0 * Math.exp(-b * Math.abs(k));
    return [cx + rad * Math.cos(a0 + k), cy + rad * Math.sin(a0 + k)] as Pt;
  });
}

/** Kazakh "қошқар мүйіз" (ram's horn) motif around (x, y), size s. */
function ramHorn(x: number, y: number, s: number): Pt[][] {
  const lines: Pt[][] = [];
  const top = y - s * 0.32;
  // stem
  lines.push([
    [x, y + s * 0.55],
    [x, top],
  ]);
  // big horns curling outwards and down
  const right = spiral(x + s * 0.42, top, s * 0.42, Math.PI, Math.PI * 2.5);
  lines.push(right, right.map(([px, py]) => [2 * x - px, py] as Pt));
  // small horns at the foot, curling down
  const foot = spiral(x + s * 0.2, y + s * 0.55, s * 0.2, Math.PI, -Math.PI * 2.2);
  lines.push(foot, foot.map(([px, py]) => [2 * x - px, py] as Pt));
  // bud on top
  lines.push([
    [x, top],
    [x - s * 0.09, top - s * 0.16],
    [x, top - s * 0.34],
    [x + s * 0.09, top - s * 0.16],
    [x, top],
  ]);
  return lines;
}

function makeDivider(kind: DividerKind, colors: string[]): Make {
  const c0 = colors[0];
  const c1 = colors[1] ?? colors[0];
  const c2 = colors[2] ?? c1;
  return (ctx, w, h) => {
    const r = rng(kind.length * 131 + Math.round(w));
    const mid = h / 2;
    switch (kind) {
      case "silk":
        return (t) => {
          const grow = ease(t / 1.6);
          ctx.save();
          ctx.beginPath();
          ctx.rect(w / 2 - (w / 2) * grow, 0, w * grow, h);
          ctx.clip();
          for (let k = 0; k < 2; k++) {
            const g = ctx.createLinearGradient(0, 0, w, 0);
            g.addColorStop(0, rgba(k ? c1 : c0, 0));
            g.addColorStop(0.5, rgba(k ? c1 : c0, 0.85));
            g.addColorStop(1, rgba(k ? c1 : c0, 0));
            ctx.fillStyle = g;
            ctx.beginPath();
            const top: Pt[] = [];
            const bot: Pt[] = [];
            for (let x = 0; x <= w; x += 6) {
              const y = mid + Math.sin(x / 46 + t * 0.9 + k * 2.4) * h * 0.22;
              const th = 1.2 + 2.6 * (0.5 + 0.5 * Math.sin(x / 70 - t * 0.7 + k));
              top.push([x, y - th]);
              bot.push([x, y + th]);
            }
            ctx.moveTo(top[0][0], top[0][1]);
            top.forEach(([x, y]) => ctx.lineTo(x, y));
            bot.reverse().forEach(([x, y]) => ctx.lineTo(x, y));
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
          // heart in the middle
          const s = 7 * (1 + 0.08 * Math.sin(t * 3)) * ease((t - 0.8) / 0.6);
          if (s > 0) {
            ctx.fillStyle = c2;
            ctx.beginPath();
            ctx.moveTo(w / 2, mid + s * 0.9);
            ctx.bezierCurveTo(w / 2 - s * 1.6, mid - s * 0.2, w / 2 - s * 0.7, mid - s * 1.4, w / 2, mid - s * 0.5);
            ctx.bezierCurveTo(w / 2 + s * 0.7, mid - s * 1.4, w / 2 + s * 1.6, mid - s * 0.2, w / 2, mid + s * 0.9);
            ctx.fill();
          }
        };
      case "sparkle": {
        const spots = Array.from({ length: 9 }, () => ({ x: 0.1 + r() * 0.8, f: 0.8 + r() * 1.6, ph: r() * 6, s: 3 + r() * 4 }));
        const star = (x: number, y: number, s: number) => {
          ctx.beginPath();
          ctx.moveTo(x, y - s);
          ctx.quadraticCurveTo(x, y, x + s, y);
          ctx.quadraticCurveTo(x, y, x, y + s);
          ctx.quadraticCurveTo(x, y, x - s, y);
          ctx.quadraticCurveTo(x, y, x, y - s);
          ctx.fill();
        };
        return (t) => {
          const grow = ease(t / 1.4);
          const half = (w * 0.44) * grow;
          const g = ctx.createLinearGradient(w / 2 - half, 0, w / 2 + half, 0);
          g.addColorStop(0, rgba(c0, 0));
          g.addColorStop(0.5, rgba(c0, 0.9));
          g.addColorStop(1, rgba(c0, 0));
          ctx.strokeStyle = g;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(w / 2 - half, mid);
          ctx.lineTo(w / 2 + half, mid);
          ctx.stroke();
          // centre diamond
          ctx.save();
          ctx.translate(w / 2, mid);
          ctx.rotate(Math.PI / 4 + t * 0.3);
          ctx.strokeStyle = c0;
          ctx.lineWidth = 1;
          const d = 6 * grow;
          ctx.strokeRect(-d, -d, d * 2, d * 2);
          ctx.restore();
          ctx.fillStyle = c1;
          for (const p of spots) {
            if (Math.abs(p.x - 0.5) * w > half) continue;
            const a = Math.max(0, Math.sin(t * p.f + p.ph));
            ctx.globalAlpha = a;
            star(p.x * w, mid, p.s * a);
          }
          ctx.globalAlpha = 1;
        };
      }
      case "scribble": {
        const pts: Pt[] = [];
        const x0 = w * 0.12;
        const x1 = w * 0.88;
        for (let x = x0; x < w / 2 - 16; x += 5) pts.push([x, mid + Math.sin(x / 9) * 1.8 + (r() - 0.5) * 1.4]);
        for (let a = 0; a <= Math.PI * 2.1; a += 0.18) pts.push([w / 2 - 16 + 16 - Math.cos(a) * 16 + a * 2, mid - Math.sin(a) * 13]);
        for (let x = w / 2 + 18; x <= x1; x += 5) pts.push([x, mid + Math.sin(x / 9) * 1.8 + (r() - 0.5) * 1.4]);
        return (t) => {
          ctx.strokeStyle = c0;
          ctx.lineWidth = 2;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          strokeProgress(ctx, [pts], ease(t / 1.8));
        };
      }
      case "dotwave":
        return (t) => {
          const n = Math.floor(w / 14);
          for (let i = 0; i < n; i++) {
            const x = (i + 0.5) * (w / n);
            const y = mid + Math.sin(i * 0.45 - t * 3) * h * 0.26;
            ctx.fillStyle = i % 7 === 3 ? c1 : c0;
            ctx.beginPath();
            ctx.arc(x, y, 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
        };
      case "waves":
        return (t) => {
          const layers = [
            { c: c0, a: 0.25, amp: 0.18, k: 70, s: 0.8, y: 0.38 },
            { c: c1, a: 0.45, amp: 0.14, k: 54, s: -1.1, y: 0.52 },
            { c: c0, a: 0.85, amp: 0.1, k: 40, s: 1.5, y: 0.66 },
          ];
          for (const L of layers) {
            ctx.fillStyle = rgba(L.c, L.a);
            ctx.beginPath();
            ctx.moveTo(0, h);
            for (let x = 0; x <= w; x += 6) ctx.lineTo(x, h * L.y + Math.sin(x / L.k + t * L.s) * h * L.amp);
            ctx.lineTo(w, h);
            ctx.closePath();
            ctx.fill();
          }
        };
      case "constellation": {
        const n = 9;
        const pts: Pt[] = Array.from({ length: n }, (_, i) => [
          w * (0.08 + (0.84 * i) / (n - 1)) + (r() - 0.5) * 18,
          mid + (r() - 0.5) * h * 0.7,
        ]);
        const sprite = glowSprite(c1, 32);
        return (t) => {
          ctx.strokeStyle = rgba(c0, 0.55);
          ctx.lineWidth = 0.8;
          strokeProgress(ctx, [pts], ease(t / 2.2));
          pts.forEach(([x, y], i) => {
            const on = ease((t - (i / n) * 2.2) / 0.3);
            if (on <= 0) return;
            const s = (i === 4 ? 22 : 12) * on * (0.75 + 0.25 * Math.sin(t * 2 + i));
            ctx.drawImage(sprite, x - s / 2, y - s / 2, s, s);
          });
        };
      }
      case "arches": {
        const cols = [c0, c1, c2, colors[3] ?? c0];
        return (t) => {
          const cx = w / 2;
          for (let i = 0; i < 4; i++) {
            const g = ease((t - i * 0.18) / 0.9);
            if (g <= 0) continue;
            const rad = (h * 0.95 - i * h * 0.2) * g * (1 + 0.015 * Math.sin(t * 1.4 + i));
            ctx.strokeStyle = cols[i];
            ctx.lineWidth = h * 0.13;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.arc(cx, h, Math.max(1, rad), Math.PI, Math.PI * 2);
            ctx.stroke();
          }
        };
      }
      case "ornament": {
        const s = Math.min(h * 0.72, 46);
        const lines = ramHorn(w / 2, mid + s * 0.02, s);
        const sideL: Pt[] = [
          [w / 2 - s * 0.95, mid],
          [w * 0.12, mid],
        ];
        const curlL = spiral(w * 0.12 - s * 0.12, mid, s * 0.12, 0, Math.PI * 2, 0.3, 30);
        const sideR: Pt[] = sideL.map(([x, y]) => [w - x, y] as Pt);
        const curlR = curlL.map(([x, y]) => [w - x, y] as Pt);
        const all = [...lines, sideL, curlL, sideR, curlR];
        return (t) => {
          ctx.strokeStyle = c0;
          ctx.lineWidth = 1.7;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.shadowColor = rgba(c1, 0.8);
          ctx.shadowBlur = 6;
          strokeProgress(ctx, all, ease(t / 2.4));
          ctx.shadowBlur = 0;
          // glint
          const k = ((t - 2.6) % 4) / 1.2;
          if (t > 2.6 && k >= 0 && k <= 1) {
            const gx = w * 0.1 + k * w * 0.8;
            const g = ctx.createRadialGradient(gx, mid, 0, gx, mid, 26);
            g.addColorStop(0, rgba(c1, 0.55));
            g.addColorStop(1, rgba(c1, 0));
            ctx.fillStyle = g;
            ctx.fillRect(gx - 26, 0, 52, h);
          }
          [w * 0.3, w * 0.7].forEach((x) => {
            ctx.fillStyle = c0;
            ctx.globalAlpha = ease((t - 2) / 0.5);
            ctx.beginPath();
            ctx.arc(x, mid, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          });
        };
      }
      case "ripple":
        return (t) => {
          const g = ctx.createLinearGradient(0, 0, w, 0);
          g.addColorStop(0, rgba(c0, 0));
          g.addColorStop(0.5, rgba(c0, 0.5));
          g.addColorStop(1, rgba(c0, 0));
          ctx.strokeStyle = g;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(w * 0.08, mid);
          ctx.lineTo(w * 0.92, mid);
          ctx.stroke();
          for (let i = 0; i < 4; i++) {
            const k = ((t / 2.4 + i / 4) % 1 + 1) % 1;
            ctx.strokeStyle = rgba(c1, 0.7 * (1 - k));
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(w / 2, mid, 6 + k * w * 0.22, 2 + k * h * 0.32, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = c1;
          ctx.beginPath();
          ctx.arc(w / 2, mid, 2.5, 0, Math.PI * 2);
          ctx.fill();
        };
      case "breeze": {
        const birds = Array.from({ length: 3 }, (_, i) => ({ x: r() * w, y: mid - 8 + i * 7, v: 14 + r() * 10, s: 5 + r() * 3, ph: r() * 6 }));
        return (t, dt) => {
          for (let k = 0; k < 3; k++) {
            ctx.strokeStyle = rgba(k === 1 ? c1 : c0, 0.55 - k * 0.12);
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 6) {
              const y = mid + 6 + Math.sin(x / (40 + k * 12) + t * (0.8 + k * 0.3) + k) * (5 + k * 2);
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
          ctx.strokeStyle = c1;
          ctx.lineWidth = 1.4;
          for (const b of birds) {
            b.x += b.v * dt;
            if (b.x > w + 20) b.x = -20;
            const flap = b.s * 0.55 * Math.sin(t * 7 + b.ph);
            ctx.beginPath();
            ctx.moveTo(b.x - b.s, b.y - 14);
            ctx.quadraticCurveTo(b.x - b.s / 2, b.y - 14 - flap, b.x, b.y - 14);
            ctx.quadraticCurveTo(b.x + b.s / 2, b.y - 14 - flap, b.x + b.s, b.y - 14);
            ctx.stroke();
          }
        };
      }
    }
  };
}

export function CanvasDivider({
  kind,
  colors,
  height = 64,
  className = "",
  style,
}: {
  kind: DividerKind;
  colors: string[];
  height?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useScene(makeDivider(kind, colors), [kind, colors.join(",")]);
  return (
    <div aria-hidden className={className} style={{ height, ...style }}>
      <canvas ref={ref} className="block h-full w-full" />
    </div>
  );
}

/* ======================================================================
   Confetti burst
   ====================================================================== */

/** Short confetti burst over the page, from `from` (or the screen centre). */
export function burstConfetti(colors: string[], from?: Element | null) {
  if (typeof window === "undefined" || prefersReducedMotion()) return;
  const c = document.createElement("canvas");
  c.setAttribute("aria-hidden", "true");
  Object.assign(c.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", pointerEvents: "none", zIndex: "9998" });
  document.body.appendChild(c);
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = w * dpr;
  c.height = h * dpr;
  const ctx = c.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rect = from?.getBoundingClientRect();
  const ox = rect ? rect.left + rect.width / 2 : w / 2;
  const oy = rect ? rect.top + rect.height / 2 : h * 0.6;
  const r = rng(Date.now() % 100000);
  const ps = Array.from({ length: 150 }, () => {
    const a = -Math.PI / 2 + (r() - 0.5) * 1.9;
    const v = 380 + r() * 520;
    return {
      x: ox,
      y: oy,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      rot: r() * 6,
      vr: (r() - 0.5) * 14,
      w: 5 + r() * 6,
      h: 3 + r() * 4,
      c: colors[Math.floor(r() * colors.length)],
      round: r() < 0.3,
    };
  });
  const start = performance.now();
  let last = start;
  const step = (now: number) => {
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    const life = (now - start) / 1000;
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = Math.max(0, Math.min(1, (2.6 - life) / 0.6));
    for (const p of ps) {
      p.vy += 980 * dt;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.cos(p.rot * 1.7));
      ctx.fillStyle = p.c;
      if (p.round) {
        ctx.beginPath();
        ctx.arc(0, 0, p.h, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (life < 2.6) requestAnimationFrame(step);
    else c.remove();
  };
  requestAnimationFrame(step);
}

/* ======================================================================
   Generated textures (for CSS backgrounds)
   ====================================================================== */

const textureCache = new Map<string, string>();

/** Film grain / paper noise tile. */
export function grainUrl(alpha = 0.07, tint = "#000000", size = 150): string {
  const key = `g${alpha}${tint}${size}`;
  const hit = textureCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const img = g.createImageData(size, size);
  const r = rng(7);
  const n = parseInt(tint.slice(1), 16);
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = (n >> 16) & 255;
    img.data[i + 1] = (n >> 8) & 255;
    img.data[i + 2] = n & 255;
    img.data[i + 3] = Math.round(r() * 255 * alpha);
  }
  g.putImageData(img, 0, 0);
  const url = c.toDataURL("image/png");
  textureCache.set(key, url);
  return url;
}

/** Mediterranean-style ceramic tile (one repeat). */
export function tileUrl(ink: string, paper: string, accent: string, size = 96): string {
  const key = `t${ink}${paper}${accent}${size}`;
  const hit = textureCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const s = size;
  g.fillStyle = paper;
  g.fillRect(0, 0, s, s);
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineWidth = s * 0.03;
  // corner quarter circles
  for (const [x, y] of [
    [0, 0],
    [s, 0],
    [0, s],
    [s, s],
  ]) {
    g.beginPath();
    g.arc(x, y, s * 0.28, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(x, y, s * 0.12, 0, Math.PI * 2);
    g.fill();
  }
  // centre flower
  g.save();
  g.translate(s / 2, s / 2);
  for (let i = 0; i < 4; i++) {
    g.rotate(Math.PI / 2);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(s * 0.16, -s * 0.1, 0, -s * 0.3);
    g.quadraticCurveTo(-s * 0.16, -s * 0.1, 0, 0);
    g.fill();
  }
  g.fillStyle = accent;
  g.beginPath();
  g.arc(0, 0, s * 0.06, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // diamond between
  g.fillStyle = accent;
  for (const [x, y] of [
    [s / 2, 0],
    [0, s / 2],
    [s, s / 2],
    [s / 2, s],
  ]) {
    g.beginPath();
    g.moveTo(x, y - s * 0.07);
    g.lineTo(x + s * 0.07, y);
    g.lineTo(x, y + s * 0.07);
    g.lineTo(x - s * 0.07, y);
    g.closePath();
    g.fill();
  }
  const url = c.toDataURL("image/png");
  textureCache.set(key, url);
  return url;
}

/** Runs a texture builder after mount (they need `document`). */
export function useTexture(build: () => string, deps: unknown[]): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    setUrl(build());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return url;
}

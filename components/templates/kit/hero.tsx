"use client";

/* The opening photo of every design: big, edge to edge, no frame.
   It keeps the photo's own shape between 62% and 100% of the screen height
   (cropping only outside that range) and settles in with a slow zoom.
   With `fade`, its bottom melts into whatever is behind it (a mask, so it
   works over gradients and textures without matching a colour). */

import type { CSSProperties, ReactNode } from "react";

/** For a canvas layer behind the opening photo: shows below it and fades out at the bottom. */
export const softBottom: CSSProperties = {
  WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 80%, transparent 100%)",
  maskImage: "linear-gradient(180deg, #000 0%, #000 80%, transparent 100%)",
};

export function HeroPhoto({
  src,
  fallback,
  fade = false,
  fadeHeight = 30,
  imgStyle,
  className = "",
  children,
}: {
  src: string | null;
  /** Background shown when there is no photo. */
  fallback: string;
  /** Melt the bottom of the photo into the page. */
  fade?: boolean;
  /** How much of the photo's height the fade takes, in %. */
  fadeHeight?: number;
  imgStyle?: CSSProperties;
  className?: string;
  children?: ReactNode;
}) {
  const mask = fade
    ? `linear-gradient(180deg, #000 0%, #000 ${100 - fadeHeight}%, rgba(0,0,0,0.5) ${100 - fadeHeight * 0.45}%, transparent 100%)`
    : undefined;
  const masked: CSSProperties = mask ? { WebkitMaskImage: mask, maskImage: mask } : {};
  return (
    <div className={`relative w-full overflow-hidden ${className}`}>
      {src ? (
        <img src={src} alt="" className="hero-photo block w-full object-cover" style={{ minHeight: "62svh", maxHeight: "100svh", ...masked, ...imgStyle }} />
      ) : (
        <div style={{ height: "70svh", background: fallback, ...masked }} />
      )}
      {children}
    </div>
  );
}

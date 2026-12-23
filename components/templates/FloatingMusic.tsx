"use client";

import { useEffect, useRef, useState } from "react";

/** Round play/pause button pinned to the bottom-right of the 480px page
 *  column. Starts playing right away when the browser allows it, otherwise
 *  on the guest's first tap anywhere on the page. */
export default function FloatingMusic({
  src,
  color,
  background,
  bottom = 20,
}: {
  src: string;
  color: string;
  background: string;
  bottom?: number;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const start = () => {
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => {});
    };
    start();
    const onFirstTap = () => {
      if (audio.paused && !audio.dataset.userPaused) start();
      window.removeEventListener("pointerdown", onFirstTap);
    };
    window.addEventListener("pointerdown", onFirstTap);
    return () => window.removeEventListener("pointerdown", onFirstTap);
  }, [src]);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      delete audio.dataset.userPaused;
      audio.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      audio.dataset.userPaused = "1";
      audio.pause();
      setPlaying(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        onPointerDown={(e) => e.stopPropagation()}
        aria-label={playing ? "Музыканы тоқтату" : "Музыканы қосу"}
        style={{
          position: "fixed",
          bottom: `calc(${bottom}px + env(safe-area-inset-bottom, 0px))`,
          right: "max(16px, calc(50vw - 240px + 16px))",
          zIndex: 90,
          width: 48,
          height: 48,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background,
          color,
          border: `1px solid ${color}33`,
          boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          cursor: "pointer",
        }}
      >
        {playing && (
          <span
            aria-hidden
            style={{
              position: "absolute",
              inset: -4,
              borderRadius: "50%",
              border: `1.5px solid ${color}55`,
              animation: "fm-pulse 2s ease-out infinite",
            }}
          />
        )}
        {playing && (
          // slowly turning dashed ring, like a record while the song plays
          <span
            aria-hidden
            className="deco-spin"
            style={{
              position: "absolute",
              inset: 4,
              borderRadius: "50%",
              border: `1px dashed ${color}77`,
              animationDuration: "10s",
            }}
          />
        )}
        {playing ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <rect x="6" y="5" width="4" height="14" rx="1.2" />
            <rect x="14" y="5" width="4" height="14" rx="1.2" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" />
          </svg>
        )}
      </button>
      <audio ref={audioRef} loop preload="none" key={src}>
        <source src={src} type="audio/mpeg" />
      </audio>
      <style
        dangerouslySetInnerHTML={{
          __html:
            "@keyframes fm-pulse{0%{transform:scale(1);opacity:.9}100%{transform:scale(1.35);opacity:0}}",
        }}
      />
    </>
  );
}

"use client";

/** Full-screen photo viewer: tap outside or ✕ / Esc to close, swipe or arrows to move. */
import { useEffect, useState, type CSSProperties } from "react";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";

export default function Lightbox({
  urls,
  index,
  onClose,
  onIndex,
  closeLabel,
}: {
  urls: string[];
  index: number;
  onClose: () => void;
  onIndex: (i: number) => void;
  closeLabel: string;
}) {
  const go = (step: number) => onIndex((index + step + urls.length) % urls.length);
  const [touchX, setTouchX] = useState<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  });

  const btn: CSSProperties = {
    width: 44,
    height: 44,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.12)",
    color: "#fff",
    border: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 flex items-center justify-center"
      style={{ zIndex: 10001, background: "rgba(18, 22, 15, 0.94)" }}
      onClick={onClose}
      onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX == null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        setTouchX(null);
      }}
    >
      <img
        key={urls[index]}
        src={urls[index]}
        alt=""
        className="hero-in"
        style={{ maxWidth: "92vw", maxHeight: "82vh", objectFit: "contain", borderRadius: 12 }}
        onClick={(e) => e.stopPropagation()}
      />
      <button type="button" aria-label={closeLabel} onClick={onClose} className="absolute" style={{ ...btn, top: 18, right: 18 }}>
        <FiX size={20} />
      </button>
      {urls.length > 1 && (
        <div className="absolute flex items-center gap-4" style={{ bottom: 28 }} onClick={(e) => e.stopPropagation()}>
          <button type="button" aria-label="←" onClick={() => go(-1)} style={btn}>
            <FiChevronLeft size={20} />
          </button>
          <span style={{ fontFamily: "inherit", fontSize: 12, color: "rgba(255,255,255,0.75)", letterSpacing: "0.2em" }}>
            {index + 1} / {urls.length}
          </span>
          <button type="button" aria-label="→" onClick={() => go(1)} style={btn}>
            <FiChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
}

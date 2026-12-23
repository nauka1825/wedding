"use client";
import { useEffect, useRef, useState } from "react";
import { MdMusicNote, MdMusicOff } from "react-icons/md";
import { resolveSongSrc } from "@/lib/wedding-utils";

/** Music toggle used inside template headers. Plays the song named in
 *  `extra5` (if it is one of the bundled songs). Starts immediately when the
 *  browser allows it, otherwise on the guest's first tap on the page. */
export default function Song({ extra5 }: { extra5?: string | null }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const songSrc = resolveSongSrc(extra5, "man");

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
  }, [songSrc]);

  const toggle = () => {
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
        onClick={toggle}
        onPointerDown={(e) => e.stopPropagation()}
        aria-label={playing ? "Музыканы тоқтату" : "Музыканы қосу"}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 0,
          width: "100%",
          height: "100%",
          color: "inherit",
          transition: "color 0.3s ease",
        }}
      >
        {playing ? <MdMusicNote size={22} /> : <MdMusicOff size={22} />}
      </button>

      <audio ref={audioRef} loop key={songSrc} preload="none">
        <source src={songSrc} type="audio/mpeg" />
      </audio>
    </>
  );
}

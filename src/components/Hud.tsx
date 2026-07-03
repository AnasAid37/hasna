import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX, Maximize, Minimize, Share2, RotateCcw, Check } from "lucide-react";
import { CHAPTERS, useExperience, type Chapter } from "../hooks/useExperience";

const LABELS: Record<Chapter, string> = {
  gate: "",
  prologue: "Nhar wa7ed",
  counter: "Lweqt 7ay",
  galaxy: "Constellation",
  oracle: "L'analyse",
  memories: "Fragments",
  solarsystem: "L'3alam",
  future: "2036",
  sky: "Sma dyalek",
  letter: "Lettre",
  finale: "Finale",
};

export default function Hud() {
  const { chapter, goTo, muted, setMuted, volume, setVolume, restart, hudHidden } = useExperience();
  const [fullscreen, setFullscreen] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  if (chapter === "gate") return null;

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  };

  const share = async () => {
    const data = {
      title: "For Hasna — A Story in Starlight",
      text: "Some stories don't begin with words. They begin with a single day.",
      url: window.location.href,
    };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(window.location.href);
        setShared(true);
        setTimeout(() => setShared(false), 1800);
      }
    } catch {
      /* user dismissed the share sheet */
    }
  };

  const chapters = CHAPTERS.filter((c) => c !== "gate");

  return (
    <AnimatePresence>
      {!hudHidden && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none fixed inset-0 z-40"
        >
          {/* Chapter dots */}
          <nav
            aria-label="Chapters"
            className="pointer-events-auto absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-3 sm:bottom-7"
          >
            {chapters.map((c) => (
              <button
                key={c}
                onClick={() => goTo(c)}
                aria-label={LABELS[c]}
                title={LABELS[c]}
                className="group relative flex h-6 w-6 items-center justify-center"
              >
                <span
                  className={`block rounded-full transition-all duration-500 ${
                    c === chapter
                      ? "h-2 w-2 bg-[var(--starlight)] shadow-[0_0_10px_rgba(139,124,246,0.9)]"
                      : "h-1.5 w-1.5 bg-white/25 group-hover:bg-white/60"
                  }`}
                />
              </button>
            ))}
          </nav>

          {/* Controls */}
          <div className="pointer-events-auto absolute right-4 top-4 flex items-center gap-1.5 sm:right-6 sm:top-6">
            <div className="glass flex items-center gap-2 rounded-full px-3 py-2">
              <button onClick={() => setMuted(!muted)} aria-label={muted ? "Unmute" : "Mute"} className="text-white/70 transition hover:text-white">
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Volume"
                className="hidden w-16 sm:block"
              />
            </div>
            <button
              onClick={share}
              aria-label="Share"
              className="glass rounded-full p-2.5 text-white/70 transition hover:text-white"
            >
              {shared ? <Check size={16} className="text-[var(--aurora-teal)]" /> : <Share2 size={16} />}
            </button>
            <button
              onClick={toggleFullscreen}
              aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              className="glass hidden rounded-full p-2.5 text-white/70 transition hover:text-white sm:block"
            >
              {fullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
            </button>
            <button
              onClick={restart}
              aria-label="Restart the journey"
              className="glass rounded-full p-2.5 text-white/70 transition hover:text-white"
            >
              <RotateCcw size={16} />
            </button>
          </div>

          {/* Chapter label */}
          <div className="absolute left-4 top-5 sm:left-6 sm:top-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/35">
              {LABELS[chapter]}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { audio } from "../audio/AudioEngine";
import { useExperience } from "../hooks/useExperience";
import { ChapterShell } from "../components/Ui";

export default function Gate() {
  const { goTo, resumeTarget } = useExperience();
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let value = 0;
    const interval = setInterval(() => {
      value = Math.min(100, value + 3 + Math.random() * 9);
      setProgress(Math.floor(value));
      if (value >= 100) {
        clearInterval(interval);
        setTimeout(() => setReady(true), 400);
      }
    }, 90);
    return () => clearInterval(interval);
  }, []);

  const begin = (target: "prologue" | "resume") => {
    audio.start();
    goTo(target === "resume" && resumeTarget ? resumeTarget : "prologue");
  };

  return (
    <ChapterShell>
  <div className="flex flex-col items-center text-center">
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2 }}
      className="mb-10"
    >
      <div className="pulse-soft mx-auto h-2 w-2 rounded-full bg-[var(--starlight)] shadow-[0_0_20px_rgba(139,124,246,1)]" />
    </motion.div>

    {!ready ? (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-56"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-white/40">
          Preparing something special...
        </p>

        <div className="mt-4 h-px w-full bg-white/10">
          <div
            className="h-px bg-gradient-to-r from-[var(--aurora-violet)] to-[var(--aurora-teal)] transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-3 font-mono text-[10px] text-white/30">
          {progress}%
        </p>
      </motion.div>
    ) : (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2 }}
        className="flex flex-col items-center"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.45em] text-white/40">
          Crafted for one person only
        </p>

        <h1 className="font-display glow-text mt-5 text-4xl text-white sm:text-5xl">
          A Story Written in Starlight
        </h1>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55">
          Ila bghiti... lbes les écouteurs.
          <br />
          Khod wa9tek.
          <br />
          Had l'expérience ma kaynach fiha zerba.
        </p>

        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
          <button
            onClick={() => begin("prologue")}
            className="glass rounded-full px-9 py-3.5 text-sm uppercase tracking-[0.25em] text-white transition-all duration-500 hover:shadow-[0_0_50px_rgba(111,231,221,0.3)]"
          >
            Begin ✦
          </button>

          {resumeTarget && (
            <button
              onClick={() => begin("resume")}
              className="rounded-full px-6 py-3 text-xs uppercase tracking-[0.25em] text-white/45 transition hover:text-white"
            >
              Continue Journey
            </button>
          )}
        </div>
      </motion.div>
    )}
  </div>
</ChapterShell>
  );
}

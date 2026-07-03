import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useExperience } from "../hooks/useExperience";
import { ChapterShell } from "../components/Ui";

const BEATS = [
  { text: "Chi stories ma kaybdawch b lklam...", hold: 4200 },
  { text: "...kaybdaw b nhar wa7ed.", hold: 4200 },
] as const;

export default function Prologue() {
  const { next } = useExperience();
  const [step, setStep] = useState(0); // 0,1 = lines, 2 = date, 3 = zoom out

  useEffect(() => {
    if (step < BEATS.length) {
      const t = setTimeout(() => setStep((s) => s + 1), BEATS[step].hold);
      return () => clearTimeout(t);
    }
    if (step === 2) {
      const t = setTimeout(() => setStep(3), 5200);
      return () => clearTimeout(t);
    }
    if (step === 3) {
      const t = setTimeout(next, 1500);
      return () => clearTimeout(t);
    }
  }, [step, next]);

  return (
    <ChapterShell>
      <div className="relative flex h-full w-full items-center justify-center text-center">
        <AnimatePresence mode="wait">
          {step < BEATS.length && (
            <motion.p
              key={step}
              initial={{ opacity: 0, filter: "blur(8px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(8px)" }}
              transition={{ duration: 1.8, ease: "easeOut" }}
              className="font-display max-w-2xl text-2xl leading-relaxed text-white/85 sm:text-4xl"
            >
              {BEATS[step].text}
            </motion.p>
          )}

          {step >= 2 && (
            <motion.div
              key="date"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{
                opacity: 1,
                scale: step === 3 ? 8 : 1,
                filter: step === 3 ? "blur(14px)" : "blur(0px)",
              }}
              transition={{ duration: step === 3 ? 1.6 : 2.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <motion.span
                animate={{
                  textShadow: [
                    "0 0 20px rgba(139,124,246,0.3), 0 0 60px rgba(111,231,221,0.1)",
                    "0 0 45px rgba(139,124,246,0.85), 0 0 120px rgba(111,231,221,0.45)",
                  ],
                }}
                transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
                className="font-display text-5xl tracking-[0.12em] text-white sm:text-7xl"
              >
                16 · 04 · 2003
              </motion.span>
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: step === 3 ? 0 : 0.45 }}
                transition={{ delay: 1.4, duration: 1.5 }}
                className="mt-6 font-mono text-[10px] uppercase tracking-[0.5em] text-white"
              >
                Nhar li bdat fih l’histoire
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {step < 3 && (
          <button
            onClick={next}
            className="absolute bottom-16 right-2 font-mono text-[10px] uppercase tracking-[0.3em] text-white/25 transition hover:text-white/60 sm:bottom-20"
          >
            Skip →
          </button>
        )}
      </div>
    </ChapterShell>
  );
}

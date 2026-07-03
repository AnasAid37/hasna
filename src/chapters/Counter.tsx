import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BIRTH_DATE, elapsedSince, type Elapsed } from "../lib/time";
import { useExperience } from "../hooks/useExperience";
import { ChapterShell, ContinueButton } from "../components/Ui";

function AnimatedNumber({ value }: { value: number }) {
  const text = String(value).padStart(2, "0");
  return (
    <span className="inline-flex overflow-hidden">
      {text.split("").map((digit, i) => (
        <span key={i} className="relative inline-block h-[1.15em] w-[0.62em] text-center">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={digit + i}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

const UNITS: { key: keyof Elapsed; label: string }[] = [
  { key: "years", label: "years" },
  { key: "months", label: "months" },
  { key: "days", label: "days" },
  { key: "hours", label: "hours" },
  { key: "minutes", label: "minutes" },
  { key: "seconds", label: "seconds" },
];

export default function Counter() {
  const { next } = useExperience();
  const [elapsed, setElapsed] = useState<Elapsed>(() => elapsedSince(BIRTH_DATE));

  useEffect(() => {
    const interval = setInterval(() => setElapsed(elapsedSince(BIRTH_DATE)), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <ChapterShell>
      <div className="flex flex-col items-center text-center">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ duration: 1.5 }}
          className="font-mono text-[10px] uppercase tracking-[0.45em] text-white"
        >
          Lweqt kan kayt7seb men dak nhar
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 1.2 }}
          className="font-display glow-text mt-4 text-3xl text-white sm:text-4xl"
        >
          Kol seconde dyalek, 7etta l daba
        </motion.h2>

        <div className="mt-12 grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
          {UNITS.map((unit, i) => (
            <motion.div
              key={unit.key}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="glass flex w-24 flex-col items-center rounded-2xl px-2 py-5 sm:w-28"
            >
              <span className="font-display text-3xl text-white sm:text-4xl">
                <AnimatedNumber value={elapsed[unit.key]} />
              </span>
              <span className="mt-2 font-mono text-[9px] uppercase tracking-[0.3em] text-white/40">
                {unit.label}
              </span>
            </motion.div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.55 }}
          transition={{ delay: 2, duration: 1.5 }}
          className="mt-10 max-w-md text-sm leading-relaxed text-white"
        >
          23 sna, w l3edd ma 7bess ta merra.
          <br />
          Kol raqm lfoq mazal kayt7arrek — b7alek nti.
        </motion.p>

        <ContinueButton onClick={next} delay={2.6} />
      </div>
    </ChapterShell>
  );
}

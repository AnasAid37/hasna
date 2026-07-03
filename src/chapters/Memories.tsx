import { motion } from "framer-motion";
import { useExperience } from "../hooks/useExperience";
import { ChapterShell, ContinueButton } from "../components/Ui";

const FRAGMENTS = [
  {
    title: "Observation 01",
    text: "Katkhelli lhadra l3adiya twelli ahsan ghir b wjoudha.",
  },
  {
    title: "Observation 02",
    text: "Fiha wa7ed lhdou2 li kayrte7 lih lbal bla ma t7ess.",
  },
  {
    title: "Observation 03",
    text: "Kat3ref tsm3 qbl ma thder... w hadi sifa ma katl9ahach kol nhar.",
  },
  {
    title: "Observation 04",
    text: "Ba3d d7kat kayb9aw m3ak, machi hit kano kbar... walakin hit kano sadi9in.",
  },
  {
    title: "Observation 05",
    text: "Katdir lkhir b tabi3tha... bla ma ttsenna chi 7aja f lmo9abil.",
  },
  {
    title: "Observation 06",
    text: "Mazal bzaf dyal l2ayam zwina kaytsennawha... w hadchi ghir lbidaya.",
  },
];

export default function Memories() {
  const { next } = useExperience();

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <ChapterShell>
      <div className="flex h-full w-full max-w-5xl flex-col items-center justify-center overflow-y-auto py-20">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.45 }}
          transition={{ duration: 1.4 }}
          className="font-mono text-[10px] uppercase tracking-[0.45em] text-white"
        >
          AI Observation Log
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 1.2 }}
          className="font-display glow-text mt-4 text-center text-3xl text-white sm:text-4xl"
        >
          Some things are impossible to measure.
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.65 }}
          transition={{ delay: 0.8, duration: 1.2 }}
          className="mt-4 max-w-xl text-center text-sm leading-relaxed text-white/55"
        >
          Ma hadich statistics...
          <br />
          Ghir observations ma tqdr ta AI ttfadaha.
        </motion.p>

        <div className="mt-10 grid w-full grid-cols-1 gap-4 px-2 sm:grid-cols-2 lg:grid-cols-3">
          {FRAGMENTS.map((fragment, i) => (
            <motion.article
              key={fragment.title}
              initial={{ opacity: 0, y: 40, rotateX: 8 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{
                delay: 0.6 + i * 0.18,
                duration: 1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="glass group relative rounded-2xl p-6 transition-all duration-700 hover:border-white/25 hover:shadow-[0_0_50px_rgba(139,124,246,0.25)]"
              style={
                reduced
                  ? undefined
                  : {
                      animation: `float-${i % 3} ${
                        7 + (i % 3)
                      }s ease-in-out infinite alternate`,
                    }
              }
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.35em] text-[var(--aurora-teal)]/70">
                {fragment.title}
              </span>

              <p className="mt-3 text-[15px] leading-relaxed text-white/80">
                {fragment.text}
              </p>

              <span
                aria-hidden="true"
                className="absolute right-5 top-5 h-1 w-1 rounded-full bg-white/40 shadow-[0_0_8px_rgba(255,255,255,0.8)] transition-all duration-700 group-hover:shadow-[0_0_16px_rgba(111,231,221,1)]"
              />
            </motion.article>
          ))}
        </div>

        <style>{`
          @keyframes float-0 {
            from { transform: translateY(0); }
            to { transform: translateY(-8px); }
          }

          @keyframes float-1 {
            from { transform: translateY(-5px); }
            to { transform: translateY(6px); }
          }

          @keyframes float-2 {
            from { transform: translateY(4px); }
            to { transform: translateY(-6px); }
          }
        `}</style>

        <ContinueButton onClick={next} delay={2.4} />
      </div>
    </ChapterShell>
  );
}
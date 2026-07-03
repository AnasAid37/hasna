import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useTypewriter } from "../hooks/useTypewriter";
import { useExperience } from "../hooks/useExperience";
import { ChapterShell, ContinueButton } from "../components/Ui";

const SCAN_LINES = [
  "> kanbda l'analyse...",
  "> kanjme3 23 sana mn lwa9t...",
  "> kan9ra l2atar li khllaw l2ayam...",
  "> kan9alleb 3la lkhir... tl9inah.",
  "> kan9alleb 3la sber... tl9inah.",
  "> kan9alleb 3la lhdou2... tl9inah.",
  "> kan9alleb 3la tbessima katsahhel l2omor... tl9inaha.",
  "> kan9aren m3a bzaaf dyal lprofiles...",
  "> ma tl9ina ta wa7ed kaychbah liha.",
  "> l'analyse salat.",
  "> natija: chakhs momayaz.",
  "> lism: HASNA",
  "> mola7ada: ba3d nass ma kayt3awdouch.",
];

export default function Oracle() {
  const { next } = useExperience();
  const { done, current, finished } = useTypewriter(
    SCAN_LINES,
    26,
    520
  );

  return (
    <ChapterShell>
      <div className="flex w-full max-w-2xl flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="glass relative w-full overflow-hidden rounded-2xl p-6 sm:p-8"
        >
          {/* Scanning beam */}
          <motion.div
            aria-hidden="true"
            initial={{ top: "-10%" }}
            animate={{ top: "110%" }}
            transition={{
              duration: 3.4,
              repeat: Infinity,
              ease: "linear",
            }}
            className="pointer-events-none absolute left-0 h-10 w-full bg-gradient-to-b from-transparent via-[rgba(111,231,221,0.08)] to-transparent"
          />

          <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(139,124,246,0.15)]">
              <Sparkles
                size={14}
                className="text-[var(--aurora-violet)]"
              />
            </span>

            <div>
              <p className="font-mono text-xs text-white/80">
                ORACLE · l'analyse dyal lchakhsiya
              </p>

              <p className="font-mono text-[10px] text-white/35">
                lhadaf: chakhs wa7ed bark
              </p>
            </div>

            <span className="pulse-soft ml-auto h-1.5 w-1.5 rounded-full bg-[var(--aurora-teal)]" />
          </div>

          <div className="min-h-[280px] font-mono text-[13px] leading-7 text-white/75 sm:text-sm">
            {done.map((line, i) => (
              <p
                key={i}
                className={
                  line.includes("natija") || line.includes("HASNA")
                    ? "text-[var(--aurora-teal)]"
                    : ""
                }
              >
                {line}
              </p>
            ))}

            {current && (
              <p>
                {current}
                <span className="pulse-soft ml-0.5 inline-block h-4 w-[7px] translate-y-0.5 bg-[var(--aurora-teal)]" />
              </p>
            )}
          </div>

          {finished && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.6 }}
              className="mt-5 border-t border-white/10 pt-5 text-center text-sm italic leading-relaxed text-white/60"
            >
              L'ordinateur y9der y7seb...
              <br />
              y9der y9aren...
              <br />
              walakin kaynin 7wayj
              <br />
              ma kay9darch y9isshom.
            </motion.p>
          )}
        </motion.div>

        {finished && (
          <ContinueButton
            onClick={next}
            delay={1.4}
          />
        )}
      </div>
    </ChapterShell>
  );
}
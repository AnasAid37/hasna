import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTypewriter } from "../hooks/useTypewriter";
import { useExperience } from "../hooks/useExperience";
import { ChapterShell, ContinueButton } from "../components/Ui";

const LETTER = [
  "Hasna,",
  "",
  "23 3am... w ma bghitch nktfi b \"Happy Birthday\" w safi.",
  "",
  "bs7 t3attelt chwiya... walakin kaynin chi l7wayj ma kaystahloch ttsra3.",
  "Bghit ndir lik haja tb9a, machi ghir message kat9rayh w tnsayh.",
  "",
  "Ntmenna had l3am yjib lik fer7a katji men ghir ma ttsennayha,",
  "najah yfr7ek, se77a ma tfar9ekch,",
  "w ayam zwina katkhellik dima tbtasmi.",
  "",
  "W ntmenna kol 7olm katkhmmi fih y9arrbek meno had l3am aktar men ay wa9t fat.",
  "",
  "Choukran 7it konti dima mn nass li kay3tiw l2ayam lbasata dyalhom chi ma3na.",
  "W choukran 7it kayn nass b7alek kaykhelliw denya chwiya a7san bla ma y7ssou.",
  "",
  "Had lpage ma ttsna3atch f nhar wa7ed...",
  "Ttsna3at bchwiya bchwiya, 7it b3d l7wayj kaystahelou lwa9t.",
  "",
  "Happy 23rd Birthday, Hasna.",
  "Ntmenna had sana tkoun ahsan mn li fat,",
  "w tkoun m3amra b kol ma kayfr7 9lbek.",
  "",
  "Take care... and keep smiling. ✨",
  "",
  "— A friend",
];

export default function Envelope() {
  const { next } = useExperience();
  const [opened, setOpened] = useState(false);
  const { done, current, finished } = useTypewriter(LETTER, 24, 420, opened);

  return (
    <ChapterShell>
      <div className="flex w-full max-w-xl flex-col items-center">
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.div
              key="envelope"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40, scale: 0.9 }}
              transition={{ duration: 1 }}
              className="flex flex-col items-center"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.45em] text-white/40">
                Bqat 7aja we7da
              </p>

              <motion.button
                onClick={() => setOpened(true)}
                whileHover={{ scale: 1.04, y: -4 }}
                whileTap={{ scale: 0.98 }}
                aria-label="Open the letter"
                className="mt-10 focus-visible:outline-none"
              >
                <motion.svg
                  width="220"
                  height="150"
                  viewBox="0 0 220 150"
                  animate={{ y: [0, -7, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="drop-shadow-[0_0_35px_rgba(139,124,246,0.4)]"
                >
                  <rect x="10" y="35" width="200" height="105" rx="8" fill="rgba(234,242,255,0.07)" stroke="rgba(234,242,255,0.3)" />
                  <path d="M10 43 L110 105 L210 43" fill="none" stroke="rgba(234,242,255,0.35)" strokeWidth="1.5" />
                  <path d="M10 40 L110 10 L210 40 L110 100 Z" fill="rgba(139,124,246,0.12)" stroke="rgba(234,242,255,0.35)" strokeWidth="1.5" />
                  <circle cx="110" cy="72" r="9" fill="rgba(240,199,120,0.85)">
                    <animate attributeName="opacity" values="0.6;1;0.6" dur="2.4s" repeatCount="indefinite" />
                  </circle>
                  <text x="110" y="76" textAnchor="middle" fontSize="9" fill="#04060e" fontFamily="serif">23</text>
                </motion.svg>
              </motion.button>

              <p className="pulse-soft mt-8 text-sm text-white/50">Cliqui bach t7elli</p>
            </motion.div>
          ) : (
            <motion.div
              key="letter"
              initial={{ opacity: 0, y: 60, rotateX: 12 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
              className="glass w-full rounded-2xl p-7 sm:p-9"
              style={{ background: "rgba(234,242,255,0.05)" }}
            >
              <div className="max-h-[58vh] overflow-y-auto pr-2 text-[14px] leading-7 text-white/80 sm:text-[15px]">
                {done.map((line, i) => (
                  <p key={i} className={line === "Hasna," || line === "— a friend" ? "font-display text-lg text-white" : ""}>
                    {line || "\u00A0"}
                  </p>
                ))}
                {current && (
                  <p>
                    {current}
                    <span className="pulse-soft ml-0.5 inline-block h-4 w-[6px] translate-y-0.5 bg-white/70" />
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {finished && <ContinueButton onClick={next} label="Bqa chi 7aja" delay={1.2} />}
      </div>
    </ChapterShell>
  );
}

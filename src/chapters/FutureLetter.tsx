import { motion } from "framer-motion";
import { useTypewriter } from "../hooks/useTypewriter";
import { useExperience } from "../hooks/useExperience";
import { ChapterShell, ContinueButton } from "../components/Ui";

const TRANSMISSION = [
  "── incoming transmission ──",
  "origin: 2036 · signal integrity: 100%",
  "",
  "Salam, Hasna.",
  "",
  "Kanb3at lik had risala men 2036.",
  "Ma nqdrch ngoul lik kolchi... hit ila drt hakka, nfsed l9issa. 😄",
  "",
  "Walakin nqdr n9ollik wa7ed l7aja:",
  "Rah dakchi li kayban lik s3ib lyoum, ma ghayb9ach haka dima.",
  "Kol marra katgol blli ma kaynach l7ell... katktachfi mn b3d belli kan ghir khassek tchofi l2omor mn zawya okhra.",
  "",
  "W ma t9ssich 3la rask bzaf.",
  "Rah nti qwiya kter mn ma kattsawri.",
  "W kol khotwa katkhodhiha lyoum, ghadi t3rfi l9ima dyalha mn b3d.",
  "",
  ".......bghit nwasik b haja wa7da...",
  "3ichi kol nhar, d7ki kter, jarrbi kter, w ma tkhallish lkhof ywa9fk.",
  "",
  "F 2036, ghadi tkouni fakhora b bzaf dyal l7wayj li mazal ma t3rfihomch daba.",
  "",
  "Donc... khalli 23 tkon sana zwina.",
  "Rah l2jmal mazal jay.",
  "",
  "── end of transmission ──",
];

export default function FutureLetter() {
  const { next } = useExperience();
  const { done, current, finished } = useTypewriter(TRANSMISSION, 22, 380);

  return (
    <ChapterShell>
      <div className="flex w-full max-w-2xl flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2 }}
          className="glass w-full rounded-2xl p-6 sm:p-8"
        >
          <div className="mb-5 flex items-center gap-2 border-b border-white/10 pb-4">
            <span className="h-2.5 w-2.5 rounded-full bg-[rgba(240,120,120,0.6)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[rgba(240,199,120,0.6)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[rgba(120,240,170,0.6)]" />
            <p className="ml-3 font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">
              tightbeam · temporal relay
            </p>
          </div>

          <div className="max-h-[52vh] min-h-[300px] overflow-y-auto pr-2 font-mono text-[13px] leading-7 text-white/75 sm:text-sm">
            {done.map((line, i) => (
              <p key={i} className={line.startsWith("──") ? "text-[var(--aurora-violet)]/80" : ""}>
                {line || "\u00A0"}
              </p>
            ))}
            {current && (
              <p>
                {current}
                <span className="pulse-soft ml-0.5 inline-block h-4 w-[7px] translate-y-0.5 bg-white/70" />
              </p>
            )}
          </div>
        </motion.div>

        {finished && <ContinueButton onClick={next} delay={1} />}
      </div>
    </ChapterShell>
  );
}

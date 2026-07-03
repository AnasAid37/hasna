import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export function ChapterShell({ children }: { children: ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, scale: 1.04, filter: "blur(10px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.97, filter: "blur(10px)" }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 flex items-center justify-center overflow-hidden px-6"
    >
      {children}
    </motion.section>
  );
}

export function ContinueButton({
  onClick,
  label = "Kammli",
  delay = 0,
}: {
  onClick: () => void;
  label?: string;
  delay?: number;
}) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 1 }}
      onClick={onClick}
      className="glass group mt-10 inline-flex items-center gap-3 rounded-full px-7 py-3 text-sm tracking-[0.2em] uppercase text-white/80 transition-all duration-500 hover:border-white/30 hover:text-white hover:shadow-[0_0_40px_rgba(139,124,246,0.35)]"
    >
      {label}
      <ArrowRight size={15} className="transition-transform duration-500 group-hover:translate-x-1" />
    </motion.button>
  );
}

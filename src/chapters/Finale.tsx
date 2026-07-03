import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Wind, Orbit, RotateCcw } from "lucide-react";
import { audio } from "../audio/AudioEngine";
import { useExperience } from "../hooks/useExperience";
import { ChapterShell } from "../components/Ui";

type Ending = "burst" | "spiral" | "rain";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  shape: "dot" | "confetti";
  spin: number;
  angle: number;
}

const GOLD = ["#f0c778", "#ffe3a3", "#fff6df", "#d9a656"];
const AURORA = ["#6fe7dd", "#8b7cf6", "#4f7cff", "#eaf2ff"];

export default function Finale() {
  const { restart } = useExperience();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const [showText, setShowText] = useState(false);

  const spawn = (ending: Ending) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const particles = particlesRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = reduced ? 80 : 260;

    for (let i = 0; i < count; i++) {
      const isConfetti = Math.random() < 0.3;
      const palette = ending === "rain" ? AURORA : GOLD;
      const base: Particle = {
        x: w / 2,
        y: h / 2,
        vx: 0,
        vy: 0,
        life: 1,
        maxLife: 3 + Math.random() * 3,
        size: isConfetti ? 3 + Math.random() * 4 : 1 + Math.random() * 2.6,
        color: palette[Math.floor(Math.random() * palette.length)],
        shape: isConfetti ? "confetti" : "dot",
        spin: (Math.random() - 0.5) * 0.2,
        angle: Math.random() * Math.PI * 2,
      };
      if (ending === "burst") {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.6 + Math.pow(Math.random(), 2) * 4.2;
        base.vx = Math.cos(angle) * speed;
        base.vy = Math.sin(angle) * speed;
      } else if (ending === "spiral") {
        const angle = (i / count) * Math.PI * 8;
        const speed = 0.8 + (i / count) * 3;
        base.vx = Math.cos(angle) * speed;
        base.vy = Math.sin(angle) * speed;
      } else {
        base.x = Math.random() * w;
        base.y = -20 - Math.random() * h * 0.5;
        base.vx = (Math.random() - 0.5) * 0.5;
        base.vy = 0.6 + Math.random() * 1.4;
      }
      particles.push(base);
    }
    if (particles.length > 1400) particles.splice(0, particles.length - 1400);
  };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio, 2);
    let raf = 0;

    const resize = () => {
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const opening = setTimeout(() => spawn("burst"), 600);
    const secondWave = setTimeout(() => spawn("rain"), 1800);
    const reveal = setTimeout(() => setShowText(true), 2400);

    const draw = () => {
      raf = requestAnimationFrame(draw);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const particles = particlesRef.current;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        // Slow motion: gentle drag, feather-light gravity
        p.vx *= 0.988;
        p.vy = p.vy * 0.988 + 0.012;
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
        p.life -= 1 / (p.maxLife * 60);

        if (p.life <= 0 || p.y > h + 30) {
          particles.splice(i, 1);
          continue;
        }

        const alpha = Math.min(1, p.life * 2);
        if (p.shape === "confetti") {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.globalAlpha = alpha * 0.9;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          ctx.restore();
          ctx.globalAlpha = 1;
        } else {
          ctx.globalAlpha = alpha;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 12;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
        }
      }
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(opening);
      clearTimeout(secondWave);
      clearTimeout(reveal);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const encore = (ending: Ending) => {
    spawn(ending);
    audio.climax();
  };

  return (
    <ChapterShell>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

      <div className="relative z-10 flex flex-col items-center text-center">
        {showText && (
          <>
            <motion.p
              initial={{ opacity: 0, letterSpacing: "0.2em" }}
              animate={{ opacity: 0.6, letterSpacing: "0.6em" }}
              transition={{ duration: 2.4 }}
              className="font-mono text-[11px] uppercase text-white"
            >
              Happy Birthday
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, scale: 0.9, filter: "blur(12px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ delay: 0.5, duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
              className="font-display glow-gold mt-5 text-6xl text-[var(--gold)] sm:text-8xl"
            >
              Hasna
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4, duration: 1.4 }}
              className="font-display mt-5 text-2xl text-white/85 sm:text-3xl"
            >
              23 sna · 3qbal l 100 ✨
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.6, duration: 1.4 }}
              className="mt-12 flex flex-wrap items-center justify-center gap-2.5"
            >
              <button onClick={() => encore("burst")} className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-white/70 transition hover:text-white hover:shadow-[0_0_30px_rgba(240,199,120,0.35)]">
                <Sparkles size={13} /> Golden burst
              </button>
              <button onClick={() => encore("spiral")} className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-white/70 transition hover:text-white hover:shadow-[0_0_30px_rgba(139,124,246,0.35)]">
                <Orbit size={13} /> Star spiral
              </button>
              <button onClick={() => encore("rain")} className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-white/70 transition hover:text-white hover:shadow-[0_0_30px_rgba(111,231,221,0.35)]">
                <Wind size={13} /> Aurora rain
              </button>
            </motion.div>

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ delay: 3.4, duration: 1.4 }}
              onClick={restart}
              className="mt-8 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-white transition hover:opacity-100"
            >
              <RotateCcw size={11} /> 3awdi r7la men lewwel
            </motion.button>
          </>
        )}
      </div>
    </ChapterShell>
  );
}

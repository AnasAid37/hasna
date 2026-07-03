import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Eraser } from "lucide-react";
import { useExperience } from "../hooks/useExperience";
import { ChapterShell, ContinueButton } from "../components/Ui";

interface TrailStar {
  x: number;
  y: number;
  life: number;
  size: number;
  hue: number;
}

interface PlacedStar {
  x: number;
  y: number;
  born: number;
}

export default function Sky() {
  const { next } = useExperience();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const placedRef = useRef<PlacedStar[]>([]);
  const [placedCount, setPlacedCount] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const trail: TrailStar[] = [];
    let raf = 0;

    const resize = () => {
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let lastSpawn = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastSpawn < 22) return; // throttle for smooth 60fps
      lastSpawn = now;
      const rect = canvas.getBoundingClientRect();
      trail.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        life: 1,
        size: 1 + Math.random() * 2.2,
        hue: 220 + Math.random() * 60,
      });
      if (trail.length > 90) trail.shift();
    };

    const onClick = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button")) return;
      const rect = canvas.getBoundingClientRect();
      placedRef.current.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        born: performance.now(),
      });
      setPlacedCount(placedRef.current.length);
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onClick);

    const draw = () => {
      raf = requestAnimationFrame(draw);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const now = performance.now();

      // Constellation lines between consecutively placed stars
      const placed = placedRef.current;
      if (placed.length > 1) {
        ctx.lineWidth = 1;
        for (let i = 1; i < placed.length; i++) {
          const a = placed[i - 1];
          const b = placed[i];
          const reveal = Math.min(1, (now - b.born) / 700);
          ctx.strokeStyle = `rgba(150, 165, 255, ${0.35 * reveal})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(a.x + (b.x - a.x) * reveal, a.y + (b.y - a.y) * reveal);
          ctx.stroke();
        }
      }

      // Placed stars
      for (const star of placed) {
        const age = (now - star.born) / 1000;
        const pop = Math.min(1, age / 0.4);
        const twinkle = 0.8 + 0.2 * Math.sin(now / 400 + star.x);
        const radius = 2.6 * pop * twinkle;
        const gradient = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, radius * 6);
        gradient.addColorStop(0, "rgba(255,255,255,0.95)");
        gradient.addColorStop(0.3, "rgba(190,200,255,0.5)");
        gradient.addColorStop(1, "rgba(120,130,255,0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(star.x, star.y, radius * 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pointer trail
      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        p.life -= 0.014;
        p.y -= 0.15;
        if (p.life <= 0) {
          trail.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `hsla(${p.hue}, 90%, 80%, ${p.life * 0.8})`;
        ctx.shadowColor = `hsla(${p.hue}, 90%, 75%, ${p.life})`;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onClick);
    };
  }, []);

  const clear = () => {
    placedRef.current = [];
    setPlacedCount(0);
  };

  return (
    <ChapterShell>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" style={{ touchAction: "none" }} />

      <div className="pointer-events-none relative z-10 flex h-full w-full flex-col items-center justify-between py-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4 }}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.45em] text-white/40">
            Nowbtek
          </p>
          <h2 className="font-display glow-text mt-4 text-3xl text-white sm:text-4xl">
            Had sma wellat dyalek
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/50">
            7erki bach tzre3i ghbar njoum. Cliqui fin ma bghiti bach tzidi njma —
            7etti chi chwiya, w chofi kifach kaytlaqaw.
          </p>
        </motion.div>

        <div className="pointer-events-auto flex flex-col items-center gap-3">
          {placedCount > 0 && (
            <button
              onClick={clear}
              className="glass inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs uppercase tracking-[0.2em] text-white/60 transition hover:text-white"
            >
              <Eraser size={13} /> Msse7i sma
            </button>
          )}
          <ContinueButton onClick={next} label="Zidi qoddam" delay={2} />
        </div>
      </div>
    </ChapterShell>
  );
}

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { AnimatePresence, motion } from "framer-motion";
import { buildNameConstellation, YEARS } from "../lib/constellation";
import { useExperience } from "../hooks/useExperience";
import { ChapterShell, ContinueButton } from "../components/Ui";

type Phase = "intro" | "years" | "forming" | "done";

function makeGlowTexture(): THREE.Texture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.25, "rgba(210,220,255,0.85)");
  gradient.addColorStop(0.6, "rgba(150,140,255,0.25)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export default function Galaxy() {
  const { next } = useExperience();
  const mountRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [currentYear, setCurrentYear] = useState<number | null>(null);
  const phaseRef = useRef<Phase>("intro");
  const litRef = useRef(0);
  const formStartRef = useRef(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, mount.clientWidth / mount.clientHeight, 0.1, 200);
    camera.position.set(0, 0, 16);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const { points, segments } = buildNameConstellation();
    const starCount = points.length;

    const fitScale = () => {
      const visibleWidth = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(27.5)) * camera.aspect;
      return Math.min(1, (visibleWidth * 0.82) / 15.8);
    };
    let scale = fitScale();

    // Scattered start positions and constellation targets
    const scattered: THREE.Vector3[] = [];
    const targets: THREE.Vector3[] = [];
    for (let i = 0; i < starCount; i++) {
      scattered.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 22,
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 8,
        ),
      );
      targets.push(new THREE.Vector3(points[i][0] * scale, points[i][1] * scale, (Math.random() - 0.5) * 0.6));
    }

    const glow = makeGlowTexture();
    const group = new THREE.Group();
    scene.add(group);

    const sprites: THREE.Sprite[] = [];
    for (let i = 0; i < starCount; i++) {
      const material = new THREE.SpriteMaterial({
        map: glow,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color: i < YEARS.length ? 0xdfe8ff : 0xbfe9e2,
      });
      const sprite = new THREE.Sprite(material);
      sprite.position.copy(scattered[i]);
      sprite.scale.setScalar(0.001);
      group.add(sprite);
      sprites.push(sprite);
    }

    // Constellation lines (revealed segment by segment via vertex colors)
    const linePositions = new Float32Array(segments.length * 6);
    const lineColors = new Float32Array(segments.length * 6);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
    lineGeometry.setAttribute("color", new THREE.BufferAttribute(lineColors, 3));
    const lineMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    group.add(lines);

    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      scale = fitScale();
      for (let i = 0; i < starCount; i++) {
        targets[i].set(points[i][0] * scale, points[i][1] * scale, targets[i].z);
      }
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    const appearTimes = new Array<number>(starCount).fill(-1);
    let raf = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const currentPhase = phaseRef.current;

      // Star ignition
      for (let i = 0; i < litRef.current && i < starCount; i++) {
        if (appearTimes[i] < 0) appearTimes[i] = t;
        const age = t - appearTimes[i];
        const grow = Math.min(1, age / 0.8);
        const eased = 1 - Math.pow(1 - grow, 3);
        const twinkle = 0.85 + 0.15 * Math.sin(t * 2.2 + i * 1.7);
        const spriteFit = Math.max(0.5, scale);
        const baseScale = (i < YEARS.length ? 0.75 : 0.5) * spriteFit;
        sprites[i].scale.setScalar(baseScale * eased * twinkle);
        (sprites[i].material as THREE.SpriteMaterial).opacity = eased * 0.95;
      }

      // Constellation formation
      if (currentPhase === "forming" || currentPhase === "done") {
        const progress = Math.min(1, (t - formStartRef.current) / 4.5);
        const eased = 1 - Math.pow(1 - progress, 4);
        for (let i = 0; i < starCount; i++) {
          sprites[i].position.lerpVectors(scattered[i], targets[i], eased);
        }

        // Reveal lines one after another once stars are mostly in place
        const lineProgress = Math.max(0, (t - formStartRef.current - 3.6) / 4);
        for (let s = 0; s < segments.length; s++) {
          const [a, b] = segments[s];
          linePositions.set(sprites[a].position.toArray(), s * 6);
          linePositions.set(sprites[b].position.toArray(), s * 6 + 3);
          const reveal = THREE.MathUtils.clamp(lineProgress * segments.length - s, 0, 1);
          const brightness = reveal * 0.5;
          for (let v = 0; v < 2; v++) {
            lineColors[s * 6 + v * 3] = 0.55 * brightness;
            lineColors[s * 6 + v * 3 + 1] = 0.55 * brightness;
            lineColors[s * 6 + v * 3 + 2] = brightness;
          }
        }
        lineGeometry.attributes.position.needsUpdate = true;
        lineGeometry.attributes.color.needsUpdate = true;

        if (progress >= 1 && lineProgress >= 1.2 && phaseRef.current === "forming") {
          phaseRef.current = "done";
          setPhase("done");
        }
      }

      // Cinematic camera drift
      const orbit = currentPhase === "forming" || currentPhase === "done" ? 0.14 : 0.05;
      camera.position.x = Math.sin(t * 0.12) * 16 * orbit;
      camera.position.y = Math.sin(t * 0.09) * 5 * orbit;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      lineGeometry.dispose();
      lineMaterial.dispose();
      glow.dispose();
      sprites.forEach((s) => (s.material as THREE.Material).dispose());
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  const startYears = () => {
    setPhase("years");
    phaseRef.current = "years";
    let i = 0;
    const step = () => {
      if (i < YEARS.length) {
        litRef.current = i + 1;
        setCurrentYear(YEARS[i]);
        i++;
        setTimeout(step, i < 4 ? 700 : 320);
      } else {
        litRef.current = 26; // two quiet companion stars join for the formation
        setCurrentYear(null);
        setTimeout(() => {
          formStartRef.current = performance.now() / 1000;
          // Sync with the three.js clock: reset by reading elapsed via a marker
          setPhase("forming");
          phaseRef.current = "forming";
          formStartRef.current = formClockRef.current;
        }, 900);
      }
    };
    step();
  };

  // Keep a mirror of the three.js clock time for phase timing
  const formClockRef = useRef(0);
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      formClockRef.current = (performance.now() - start) / 1000;
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <ChapterShell>
  <div ref={mountRef} className="absolute inset-0" aria-hidden="true" />

  <div className="pointer-events-none relative z-10 flex h-full w-full flex-col items-center justify-between py-24 text-center">
    <AnimatePresence mode="wait">
      {phase === "intro" && (
        <motion.div
          key="intro"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          className="pointer-events-auto mt-10 flex flex-col items-center"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.45em] text-white/40">
            Chapter 04
          </p>

          <h2 className="font-display glow-text mt-4 max-w-xl text-3xl text-white sm:text-4xl">
            Ma kol sana katdouz...
            <br />
            ba3d snin kaywliw njoum.
          </h2>

          <ContinueButton
            onClick={startYears}
            label="Khalli lnjoum tbdaw ✦"
            delay={0.6}
          />
        </motion.div>
      )}

      {phase === "years" && currentYear && (
        <motion.div
          key={currentYear}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-10 flex flex-col items-center"
        >
          <span className="font-display glow-text text-6xl text-white sm:text-7xl">
            {currentYear}
          </span>

          <p className="mt-4 text-sm tracking-[0.25em] uppercase text-white/45">
            {currentYear === 2003 && "The beginning"}
            {currentYear > 2003 && currentYear <= 2008 && "More smiles"}
            {currentYear > 2008 && currentYear <= 2014 && "More memories"}
            {currentYear > 2014 && currentYear <= 2020 && "More dreams"}
            {currentYear > 2020 && currentYear < 2026 && "More strength"}
            {currentYear === 2026 && "23 Years Later"}
          </p>
        </motion.div>
      )}

      {phase === "done" && (
        <motion.div
          key="done"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2 }}
          className="pointer-events-auto mt-6 flex flex-col items-center"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.5em] text-white/45">
            23 NJMA
          </p>

          <p className="font-display mt-3 max-w-lg text-xl leading-relaxed text-white/80">
            Kol njma kant katzid daw...
            <br />
            w kol daw kan kay9arrabna mn smiya wa7da.
          </p>
        </motion.div>
      )}
    </AnimatePresence>

    <div className="pointer-events-auto">
      {phase === "done" && (
        <ContinueButton onClick={next} delay={1.2} />
      )}
    </div>
  </div>
</ChapterShell>
  );
}

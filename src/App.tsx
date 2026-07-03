import { lazy, Suspense } from "react";
import { AnimatePresence } from "framer-motion";
import Starfield from "./components/Starfield";
import Cursor from "./components/Cursor";
import Hud from "./components/Hud";
import Gate from "./chapters/Gate";
import Prologue from "./chapters/Prologue";
import { useExperience, type Chapter } from "./hooks/useExperience";
import type { ComponentType } from "react";

const Counter = lazy(() => import("./chapters/Counter"));
const Galaxy = lazy(() => import("./chapters/Galaxy"));
const Oracle = lazy(() => import("./chapters/Oracle"));
const Memories = lazy(() => import("./chapters/Memories"));
const SolarSystem = lazy(() => import("./chapters/SolarSystem"));
const FutureLetter = lazy(() => import("./chapters/FutureLetter"));
const Sky = lazy(() => import("./chapters/Sky"));
const Envelope = lazy(() => import("./chapters/Envelope"));
const Finale = lazy(() => import("./chapters/Finale"));

const SCENES: Record<Chapter, ComponentType> = {
  gate: Gate,
  prologue: Prologue,
  counter: Counter,
  galaxy: Galaxy,
  oracle: Oracle,
  memories: Memories,
  solarsystem: SolarSystem,
  future: FutureLetter,
  sky: Sky,
  letter: Envelope,
  finale: Finale,
};

export default function App() {
  const { chapter } = useExperience();
  const Scene = SCENES[chapter];

  return (
    <main className="relative h-full w-full">
      <Starfield />
      <div className="aurora" aria-hidden="true" />
      <div className="noise" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />

      <Suspense fallback={null}>
        <AnimatePresence mode="wait">
          <Scene key={chapter} />
        </AnimatePresence>
      </Suspense>

      <Hud />
      <Cursor />
    </main>
  );
}
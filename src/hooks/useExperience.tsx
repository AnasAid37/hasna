import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { audio } from "../audio/AudioEngine";

export const CHAPTERS = [
  "gate",
  "prologue",
  "counter",
  "galaxy",
  "oracle",
  "memories",
  "solarsystem",
  "future",
  "sky",
  "letter",
  "finale",
] as const;

export type Chapter = (typeof CHAPTERS)[number];

const STORAGE_KEY = "hasna23.chapter";

/** Ambient music intensity per chapter, 0..1 */
const INTENSITY: Record<Chapter, number> = {
  gate: 0.2,
  prologue: 0.25,
  counter: 0.35,
  galaxy: 0.5,
  oracle: 0.4,
  memories: 0.5,
  solarsystem: 0.55,
  future: 0.45,
  sky: 0.55,
  letter: 0.6,
  finale: 1,
};

interface ExperienceState {
  chapter: Chapter;
  index: number;
  total: number;
  next: () => void;
  prev: () => void;
  goTo: (c: Chapter) => void;
  restart: () => void;
  muted: boolean;
  setMuted: (m: boolean) => void;
  volume: number;
  setVolume: (v: number) => void;
  hudHidden: boolean;
  setHudHidden: (h: boolean) => void;
}

const Ctx = createContext<ExperienceState | null>(null);

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [chapter, setChapter] = useState<Chapter>(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Chapter | null;
    return saved && CHAPTERS.includes(saved) && saved !== "gate" ? "gate" : "gate";
  });
  const [resumeTarget] = useState<Chapter | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Chapter | null;
    return saved && CHAPTERS.includes(saved) && saved !== "gate" ? saved : null;
  });
  const [muted, setMutedState] = useState(false);
  const [volume, setVolumeState] = useState(0.7);
  const [hudHidden, setHudHidden] = useState(false);

  const index = CHAPTERS.indexOf(chapter);
  const total = CHAPTERS.length - 1; // gate is not a real chapter

  const goTo = useCallback((c: Chapter) => {
    setChapter(c);
    if (c !== "gate") localStorage.setItem(STORAGE_KEY, c);
    audio.setIntensity(INTENSITY[c]);
    if (c === "finale") audio.climax();
  }, []);

  const next = useCallback(() => {
    const i = CHAPTERS.indexOf(chapter);
    if (i < CHAPTERS.length - 1) goTo(CHAPTERS[i + 1]);
  }, [chapter, goTo]);

  const prev = useCallback(() => {
    const i = CHAPTERS.indexOf(chapter);
    if (i > 1) goTo(CHAPTERS[i - 1]);
  }, [chapter, goTo]);

  const restart = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    goTo("prologue");
  }, [goTo]);

  const setMuted = useCallback((m: boolean) => {
    setMutedState(m);
    audio.setMuted(m);
  }, []);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    audio.setVolume(v);
  }, []);

  // Keyboard shortcuts + "hasna" easter egg
  useEffect(() => {
    let typed = "";
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key.toLowerCase() === "m") setMuted(!audio.muted);
      if (e.key.toLowerCase() === "f") {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen().catch(() => {});
      }
      if (e.key.toLowerCase() === "p") setHudHidden((h) => !h);
      if (/^[a-z]$/i.test(e.key)) {
        typed = (typed + e.key.toLowerCase()).slice(-5);
        if (typed === "hasna") {
          window.dispatchEvent(new CustomEvent("hasna:shooting-stars"));
          typed = "";
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, setMuted]);

  const value = useMemo<ExperienceState & { resumeTarget: Chapter | null }>(
    () => ({
      chapter,
      index,
      total,
      next,
      prev,
      goTo,
      restart,
      muted,
      setMuted,
      volume,
      setVolume,
      hudHidden,
      setHudHidden,
      resumeTarget,
    }),
    [chapter, index, total, next, prev, goTo, restart, muted, setMuted, volume, setVolume, hudHidden, resumeTarget],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useExperience() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useExperience must be used inside ExperienceProvider");
  return ctx as ExperienceState & { resumeTarget: Chapter | null };
}
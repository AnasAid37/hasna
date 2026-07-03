import { useEffect, useRef, useState } from "react";

/**
 * Types `lines` one after another. Returns the lines completed so far,
 * the line currently being typed, and whether everything is done.
 */
export function useTypewriter(lines: string[], speed = 34, lineDelay = 650, active = true) {
  const [done, setDone] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [finished, setFinished] = useState(false);
  const state = useRef({ line: 0, char: 0 });

  useEffect(() => {
    if (!active) return;
    state.current = { line: 0, char: 0 };
    setDone([]);
    setCurrent("");
    setFinished(false);

    let timeout: number;
    const tick = () => {
      const { line, char } = state.current;
      if (line >= lines.length) {
        setFinished(true);
        return;
      }
      const text = lines[line];
      if (char < text.length) {
        state.current.char++;
        setCurrent(text.slice(0, char + 1));
        timeout = window.setTimeout(tick, speed + Math.random() * speed * 0.6);
      } else {
        setDone((d) => [...d, text]);
        setCurrent("");
        state.current = { line: line + 1, char: 0 };
        timeout = window.setTimeout(tick, lineDelay);
      }
    };
    timeout = window.setTimeout(tick, 400);
    return () => clearTimeout(timeout);
  }, [lines, speed, lineDelay, active]);

  return { done, current, finished };
}

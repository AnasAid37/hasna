export interface LetterShape {
  nodes: [number, number][];
  edges: [number, number][];
}

const H: LetterShape = {
  nodes: [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 1],
    [1, 2],
  ],
  edges: [
    [0, 1],
    [1, 2],
    [3, 4],
    [4, 5],
    [1, 4],
  ],
};

const A: LetterShape = {
  nodes: [
    [0, 0],
    [0.25, 1],
    [0.5, 2],
    [0.75, 1],
    [1, 0],
  ],
  edges: [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [1, 3],
  ],
};

const S: LetterShape = {
  nodes: [
    [1, 2],
    [0, 2],
    [0, 1],
    [1, 1],
    [1, 0],
    [0, 0],
  ],
  edges: [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
  ],
};

const N: LetterShape = {
  nodes: [
    [0, 0],
    [0, 2],
    [1, 0],
    [1, 2],
  ],
  edges: [
    [0, 1],
    [1, 2],
    [2, 3],
  ],
};

const LETTERS: LetterShape[] = [H, A, S, N, A];

export interface ConstellationData {
  points: [number, number][];
  segments: [number, number][];
}

/** Lay the five letters out on one baseline, centered on origin. */
export function buildNameConstellation(letterWidth = 2.2, gap = 1.2, height = 3.4): ConstellationData {
  const points: [number, number][] = [];
  const segments: [number, number][] = [];
  const totalWidth = LETTERS.length * letterWidth + (LETTERS.length - 1) * gap;
  let cursor = -totalWidth / 2;

  for (const letter of LETTERS) {
    const offset = points.length;
    for (const [x, y] of letter.nodes) {
      points.push([cursor + x * letterWidth, (y - 1) * (height / 2)]);
    }
    for (const [a, b] of letter.edges) {
      segments.push([offset + a, offset + b]);
    }
    cursor += letterWidth + gap;
  }
  return { points, segments };
}

export const YEARS: number[] = Array.from({ length: 24 }, (_, i) => 2003 + i);

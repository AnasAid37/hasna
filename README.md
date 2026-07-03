# ✨ For Hasna — A Story in Starlight

A cinematic, interactive birthday experience built for one person only.
Textes en darija (lettres latines) + English.
Nine chapters, a generative piano soundtrack composed in code, a constellation
that spells her name, and a grand finale in gold.

## Quick start

```bash
npm install
npm run dev        # local preview at http://localhost:5173
npm run build      # production build in /dist
npm run preview    # preview the production build
```

Requires Node 18+.

## Deploy in 2 minutes

The `dist/` folder is fully static — deploy it anywhere:

- **Vercel** — `npx vercel` from the project root (auto-detects Vite). Recommended.
- **Netlify** — drag & drop the `dist/` folder on app.netlify.com/drop.
- **GitHub Pages** — the build already uses relative paths (`base: "./"`), so
  publishing the `dist/` folder works out of the box.

Then send her the link. That's it.

## The journey

| # | Chapter | What happens |
|---|---------|--------------|
| 1 | Prologue | Black screen, stars, piano, "16 · 04 · 2003" glows, zoom transition |
| 2 | Time, alive | Live counter — years, months, days, hours, minutes, seconds since her birth |
| 3 | The constellation | 24 year-stars ignite (2003 → 2026), drift together and spell **HASNA** while the camera orbits |
| 4 | The analysis | An AI "Oracle" scans 8,479 days and concludes: a unique human detected |
| 5 | Fragments | Floating glassmorphism cards — symbolic, poetic moments |
| 6 | 2036 | A letter transmitted from ten years in the future |
| 7 | Your sky | Interactive canvas — stardust follows the pointer, taps place stars that connect into constellations |
| 8 | The letter | An envelope opens; the birthday message writes itself |
| 9 | Grand finale | Golden explosion, confetti, music climax, **Happy Birthday Hasna — 23 Years ✨** |

## Music — ta musique à toi

Place ton fichier audio dans le dossier **`public/`** et nomme-le exactement :

```
public/music.mp3
```

C'est tout. Au clic sur **Bda**, la musique démarre, tourne en boucle,
et les particules du ciel réagissent au son en temps réel. Le bouton mute
et le slider de volume la contrôlent. Un léger crescendo est appliqué au finale.
Si le fichier est absent, l'expérience continue simplement en silence.

Conseil : choisis un morceau calme type piano/ambient pour coller à l'ambiance,
et exporte-le en MP3 (128–192 kbps suffit, ça garde le site léger).

## Keyboard shortcuts & hidden things

- `→` / `←` — next / previous chapter
- `M` — mute · `F` — fullscreen · `P` — screenshot mode (hides all UI)
- Typing `hasna` anywhere — a volley of shooting stars crosses the sky
- Progress is saved: if she refreshes, she can resume where she left off
- Shooting stars also appear on their own, rarely — watch for them

## Structure

```
src/
├── audio/AudioEngine.ts       # generative piano + analyser
├── chapters/                  # one file per chapter (lazy-loaded)
├── components/
│   ├── Starfield.tsx          # three.js twinkling sky, parallax, music-reactive
│   ├── Hud.tsx                # progress, volume, share, fullscreen
│   ├── Cursor.tsx             # trailing glow cursor
│   └── Ui.tsx                 # chapter shell + continue button
├── hooks/
│   ├── useExperience.tsx      # chapter state machine, persistence, shortcuts
│   └── useTypewriter.ts
└── lib/
    ├── constellation.ts       # HASNA letter geometry
    └── time.ts                # live elapsed-time math
```

## Tech

React 18 · TypeScript · Vite 6 · Tailwind CSS 4 · Framer Motion · Three.js ·
Web Audio API · Lucide icons. Responsive down to mobile, `prefers-reduced-motion`
respected, chapters lazy-loaded, WebGL capped at 2× DPR for steady 60 fps.

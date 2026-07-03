/**
 * Music engine — plays the user's own track (public/music.mp3),
 * routed through Web Audio so the starfield can react to the sound level.
 * Autoplay starts only after the Begin button (browser policy).
 * If music.mp3 is missing, the experience simply runs in elegant silence.
 */

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private element: HTMLAudioElement | null = null;
  private master!: GainNode;
  private analyser!: AnalyserNode;
  private levelData!: Uint8Array;
  private running = false;
  private available = true;

  volume = 0.7;
  muted = false;

  get started() {
    return this.running;
  }

  /** Must be called from a user gesture. */
  start() {
    if (this.running) return;
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;

    this.ctx = new Ctx();
    const ctx = this.ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.levelData = new Uint8Array(this.analyser.frequencyBinCount);
    this.master.connect(this.analyser);
    this.analyser.connect(ctx.destination);

    const element = new Audio(`${import.meta.env.BASE_URL}music.mp3`);
    element.loop = true;
    element.preload = "auto";
    element.addEventListener("error", () => {
      this.available = false;
      console.warn("music.mp3 introuvable dans /public — l'expérience continue sans musique.");
    });
    this.element = element;

    const source = ctx.createMediaElementSource(element);
    source.connect(this.master);

    this.running = true;
    element
      .play()
      .then(() => this.applyGain(2.5))
      .catch(() => {
        this.available = false;
      });
  }

  /** Gentle swell for the grand finale. */
  climax() {
    if (!this.running || !this.ctx || !this.available || this.muted) return;
    const now = this.ctx.currentTime;
    const target = this.volume * 0.9;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
    this.master.gain.linearRampToValueAtTime(Math.min(1, target * 1.25), now + 1.2);
    this.master.gain.linearRampToValueAtTime(target, now + 6);
  }

  setIntensity(_i: number) {
    /* the track carries its own dynamics */
  }

  private applyGain(ramp = 0.4) {
    if (!this.ctx) return;
    const target = this.muted ? 0 : this.volume * 0.9;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(target, this.ctx.currentTime + ramp);
  }

  setVolume(v: number) {
    this.volume = Math.min(1, Math.max(0, v));
    this.applyGain();
  }

  setMuted(m: boolean) {
    this.muted = m;
    this.applyGain();
  }

  /** 0..1 output level, for music-reactive particles. */
  level(): number {
    if (!this.running || !this.analyser || !this.available) return 0;
    this.analyser.getByteFrequencyData(this.levelData as any);
    let sum = 0;
    for (let i = 0; i < this.levelData.length; i++) sum += this.levelData[i];
    return sum / (this.levelData.length * 255);
  }

  dispose() {
    this.running = false;
    this.element?.pause();
    this.element = null;
    this.ctx?.close();
    this.ctx = null;
  }
}

export const audio = new AudioEngine();

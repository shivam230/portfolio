/**
 * Tiny UI sounds, synthesized with Web Audio (no files to load).
 * Browsers only allow audio after a click, tap or key press, so nothing plays
 * until unlockSfx() runs inside one of those. Visitors can switch it off; the
 * choice is remembered.
 */

type Ctx = BaseAudioContext;
type VoiceFn = (ctx: Ctx, out: AudioNode, t: number, noise: AudioBuffer, arg?: number) => void;

export function makeNoise(ctx: Ctx) {
  const len = Math.floor(ctx.sampleRate * 0.6);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

/** Fast attack, exponential decay: the shape of a click. */
function env(ctx: Ctx, t: number, peak: number, attack: number, decay: number) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  return g;
}

function hit(
  ctx: Ctx, out: AudioNode, t: number, noise: AudioBuffer,
  o: { type: BiquadFilterType; freq: number; q: number; peak: number; decay: number },
) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = o.type;
  f.frequency.value = o.freq;
  f.Q.value = o.q;
  const g = env(ctx, t, o.peak, 0.0015, o.decay);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 0.4); // a different slice of noise each time
  src.stop(t + o.decay + 0.03);
}

function tone(ctx: Ctx, out: AudioNode, t: number, o: { f0: number; f1?: number; peak: number; decay: number }) {
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(o.f0, t);
  if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, t + o.decay);
  const g = env(ctx, t, o.peak, 0.002, o.decay);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + o.decay + 0.04);
}

/** ±amt random variation so repeated ticks don't sound machine-gunned. */
const vary = (v: number, amt = 0.05) => v * (1 - amt + Math.random() * 2 * amt);

export const VOICES: Record<"tick" | "bump" | "section" | "open" | "toggle", VoiceFn> = {
  /** One crown detent: a short, bright, dry click. */
  tick: (ctx, out, t, noise) => {
    hit(ctx, out, t, noise, { type: "bandpass", freq: vary(3600), q: 1.6, peak: 0.36, decay: 0.012 });
    tone(ctx, out, t, { f0: vary(2100, 0.03), peak: 0.03, decay: 0.022 });
  },
  /** End of a list: a duller, lower knock. */
  bump: (ctx, out, t, noise) => {
    hit(ctx, out, t, noise, { type: "bandpass", freq: 1100, q: 1.2, peak: 0.45, decay: 0.03 });
    tone(ctx, out, t, { f0: 230, f1: 170, peak: 0.09, decay: 0.07 });
  },
  /** Section change: a soft airy swish, rising going down, falling going up, over a faint low thump. */
  section: (ctx, out, t, noise, dir = 1) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 0.8;
    lp.frequency.setValueAtTime(dir > 0 ? 500 : 2400, t);
    lp.frequency.exponentialRampToValueAtTime(dir > 0 ? 2400 : 500, t + 0.3);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.09);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    src.connect(lp).connect(g).connect(out);
    src.start(t, Math.random() * 0.15);
    src.stop(t + 0.42);
    tone(ctx, out, t, { f0: 150, f1: 85, peak: 0.15, decay: 0.16 });
  },
  /** Opening a row: two quick clicks stepping up. */
  open: (ctx, out, t, noise) => {
    hit(ctx, out, t, noise, { type: "bandpass", freq: 4200, q: 1.4, peak: 0.45, decay: 0.01 });
    tone(ctx, out, t, { f0: 2600, peak: 0.03, decay: 0.025 });
    tone(ctx, out, t + 0.045, { f0: 3300, peak: 0.022, decay: 0.03 });
  },
  /** Sound switched on: a single soft confirm. */
  toggle: (ctx, out, t, noise) => {
    hit(ctx, out, t, noise, { type: "bandpass", freq: 2600, q: 1.4, peak: 0.35, decay: 0.014 });
    tone(ctx, out, t, { f0: 1760, peak: 0.035, decay: 0.05 });
  },
};

export type SfxName = keyof typeof VOICES;

/** Overall level. Kept low: these should be felt more than heard. */
export const MASTER = 0.32;

/*
 * Browsers only let a page make sound after the visitor clicks, taps or
 * presses a key (scrolling doesn't count). So sound is on by default, the
 * audio wakes on the very first of those, and the switch says "Click for
 * sound" until it has, rather than claiming to be on while it can't play.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let enabled = true;
const last: Partial<Record<SfxName, number>> = {};
const MIN_GAP: Record<SfxName, number> = { tick: 28, bump: 160, section: 120, open: 120, toggle: 120 };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

export type SfxState = "off" | "armed" | "on";

/** off: switched off; armed: on, waiting for the first click/tap/key; on: playing. */
export function sfxState(): SfxState {
  if (!enabled) return "off";
  return ctx && ctx.state === "running" ? "on" : "armed";
}

export function subscribeSfx(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** On for every new visit; switching it off lasts for this visit (tab) only. */
export function loadSfxPref() {
  try {
    return sessionStorage.getItem("sfx") !== "off";
  } catch {
    return true;
  }
}

export function setSfxEnabled(v: boolean) {
  enabled = v;
  try {
    sessionStorage.setItem("sfx", v ? "on" : "off");
  } catch {
    /* storage can be unavailable; the switch still works for this page */
  }
  emit();
}

/** Call from inside a click, tap or key press. Creates the audio graph on first use. */
export function unlockSfx() {
  if (!enabled || typeof window === "undefined") return;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    ctx.onstatechange = emit;
    master = ctx.createGain();
    master.gain.value = MASTER;
    master.connect(ctx.destination);
    noise = makeNoise(ctx);
    // iOS Safari only fully wakes audio once something has played inside the gesture: a silent sample.
    const silent = ctx.createBufferSource();
    silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    silent.connect(ctx.destination);
    silent.start(0);
  }
  // "suspended" before the first gesture, "interrupted" on Safari after a call or a background tab.
  if (ctx.state !== "running") ctx.resume().then(emit, () => {});
}

/**
 * Listen for every kind of first interaction (mouse, pen, touch, keys), wake
 * audio again when the tab comes back, and start straight away when the
 * browser already allows it (e.g. the page has been clicked before).
 */
export function installSfxUnlock() {
  const evs = ["pointerdown", "pointerup", "mousedown", "touchstart", "touchend", "keydown", "click"] as const;
  const onGesture = () => unlockSfx();
  evs.forEach((e) => window.addEventListener(e, onGesture, { capture: true, passive: true }));
  const onVisible = () => {
    if (!document.hidden && enabled && ctx && ctx.state !== "running") ctx.resume().then(emit, () => {});
  };
  document.addEventListener("visibilitychange", onVisible);
  const nav = navigator as Navigator & {
    userActivation?: { hasBeenActive: boolean };
    getAutoplayPolicy?: (type: string) => string;
  };
  let allowed = false;
  try {
    allowed = !!nav.userActivation?.hasBeenActive || nav.getAutoplayPolicy?.("audiocontext") === "allowed";
  } catch {
    /* older browsers: wait for a gesture */
  }
  if (allowed) unlockSfx();
  return () => {
    evs.forEach((e) => window.removeEventListener(e, onGesture, { capture: true }));
    document.removeEventListener("visibilitychange", onVisible);
  };
}

export function play(name: SfxName, arg?: number) {
  if (!enabled || !ctx || !master || !noise || document.hidden) return;
  const now = performance.now();
  if (now - (last[name] ?? 0) < MIN_GAP[name]) return;
  last[name] = now;
  const c = ctx;
  const out = master;
  const buf = noise;
  const fire = () => VOICES[name](c, out, c.currentTime + 0.004, buf, arg);
  if (c.state === "running") return fire();
  // Waking up from the click that triggered this sound: play it as soon as audio
  // is ready, unless that takes long enough to feel disconnected.
  c.resume().then(() => {
    if (performance.now() - now < 250) fire();
  }, () => {});
}

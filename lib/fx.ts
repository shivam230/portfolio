import { haptic } from "@/lib/haptics";
import { play, type SfxName } from "@/lib/sfx";

/** Every moment of feedback: a sound, and on phones a matching haptic. */
export function fx(name: SfxName, arg?: number) {
  play(name, arg);
  haptic(name);
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Haptics for phones.
 *
 * Android: the Vibration API, with short distinct patterns of our own.
 *
 * iPhone: Safari has no vibration API; its only web haptic is the Taptic tick of
 * <input type="checkbox" switch>. Since iOS 26.5 it only plays for the user's own
 * touch, never from code. The `vibration` library (MIT, github.com/ilyassesalama/vibration)
 * works within that:
 *  - Taps: when a tap's click handler asks for a haptic, the library's tap relay
 *    lets the user's own click toggle a hidden switch. One tick per tap.
 *  - Drags: hapticDrag() keeps an invisible switch under the finger and shifts it
 *    so each finger movement crosses it, which iOS ticks natively. One tick per
 *    row while the finger turns the wheel, like the system pickers. Taps that
 *    start on a drag surface don't produce clicks; Crown handles those itself.
 * On iOS 17.4–26.4 the library uses the older scripted path automatically.
 */
import { engine, haptic as playHaptic, hapticDrag, type PresetName } from "vibration";

export type HapticKind = "tick" | "bump" | "section" | "open" | "toggle";

/** Android patterns, in ms: long enough for phone motors to render, short enough to feel like clicks. */
const VIBE: Record<HapticKind, number | number[]> = {
  tick: 10,
  bump: 22,
  section: [14, 50, 10],
  open: 12,
  toggle: 10,
};

/** iPhone: each is one Taptic tick on 26.5+; on earlier iOS the library plays the pattern as ticks. */
const IOS: Record<HapticKind, PresetName> = {
  tick: "selection",
  bump: "rigid",
  section: "success",
  open: "light",
  toggle: "light",
};

let mode: "none" | "vibrate" | "ios" = "none";
const last: Partial<Record<HapticKind, number>> = {};

export function hapticMode() {
  return mode;
}

/** Pick the method for this device. Phones and tablets only; desktops get nothing. */
export function installHaptics() {
  if (typeof window === "undefined") return;
  if (!window.matchMedia("(pointer: coarse)").matches) mode = "none";
  else if (engine === "ios-relay" || engine === "ios-switch") mode = "ios";
  else if (engine === "vibrate") mode = "vibrate";
  else mode = "none";
}

/** iPhone: tick per row while a finger drags across `el`. Elsewhere a no-op. Returns a cleanup. */
export function attachDragHaptics(el: HTMLElement | null) {
  if (mode !== "ios" || !el) return () => {};
  return hapticDrag(el);
}

export function haptic(kind: HapticKind) {
  if (mode === "none" || document.hidden) return;
  const now = performance.now();
  if (now - (last[kind] ?? 0) < 30) return;
  last[kind] = now;
  if (mode === "vibrate") {
    try {
      navigator.vibrate(VIBE[kind]);
    } catch {
      /* not allowed before the first tap: skip */
    }
    return;
  }
  playHaptic(IOS[kind]);
}

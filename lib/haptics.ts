/**
 * Haptics for phones.
 *
 * Android: the Vibration API, with short distinct patterns.
 *
 * iPhone: Safari has no vibration API. Its one native haptic on the web is the
 * <input type="checkbox" switch> control (Safari 17.4+), which gives a Taptic
 * "tick" when toggled. Two ways to use it:
 *  - Taps: a transparent <label> over the tappable element, wired to a hidden
 *    switch. The visitor's real tap toggles a real switch, so Safari plays its
 *    own haptic. Works on every iOS with the switch (approach from ios-haptics).
 *  - Drags: clicking such a label from code. Gives haptics while dragging the
 *    wheel on iOS up to 26.4; Apple stopped it in 26.5, where it does nothing.
 * A label over a link takes the tap from the link, so links under a label are
 * followed here (see installHaptics).
 */

export type HapticKind = "tick" | "bump" | "section" | "open" | "toggle";

const VIBE: Record<HapticKind, number | number[]> = {
  tick: 10,
  bump: 22,
  section: [14, 50, 10],
  open: 12,
  toggle: 10,
};

let mode: "none" | "vibrate" | "ios" = "none";
let lastNative = 0;
const last: Partial<Record<HapticKind, number>> = {};
/** Clicks that already did their job (turned the wheel, jumped a section): don't follow the link under them. */
const handled = new WeakSet<Event>();

export function isIOS() {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export function hapticMode() {
  return mode;
}

/** Inside a haptic overlay label, the link can't navigate anyway: mark instead of cancelling, so the switch still toggles (and buzzes). */
export function stopLink(e: Event) {
  const t = e.target as Element | null;
  if (t?.closest?.("label[data-haptic]")) handled.add(e);
  else e.preventDefault();
}

/** Put a native-haptic overlay on an element you don't render yourself. iPhone only. */
export function attachHaptic(el: Element | null) {
  if (mode !== "ios" || !el || el.querySelector(":scope > label[data-haptic]")) return;
  const label = document.createElement("label");
  label.setAttribute("data-haptic", "");
  label.setAttribute("aria-hidden", "true");
  label.className = "hx";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  input.tabIndex = -1;
  input.addEventListener("click", stopSwitchClick);
  label.append(input);
  if (getComputedStyle(el).position === "static") (el as HTMLElement).style.position = "relative";
  el.append(label);
}

/** The switch's own click (fired by the label) must not reach anything else: it would count as a second tap. */
export function stopSwitchClick(e: Event) {
  e.stopPropagation();
}

function follow(a: HTMLAnchorElement) {
  if (a.target === "_blank") window.open(a.href, "_blank", "noopener,noreferrer");
  else window.location.assign(a.href);
}

/** Decide the method for this device and wire the iPhone overlays. Returns a cleanup. */
export function installHaptics() {
  if (typeof window === "undefined") return () => {};
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (!coarse) {
    mode = "none";
    return () => {};
  }
  if (isIOS() && "switch" in HTMLInputElement.prototype) mode = "ios";
  else if (typeof navigator.vibrate === "function") mode = "vibrate";
  else mode = "none";
  if (mode !== "ios") return () => {};

  // On window, so these run before (capture) and after (bubble) React's own listeners on the document.
  // Note the native buzz before any handler runs, so code-triggered ones don't double it.
  const onCapture = (e: MouseEvent) => {
    if ((e.target as Element | null)?.closest?.("label[data-haptic]")) lastNative = performance.now();
  };
  // After every handler has run: follow the link the overlay sits on, unless the tap was used for something else.
  let followedAt = 0;
  const onBubble = (e: MouseEvent) => {
    if (e.defaultPrevented || handled.has(e)) return;
    const label = (e.target as Element | null)?.closest?.("label[data-haptic]");
    const a = label?.closest("a[href]") as HTMLAnchorElement | null;
    if (!a || performance.now() - followedAt < 500) return;
    followedAt = performance.now();
    follow(a);
  };
  window.addEventListener("click", onCapture, true);
  window.addEventListener("click", onBubble);
  return () => {
    window.removeEventListener("click", onCapture, true);
    window.removeEventListener("click", onBubble);
  };
}

function iosPulse() {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  label.append(input);
  label.style.display = "none";
  document.head.append(label);
  label.click();
  label.remove();
}

export function haptic(kind: HapticKind) {
  if (mode === "none" || typeof document === "undefined" || document.hidden) return;
  const now = performance.now();
  if (now - (last[kind] ?? 0) < 35) return;
  last[kind] = now;
  if (mode === "vibrate") {
    try {
      navigator.vibrate(VIBE[kind]);
    } catch {
      /* not allowed yet (no tap so far): skip */
    }
    return;
  }
  // iPhone: a real tap on an overlay already buzzed natively.
  if (now - lastNative < 150) return;
  iosPulse();
  if (kind === "section") setTimeout(iosPulse, 70);
}

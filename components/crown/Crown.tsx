"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import Duo from "@/components/Duo";
import SoundIcon from "@/components/SoundIcon";
import { ChevronRight, ChevronUp, ArrowUpRight, Globe } from "@/components/icons";
import {
  IconEmail, IconInstagram, IconInstagramColor, IconLinkedIn, IconLinkedInColor, IconPhone, IconX,
  MarkAppStore, MarkAppStoreColor, MarkClaude, MarkFigma, MarkFigmaColor,
  MarkFinalCut, MarkFinalCutColor, MarkGooglePlay, MarkGooglePlayColor,
} from "@/components/brand";
import { CROWN_FROM } from "@/components/case/BackLink";
import { attachDragHaptics, haptic, hapticMode, installHaptics } from "@/lib/haptics";
import { installSfxUnlock, loadSfxPref, play, setSfxEnabled, sfxState, subscribeSfx, unlockSfx, type SfxName, type SfxState } from "@/lib/sfx";

export type CrownMark =
  | "appstore" | "playstore" | "web" | "instagram"
  | "email" | "phone" | "linkedin" | "x" | "figma" | "claude" | "finalcut";

export type CrownItem = {
  name: string;
  href?: string;
  external?: boolean;
  line?: string;
  pills?: string[];
  year?: string;
  /** Store or brand mark(s) beside the details, in order */
  mark?: CrownMark | CrownMark[];
  arrow?: "right" | "upright";
};

/** A thumbnail with its title under a section's list (Film), opening outside the site. */
export type CrownThumb = { href: string; src: string; title: string };

/** A screen. Intro has no items; every other section is a list wheel. */
export type CrownSection = { id: string; label: string; items: CrownItem[]; thumbs?: CrownThumb[] };

/*
 * Two wheels whose centres sit off to the left of the screen. Whatever is
 * active sits straight at the vertical centre; the rest tilt along the rim
 * and fade, like a watch crown turning a list. Same numbers as the v5 Figma.
 */
const NAV_R = 170;
const NAV_STEP = (16 * Math.PI) / 180;
const NAV_FADE = [1, 1, 0.5, 0.25, 0.12, 0.05, 0];
const LIST_FADE = [1, 0.5, 0.25, 0.12, 0.05, 0];

/*
 * Crossing sections. Past the end of a list the crown meets resistance: the
 * list stretches a little past its last row and the nav starts turning toward
 * the next section. Keep going (PULL px of scroll) and it carries through;
 * let go and it springs back.
 */
const PULL = 100;
const PULL_LIST = 0.45; // how far past its end the list stretches at full pull, in rows
const PULL_NAV = 0.35; // how far the nav turns toward the next section at full pull
const EXIT_SPIN = 1.6; // rows the outgoing list keeps turning as it leaves
const ENTRY_SPIN = 1.2; // rows the arriving list turns into place

/*
 * Phones: the section title opens every section as one curved list that drops
 * in from the top, on the same kind of rim as the desktop nav. The middle rows
 * sit furthest right; the first and last tuck back along the curve.
 */
const MENU_R = 300;
const MENU_GAP = 52; // px between rows along the rim
const MENU_TOP = 112; // centre of the first row, clear of the title
const MENU_STAGGER = 0.1;

const fade = (stops: number[], d: number) => {
  const i = Math.floor(d);
  if (i >= stops.length - 1) return 0;
  return stops[i] + (stops[i + 1] - stops[i]) * (d - i);
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/*
 * The URL keeps the spot: /#builds/scriptfloww is Builds with ScriptFloww
 * centred. Pages link back that way, and refresh or the browser's Back land there.
 */
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
/** A row's key in the URL: its page's slug, or its name for rows that leave the site. */
const keyOf = (it: CrownItem) => (it.href?.startsWith("/") ? (it.href.split("/").filter(Boolean).pop() ?? "") : slugify(it.name));
const ALIAS: Record<string, string> = { apps: "builds" }; // the section's old name, for old links

/** Sections whose "Swipe up" / "Scroll down" hint has shown this visit. It shows once per section. */
const HINTS_SEEN = "crown-hints";

type Metrics = { cy: number; navAx: number; listAx: number; r: number; spacing: number; mobile: boolean };

function measure(): Metrics {
  const vw = window.innerWidth;
  const mobile = vw < 720;
  // On phones the wheel is indented from the 20px margin so its tilted rows stay on screen.
  const listAx = mobile ? 56 : Math.max(280, (vw - 480) / 2);
  return {
    cy: window.innerHeight / 2,
    navAx: Math.max(110, listAx - 180),
    listAx,
    r: mobile ? 320 : 300,
    spacing: mobile ? 56 : 66,
    mobile,
  };
}

/**
 * Sit a label on the rim: its left-middle on the circle, reading outward along the spoke.
 * `drop` hangs something below a row instead (Film's thumbnails), turning with it.
 */
function put(el: HTMLElement, ax: number, cy: number, r: number, th: number, op: number, drop?: number) {
  const c = Math.cos(th);
  const s = Math.sin(th);
  const x = ax - r + r * c;
  const y = cy + r * s;
  const tail = drop === undefined ? "translateY(-50%)" : `translateY(${drop.toFixed(2)}px)`;
  el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${th.toFixed(4)}rad) ${tail}`;
  el.style.opacity = op.toFixed(3);
  el.style.visibility = op < 0.01 ? "hidden" : "";
}

/** Every moment of feedback: a sound, and on phones a matching haptic. */
function fx(name: SfxName, arg?: number) {
  play(name, arg);
  haptic(name);
}

function Mark({ m }: { m: CrownMark }) {
  const s = 18;
  switch (m) {
    case "appstore":
      return <Duo mono={<MarkAppStore width={s} height={s} />} color={<MarkAppStoreColor width={s} height={s} />} />;
    case "playstore":
      return <Duo mono={<MarkGooglePlay width={16} height={16} />} color={<MarkGooglePlayColor width={16} height={16} />} />;
    case "web":
      return <Duo mono={<Globe width={s} height={s} />} color={<Globe width={s} height={s} style={{ color: "#3B9EFF" }} />} />;
    case "instagram":
      return <Duo mono={<IconInstagram width={17} height={17} />} color={<IconInstagramColor width={17} height={17} />} />;
    case "email":
      return <Duo mono={<IconEmail width={s} height={s} />} color={<IconEmail width={s} height={s} style={{ color: "#3DD68C" }} />} />;
    case "phone":
      return <Duo mono={<IconPhone width={16} height={16} />} color={<IconPhone width={16} height={16} style={{ color: "#34C759" }} />} />;
    case "linkedin":
      return <Duo mono={<IconLinkedIn width={s} height={s} />} color={<IconLinkedInColor width={s} height={s} />} />;
    case "x":
      return <Duo mono={<IconX width={s} height={s} />} color={<IconX width={s} height={s} style={{ color: "#FFFFFF" }} />} />;
    case "figma":
      return <Duo mono={<MarkFigma width={s} height={s} />} color={<MarkFigmaColor width={s} height={s} />} />;
    case "claude":
      return <Duo mono={<MarkClaude width={s} height={s} />} color={<MarkClaude width={s} height={s} style={{ color: "#D97757" }} />} />;
    case "finalcut":
      return <Duo mono={<MarkFinalCut width={s} height={s} />} color={<MarkFinalCutColor width={s} height={s} />} />;
  }
}

export default function Crown({ sections, intro }: { sections: CrownSection[]; intro: ReactNode }) {
  const N = sections.length;
  const counts = sections.map((s) => s.items.length);

  const [sec, setSec] = useState(0);
  const [act, setAct] = useState<number[]>(() => sections.map(() => 0));
  const [ready, setReady] = useState(false);
  const [sound, setSound] = useState<SfxState>("armed");
  const soundIntent = useRef<boolean | null>(null);
  const pad = useRef<HTMLDivElement>(null);
  const padOn = useRef(false);
  // Phones: the section menu under the title, and the "Swipe up" hint each section shows for 3s.
  const [menu, setMenu] = useState(false);
  const menuOpen = useRef(false);
  const menuEls = useRef<(HTMLButtonElement | null)[]>([]);
  const menuAnim = useRef({ p: 0, from: 0, to: 0, t0: 0, dur: 0, raf: 0 });
  const headBtn = useRef<HTMLButtonElement>(null);
  const [hint, setHint] = useState<{ sec: number; key: number } | null>(null);
  const seenHints = useRef<Set<string> | null>(null);
  const hintEl = useRef<HTMLDivElement>(null);
  const menuSwipe = useRef(0);

  const stage = useRef<HTMLDivElement>(null);
  const navEls = useRef<(HTMLButtonElement | null)[]>([]);
  const itemEls = useRef<(HTMLElement | null)[][]>(sections.map(() => []));
  const thumbEls = useRef<(HTMLElement | null)[]>([]);
  const metrics = useRef<Metrics | null>(null);
  const secRef = useRef(0);
  const reduce = useRef(false);
  const anim = useRef({
    navPos: 0,
    navTarget: 0,
    pos: sections.map(() => 0),
    target: sections.map(() => 0),
    exit: sections.map(() => 0), // extra turn on a list that is leaving
    exitTarget: sections.map(() => 0),
    extra: sections.map(() => 0), // room under the active row on phones, where its details wrap
    shift: sections.map(() => 0), // a list's centre, moved up so a row with thumbnails under it sits centred as one block
    drop: sections.map(() => 0), // how far below its row the thumbnails hang
    pull: 0, // -1…1, resistance at a list's end (shown, eased)
    pullTarget: 0,
    navOnly: false, // the pull shows on the nav only (touch drags overshoot the list themselves; nav scrolling leaves the list alone)
    drag: -1,
    raf: 0,
    last: 0,
  });
  // Wheel bookkeeping. `turned`: this gesture already turned rows, so a spin
  // that runs into the end stops there instead of flying into the next section.
  const gate = useRef({ needGap: false, changedAt: 0, last: 0, acc: 0, lockUntil: 0, turned: false, ema: 0, pull: 0, pullAt: 0, bumped: false });

  const paint = useCallback(() => {
    const M = metrics.current;
    if (!M) return;
    const A = anim.current;
    if (!M.mobile) {
      const nav = A.navPos + PULL_NAV * A.pull;
      navEls.current.forEach((el, i) => {
        if (!el) return;
        const k = i - nav;
        put(el, M.navAx, M.cy, NAV_R, k * NAV_STEP, fade(NAV_FADE, Math.abs(k)));
      });
    }
    const cur = secRef.current;
    const arcOf = (s: number, k: number) => k * M.spacing + (k > 0 ? Math.min(k, 1) * A.extra[s] : 0);
    itemEls.current.forEach((els, s) => {
      const p = A.pos[s] + A.exit[s] + (s === cur && !A.navOnly ? PULL_LIST * A.pull : 0);
      const cy = M.cy + A.shift[s];
      els.forEach((el, i) => {
        if (!el) return;
        const k = i - p;
        put(el, M.listAx, cy, M.r, arcOf(s, k) / M.r, fade(LIST_FADE, Math.abs(k)));
      });
      // Thumbnails ride with their row: they turn in, settle and leave exactly as it does.
      const th = thumbEls.current[s];
      if (th) {
        const k = A.target[s] - p;
        put(th, M.listAx, cy, M.r, arcOf(s, k) / M.r, fade(LIST_FADE, Math.abs(k)), A.drop[s]);
      }
    });
  }, []);

  /*
   * A row with thumbnails under it (Film) is centred as one block, as in Figma: the
   * thumbnails hang 18px under the row (under its wrapped details on phones), and the
   * list's centre moves up by half of what hangs below.
   */
  const measureThumbs = useCallback(() => {
    const M = metrics.current;
    if (!M) return;
    const A = anim.current;
    thumbEls.current.forEach((th, s) => {
      if (!th) return;
      const row = itemEls.current[s]?.[A.target[s]];
      const half = (row?.offsetHeight ?? 28) / 2;
      const det = M.mobile ? (row?.querySelector<HTMLElement>(".cr-det")?.offsetHeight ?? 0) : 0;
      A.drop[s] = M.mobile ? half + 6 + det + 18 : half + 18;
      A.shift[s] = -(A.drop[s] + th.offsetHeight - half) / 2;
    });
  }, []);

  const tick = useCallback(
    (t: number) => {
      const A = anim.current;
      const G = gate.current;
      const dt = A.last ? Math.min(0.05, (t - A.last) / 1000) : 1 / 60;
      A.last = t;
      const r = reduce.current;
      // Exponential approach: a crown detent settles in ~250ms, the nav a touch slower.
      const kl = r ? 1 : 1 - Math.exp(-dt / 0.085);
      const kn = r ? 1 : 1 - Math.exp(-dt / 0.11);
      const ke = r ? 1 : 1 - Math.exp(-dt / 0.16);
      let moving = false;
      const ease = (cur: number, to: number, k: number) => {
        const d = to - cur;
        if (Math.abs(d) < 0.0005) return to;
        moving = true;
        return cur + d * k;
      };
      // Let go mid-pull: spring back.
      if (A.pullTarget !== 0 && A.drag < 0 && performance.now() - G.pullAt > 140) {
        A.pullTarget = 0;
        G.pull = 0;
      }
      if (A.pullTarget !== 0) moving = true;
      A.pull = ease(A.pull, A.pullTarget, r ? 1 : 1 - Math.exp(-dt / (A.pullTarget === 0 ? 0.13 : 0.05)));
      A.navPos = ease(A.navPos, A.navTarget, kn);
      for (let s = 0; s < A.pos.length; s++) {
        A.exit[s] = ease(A.exit[s], A.exitTarget[s], ke);
        if (A.drag === s) moving = true;
        else A.pos[s] = ease(A.pos[s], A.target[s], kl);
      }
      paint();
      if (moving) A.raf = requestAnimationFrame(tick);
      else {
        A.raf = 0;
        A.last = 0;
      }
    },
    [paint],
  );

  const kick = useCallback(() => {
    if (!anim.current.raf) anim.current.raf = requestAnimationFrame(tick);
  }, [tick]);

  const ids = useRef(sections.map((s) => s.id)).current;
  /**
   * Show the hint on section i: once when the section comes in, and once more when its
   * last row is reached ("end"), since that's where scrolling on carries to the next one.
   * Never on the last section: nothing comes after it.
   */
  const showHint = useCallback(
    (i: number, at: "in" | "end" = "in") => {
      if (!seenHints.current) {
        try {
          seenHints.current = new Set(JSON.parse(sessionStorage.getItem(HINTS_SEEN) ?? "[]") as string[]);
        } catch {
          seenHints.current = new Set();
        }
      }
      const seen = seenHints.current;
      const key = at === "end" ? `${ids[i]}:end` : ids[i];
      if (i >= N - 1 || seen.has(key)) {
        if (at === "in") setHint(null);
        return;
      }
      seen.add(key);
      try {
        sessionStorage.setItem(HINTS_SEEN, JSON.stringify([...seen]));
      } catch {
        /* storage blocked: once per page view then */
      }
      setHint((h) => ({ sec: i, key: (h?.key ?? 0) + 1 }));
    },
    [N, ids],
  );

  const setActive = useCallback(
    (s: number, i: number) => {
      if (anim.current.target[s] === i) return;
      anim.current.target[s] = i;
      setAct((prev) => (prev[s] === i ? prev : prev.map((v, j) => (j === s ? i : v))));
      hintEl.current?.setAttribute("data-gone", ""); // turning rows: they've got it
      if (i === counts[s] - 1 && counts[s] > 1) showHint(s, "end"); // the last row: from here it carries on
      fx("tick");
      kick();
    },
    // counts is derived from props and stable for the page's life
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kick, showHint],
  );

  const goSection = useCallback(
    (i: number, land: "start" | "end" | "keep" = "start", sound: "section" | "tick" = "section") => {
      const cur = secRef.current;
      if (i < 0 || i >= N || i === cur) return false;
      const d = i > cur ? 1 : -1;
      const n = counts[i];
      const A = anim.current;
      const r = reduce.current;
      // One continuous motion: whatever pull or drag overshoot is showing is
      // folded into the nav and the leaving list, which keep turning the same way.
      A.navPos += PULL_NAV * A.pull;
      A.exit[cur] += (A.navOnly ? 0 : PULL_LIST * A.pull) + (A.pos[cur] - A.target[cur]);
      A.pos[cur] = A.target[cur];
      A.exitTarget[cur] = r ? 0 : d * EXIT_SPIN;
      A.pull = A.pullTarget = 0;
      A.navOnly = false;
      gate.current.pull = 0;
      // The arriving list turns its last stretch into place.
      const idx = n === 0 ? 0 : land === "end" ? n - 1 : land === "keep" ? A.target[i] : 0;
      A.target[i] = idx;
      A.pos[i] = r || n === 0 ? idx : idx - ENTRY_SPIN * d;
      A.exit[i] = A.exitTarget[i] = 0;
      A.navTarget = i;
      secRef.current = i;
      setSec(i);
      setAct((prev) => prev.map((v, j) => (j === i ? idx : v)));
      showHint(i);
      gate.current.needGap = true;
      gate.current.changedAt = performance.now();
      if (sound === "tick") fx("tick");
      else fx("section", d);
      kick();
      return true;
    },
    // counts is derived from props and stable for the page's life
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [N, kick, showHint],
  );

  /** Discrete step (keys): turn one row, or move section at the ends. */
  const step = useCallback(
    (delta: 1 | -1) => {
      const s = secRef.current;
      const n = counts[s];
      const nx = anim.current.target[s] + delta;
      if (n > 0 && nx >= 0 && nx < n) setActive(s, nx);
      else if (!goSection(s + delta, delta > 0 ? "start" : "end")) fx("bump");
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [goSection, setActive],
  );

  /** Place the menu rows for the current progress (0 shut … 1 open). */
  const paintMenu = useCallback(() => {
    const { p, to } = menuAnim.current;
    const step = MENU_GAP / MENU_R;
    const c = (N - 1) / 2;
    const thMax = c * step;
    const ax = 20 + MENU_R * (1 - Math.cos(thMax)); // the tucked-back ends land on the 20px margin
    const cy = MENU_TOP + MENU_R * Math.sin(thMax);
    menuEls.current.forEach((el, i) => {
      if (!el) return;
      // Opening, rows arrive top first; closing, they leave bottom first.
      const li = clamp(p * (1 + MENU_STAGGER * (N - 1)) - MENU_STAGGER * i, 0, 1);
      const e = to === 1 ? 1 - (1 - li) ** 3 : li * li;
      // Each row turns down into place along the rim, as if the crown rolled it in from above.
      put(el, ax, cy, MENU_R, (i - c - (1 - e) * 1.4) * step, e);
    });
  }, [N]);

  const runMenu = useCallback(
    (to: 0 | 1) => {
      const M = menuAnim.current;
      cancelAnimationFrame(M.raf);
      M.from = M.p;
      M.to = to;
      M.t0 = performance.now();
      M.dur = reduce.current ? 0 : to ? 520 : 240;
      const loop = (t: number) => {
        const k = M.dur ? clamp((t - M.t0) / M.dur, 0, 1) : 1;
        M.p = M.from + (M.to - M.from) * k;
        paintMenu();
        M.raf = k < 1 ? requestAnimationFrame(loop) : 0;
      };
      M.raf = requestAnimationFrame(loop);
    },
    [paintMenu],
  );

  const setMenuOpen = useCallback(
    (open: boolean, refocus = true, sound = true) => {
      if (menuOpen.current === open) return;
      menuOpen.current = open;
      setMenu(open);
      runMenu(open ? 1 : 0);
      if (sound) fx("tick");
      if (open) hintEl.current?.setAttribute("data-gone", "");
      if (open) requestAnimationFrame(() => menuEls.current[secRef.current]?.focus({ preventScroll: true }));
      else if (refocus) headBtn.current?.focus({ preventScroll: true });
    },
    [runMenu],
  );

  /** A row in the menu: close it and go there. */
  const jump = (i: number) => {
    const going = i !== secRef.current;
    setMenuOpen(false, false, !going); // going somewhere plays the section sound instead
    goSection(i, "start");
  };

  // Widening past the phone layout puts the nav wheel back: the menu isn't needed.
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 720 && menuOpen.current) setMenuOpen(false, false, false);
    };
    window.addEventListener("resize", onResize);
    const M = menuAnim.current;
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(M.raf);
    };
  }, [setMenuOpen]);

  // Layout, first paint, and a deep link like /#builds/scriptfloww.
  useLayoutEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("crown-mode");
    const onResize = () => {
      const M = measure();
      metrics.current = M;
      stage.current?.style.setProperty("--list-ax", `${M.mobile ? 20 : M.listAx}px`);
      stage.current?.style.setProperty("--wheel-ax", `${M.listAx}px`);
      measureThumbs();
      paint();
    };
    onResize();
    const [hid = "", hkey = ""] = window.location.hash.slice(1).split("/");
    const at = sections.findIndex((s) => s.id === (ALIAS[hid] ?? hid));
    if (at > 0) {
      secRef.current = at;
      anim.current.navPos = anim.current.navTarget = at;
      setSec(at);
      // …and the row the visitor was on
      const row = hkey ? sections[at].items.findIndex((it) => keyOf(it) === decodeURIComponent(hkey)) : -1;
      if (row > 0) {
        anim.current.target[at] = anim.current.pos[at] = row;
        setAct((prev) => prev.map((v, j) => (j === at ? row : v)));
      }
      paint();
    }
    showHint(secRef.current);
    setReady(true);
    window.addEventListener("resize", onResize);
    return () => {
      document.documentElement.classList.remove("crown-mode");
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(anim.current.raf);
      anim.current.raf = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paint]);

  /** Write the spot into the URL without adding history: #section/row, or nothing on Intro. */
  const syncHash = useCallback(
    (s: number, i: number) => {
      const it = sections[s].items[i];
      const hash = s === 0 ? "" : `#${sections[s].id}${it ? `/${keyOf(it)}` : ""}`;
      if (window.location.hash === hash) return;
      try {
        window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}${hash}`);
      } catch {
        /* Safari rate-limits replaceState; the next settle writes it */
      }
    },
    [sections],
  );
  // Once the crown settles on a row. Debounced: a fast spin shouldn't write on every row.
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => syncHash(sec, act[sec]), 250);
    return () => window.clearTimeout(t);
  }, [ready, sec, act, syncHash]);

  // On phones the active row's details wrap below its name: make room under it.
  useLayoutEffect(() => {
    const M = metrics.current;
    const el = itemEls.current[sec]?.[act[sec]];
    const det = el?.querySelector<HTMLElement>(".cr-det");
    anim.current.extra[sec] = M?.mobile && det ? det.offsetHeight + 12 : 0;
    measureThumbs();
    paint();
    // Keep keyboard focus on the active row as the crown turns.
    const f = document.activeElement;
    if (f instanceof HTMLElement && f.classList.contains("cr-item") && el && f !== el) el.focus({ preventScroll: true });
  }, [sec, act, paint, measureThumbs]);

  // Sound: on by default for every visit. It wakes on the first click, tap or key
  // anywhere; until then the switch says so instead of claiming to be on.
  useEffect(() => {
    setSfxEnabled(loadSfxPref());
    const off = subscribeSfx(() => setSound(sfxState()));
    setSound(sfxState());
    const uninstall = installSfxUnlock();
    installHaptics();
    return () => {
      off();
      uninstall();
    };
  }, []);

  // iPhone: over a list, an invisible drag surface lets each row tick under the finger,
  // like the system pickers. Not over the intro, whose buttons and links take taps.
  useEffect(() => {
    if (hapticMode() !== "ios" || counts[sec] === 0) return;
    padOn.current = true;
    const detach = attachDragHaptics(pad.current);
    return () => {
      padOn.current = false;
      detach();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sec]);

  // The press itself wakes audio, which can flip the label before the click lands,
  // so decide from what the switch showed when it was pressed.
  const toggleSound = () => {
    const turnOn = soundIntent.current ?? sound !== "on";
    soundIntent.current = null;
    setSfxEnabled(turnOn);
    haptic("toggle");
    if (turnOn) {
      unlockSfx();
      play("toggle");
    }
  };

  // Scroll wheel / trackpad: one notch turns one row; past the end, pull through.
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // pinch-zoom
      e.preventDefault();
      if (menuOpen.current) return;
      const G = gate.current;
      const A = anim.current;
      const now = performance.now();
      const gap = now - G.last;
      G.last = now;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const dy = e.deltaY * unit;
      if (Math.abs(e.deltaX * unit) > Math.abs(dy) || dy === 0) return;
      const mag = Math.abs(dy);
      if (gap > 160) {
        // a new gesture
        G.acc = 0;
        G.turned = false;
        G.bumped = false;
        G.ema = mag;
      }
      // Trackpad momentum shows up as steadily shrinking deltas.
      const coasting = mag < G.ema * 0.97;
      G.ema = G.ema * 0.7 + mag * 0.3;
      const s = secRef.current;
      const n = counts[s];

      // Cursor over the nav: the nav is a wheel too. Each notch turns it one
      // section and the content follows, remembering the row you were on.
      const M = metrics.current;
      if (M && !M.mobile && e.clientX < M.listAx - 60) {
        G.needGap = false;
        G.pull = 0;
        G.acc += dy;
        const notch = mag >= 50 && gap > 35;
        if (!notch && now < G.lockUntil) return;
        if (notch || Math.abs(G.acc) >= 40) {
          const d = G.acc > 0 ? 1 : -1;
          G.acc = 0;
          G.lockUntil = now + 110;
          G.turned = true; // leftover momentum won't push through a list end if the cursor drifts right
          if (!goSection(s + d, "keep", "tick")) {
            // Intro or Contact: a small give and a knock.
            if (!G.bumped) {
              fx("bump");
              G.bumped = true;
            }
            A.navOnly = true;
            A.pullTarget = reduce.current ? 0 : d * 0.3;
            G.pullAt = now;
            kick();
          }
          G.needGap = false; // the nav keeps turning with the gesture
        }
        return;
      }

      if (G.needGap) {
        // After a crossing, trackpad momentum is swallowed until the gesture ends.
        // A mouse roll just pauses a beat on arrival, then keeps turning.
        const settled = mag >= 50 && gap > 35 ? now - G.changedAt > 280 : now - G.changedAt > 1100;
        if (gap > 160 || settled) G.needGap = false;
        else return;
      }
      const dir = dy > 0 ? 1 : -1;
      const t = A.target[s];
      const atEnd = n === 0 || (dir > 0 ? t >= n - 1 : t <= 0);

      if (!atEnd) {
        // Turning rows.
        G.pull = 0;
        A.pullTarget = 0;
        G.acc += dy;
        // Mouse wheels send one big delta per notch, spaced out: every notch turns exactly one row.
        // Trackpads stream deltas every frame (~16ms), big or small: those are rate-limited into notches.
        const notch = mag >= 50 && gap > 35;
        if (!notch && now < G.lockUntil) return;
        if (notch || Math.abs(G.acc) >= 40) {
          setActive(s, clamp(t + (G.acc > 0 ? 1 : -1), 0, n - 1));
          G.turned = true;
          G.acc = 0;
          G.lockUntil = now + 80;
        }
        return;
      }

      // At the end: resistance, then through to the next section.
      const next = s + dir;
      const exists = next >= 0 && next < N;
      if (Math.sign(G.pull) !== dir) G.pull = 0;
      let need = PULL;
      let cap = Infinity;
      let rate = 1;
      if (!exists) {
        cap = 0.35 * PULL; // first or last screen: just a small give
      } else if (G.turned) {
        if (coasting) {
          rate = 0.3;
          cap = 0.6 * PULL; // a spin's momentum shows the end stop but never carries through
        } else need = 2 * PULL; // still pushing after a spin: a bit more to go through
      }
      G.pull = dir * Math.min(cap, Math.abs(G.pull) + mag * rate);
      G.pullAt = now;
      if (!G.bumped && n > 0) {
        fx("bump");
        G.bumped = true;
      }
      A.navOnly = false;
      A.pullTarget = reduce.current ? 0 : clamp(G.pull / need, -1, 1);
      if (exists && Math.abs(G.pull) >= need) goSection(next, dir > 0 ? "start" : "end");
      kick();
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [N, goSection, setActive, kick]);

  // While the cursor is over the nav, brighten it a touch: it scrolls on its own there.
  useEffect(() => {
    let on = false;
    const onMove = (e: PointerEvent) => {
      const M = metrics.current;
      const over = !!M && !M.mobile && e.pointerType === "mouse" && e.clientX < M.listAx - 60;
      if (over !== on) {
        on = over;
        if (over) stage.current?.setAttribute("data-navzone", "");
        else stage.current?.removeAttribute("data-navzone");
      }
    };
    const onLeave = () => {
      on = false;
      stage.current?.removeAttribute("data-navzone");
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Keys: ↓/↑ turn a notch, Page keys and Space jump sections, Enter opens the active row.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (menuOpen.current) {
        // The menu is a short list of buttons: arrows move between them, Escape closes.
        if (e.key === "Escape") setMenuOpen(false);
        else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          const els = menuEls.current;
          const at = els.indexOf(document.activeElement as HTMLButtonElement);
          const to = clamp((at < 0 ? secRef.current : at) + (e.key === "ArrowDown" ? 1 : -1), 0, N - 1);
          els[to]?.focus({ preventScroll: true });
        } else return;
        e.preventDefault();
        return;
      }
      const s = secRef.current;
      switch (e.key) {
        case "ArrowDown":
        case "j":
          step(1);
          break;
        case "ArrowUp":
        case "k":
          step(-1);
          break;
        case "PageDown":
          goSection(s + 1);
          break;
        case "PageUp":
          goSection(s - 1);
          break;
        case " ":
          goSection(s + (e.shiftKey ? -1 : 1));
          break;
        case "Home":
          goSection(0);
          break;
        case "End":
          goSection(N - 1);
          break;
        case "Enter": {
          const f = document.activeElement;
          if (f && f !== document.body && f !== stage.current) return; // let focused links and buttons act
          itemEls.current[s]?.[anim.current.target[s]]?.click();
          break;
        }
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [N, step, goSection, setMenuOpen]);

  // Touch: drag the wheel directly, flick for momentum, snap to the nearest row.
  const moved = useRef(false);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let y0 = 0;
    let x0 = 0;
    let p0 = 0;
    let s0 = 0;
    let bumped = false;
    let landed: Element | null = null;
    let onPad = false;
    // A drag that starts on the client logo strip may be a sideways swipe for the strip.
    // Wait for the first clear direction: sideways belongs to the strip, up/down to the crown.
    let onStrip = false;
    let axis: "" | "x" | "y" = "";
    let samples: { y: number; t: number }[] = [];
    const rubber = (x: number) => (x * 0.55) / (1 + x * 0.55);
    const canGo = (d: number) => d !== 0 && s0 + d >= 0 && s0 + d < N;
    const start = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      moved.current = false;
      if (menuOpen.current) {
        anim.current.drag = -1; // the menu takes its own taps and swipes
        return;
      }
      const t = e.touches[0];
      y0 = t.clientY;
      x0 = t.clientX;
      onStrip = !!(e.target as Element).closest?.(".logoloop");
      axis = "";
      s0 = secRef.current;
      p0 = anim.current.pos[s0];
      samples = [{ y: t.clientY, t: performance.now() }];
      moved.current = false;
      bumped = false;
      landed = e.target as Element; // the drag surface reports the element under the finger
      const r = padOn.current ? pad.current?.getBoundingClientRect() : undefined;
      onPad = !!r && t.clientX >= r.left && t.clientX <= r.right && t.clientY >= r.top && t.clientY <= r.bottom;
      anim.current.drag = s0;
    };
    const move = (e: TouchEvent) => {
      if (e.touches.length !== 1 || anim.current.drag !== s0) return;
      e.preventDefault();
      const t = e.touches[0];
      const dy = t.clientY - y0;
      if (onStrip && !axis) {
        const dx = t.clientX - x0;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        if (axis === "x") {
          anim.current.drag = -1; // let go: the strip scrolls, the crown stays put
          return;
        }
      }
      if (Math.abs(dy) > 8 && !moved.current) {
        moved.current = true;
        hintEl.current?.setAttribute("data-gone", ""); // they know how to move now
      }
      samples.push({ y: t.clientY, t: performance.now() });
      if (samples.length > 6) samples.shift();
      const A = anim.current;
      const n = counts[s0];
      const M = metrics.current!;
      A.navOnly = true;
      if (!n) {
        // Intro: the nav leans toward the next screen as you drag.
        const f = clamp(-dy / 140, -1, 1);
        A.pullTarget = canGo(Math.sign(f)) ? f : f * 0.35;
        kick();
        return;
      }
      let p = p0 - dy / M.spacing;
      if (p < 0) p = -rubber(-p);
      if (p > n - 1) p = n - 1 + rubber(p - (n - 1));
      A.pos[s0] = p;
      const over = p - clamp(p, 0, n - 1);
      A.pullTarget = clamp(over / 0.35, -1, 1) * (canGo(Math.sign(over)) ? 1 : 0.35);
      if (over !== 0 && !bumped) {
        fx("bump");
        bumped = true;
      }
      setActive(s0, clamp(Math.round(p), 0, n - 1));
      kick();
    };
    const end = () => {
      const A = anim.current;
      if (A.drag !== s0) return;
      const n = counts[s0];
      const first = samples[0];
      const last = samples[samples.length - 1];
      const vy = (last.y - first.y) / Math.max(16, last.t - first.t); // px per ms
      const total = last.y - y0;
      A.drag = -1;
      A.pullTarget = 0;
      if (!moved.current) {
        // iPhone drag surface: taps on it don't produce clicks, so do the row's click here.
        if (onPad) (landed?.closest(".cr-item, a, button") as HTMLElement | null)?.click();
        return void kick();
      }
      if (!n) {
        if (total < -40 || vy < -0.4) goSection(s0 + 1);
        else if (total > 40 || vy > 0.4) goSection(s0 - 1, "end");
        kick();
        return;
      }
      const p = A.pos[s0];
      if (p < -0.35 && goSection(s0 - 1, "end")) return;
      if (p > n - 1 + 0.35 && goSection(s0 + 1)) return;
      const M = metrics.current!;
      const projected = p - (vy * 180) / M.spacing; // ~180ms of glide
      setActive(s0, clamp(Math.round(projected), 0, n - 1));
      kick();
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [N, goSection, setActive, kick]);

  // In-page links (the lede's "apps" and "films") jump to their section.
  const onClickCapture = (e: ReactMouseEvent) => {
    const t = e.target as HTMLElement;
    const a = t.closest("a");
    const href = a?.getAttribute("href") ?? "";
    if (a && href.startsWith("#")) {
      const i = sections.findIndex((s) => s.id === href.slice(1));
      if (i >= 0) {
        e.preventDefault();
        goSection(i);
      }
      return;
    }
    // Intro buttons and links (Book a call, Email, the photo): a light tap.
    if (t.closest(".cr-intro a, .cr-intro button")) haptic("open");
  };

  const cur = sections[sec];
  const curItem = cur.items[act[sec]];

  return (
    <div className="cr-stage" ref={stage} data-ready={ready || undefined} onClickCapture={onClickCapture}>
      <nav className="cr-wheel cr-nav" aria-label="Sections">
        {sections.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className="cr-nav-item"
            ref={(el) => {
              navEls.current[i] = el;
            }}
            aria-current={i === sec ? "true" : undefined}
            onClick={() => goSection(i, "keep")}
          >
            {s.label}
          </button>
        ))}
      </nav>

      {/* Phones: the section title opens every section as one curved list */}
      <button
        type="button"
        className="cr-mhead"
        ref={headBtn}
        aria-expanded={menu}
        aria-controls="cr-menu"
        aria-label={`${cur.label}, jump to a section`}
        onClick={() => setMenuOpen(!menuOpen.current)}
      >
        <span className="cr-mhead-label">{cur.label}</span>
        <svg className="cr-mhead-chev" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
          <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div
        className="cr-menu"
        id="cr-menu"
        data-open={menu || undefined}
        inert={!menu}
        onTouchStart={(e) => {
          menuSwipe.current = e.touches[0]?.clientY ?? 0;
        }}
        onTouchEnd={(e) => {
          // A swipe up anywhere on the menu puts it away.
          const y = e.changedTouches[0]?.clientY ?? 0;
          if (menuSwipe.current - y > 40) setMenuOpen(false, false);
        }}
      >
        <div className="cr-menu-bg" onClick={() => setMenuOpen(false)} />
        <ul className="cr-menu-list" aria-label="Sections">
          {sections.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                className="cr-menu-item"
                ref={(el) => {
                  menuEls.current[i] = el;
                }}
                aria-current={i === sec ? "true" : undefined}
                onClick={() => jump(i)}
              >
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        className="cr-sound"
        inert={menu}
        aria-pressed={sound === "on"}
        data-state={sound}
        onPointerDown={() => {
          soundIntent.current = sound !== "on";
        }}
        onClick={toggleSound}
        aria-label="Sound"
        title={sound === "on" ? "Turn sound off" : "Turn sound on"}
      >
        <SoundIcon />
      </button>

      {sections.map((s, si) => {
        const state = si === sec ? "active" : si < sec ? "before" : "after";
        return (
          <section
            key={s.id}
            id={`cr-${s.id}`}
            className="cr-sec"
            data-state={state}
            aria-label={s.label}
            aria-hidden={si !== sec || undefined}
            inert={si !== sec || menu}
          >
            {s.items.length > 0 && <h2 className="sr-only">{s.label}</h2>}
            {s.items.length === 0 ? (
              <div className="cr-intro">{intro}</div>
            ) : (
              <ul className="cr-wheel cr-list" aria-label={s.label}>
                {s.items.map((it, i) => {
                  const active = act[si] === i;
                  const body = (
                    <>
                      <span className="cr-name">{it.name}</span>
                      <span className="cr-det">
                        {it.line && <span className="cr-line">{it.line}</span>}
                        {it.pills && (
                          <span className="cr-pills">
                            {it.pills.map((p) => (
                              <span className="cr-pill" key={p}>
                                {p}
                              </span>
                            ))}
                          </span>
                        )}
                        {it.year && <span className="cr-year">{it.year}</span>}
                        {(Array.isArray(it.mark) ? it.mark : it.mark ? [it.mark] : []).map((m) => (
                          <span className="cr-mark" aria-hidden="true" key={m}>
                            <Mark m={m} />
                          </span>
                        ))}
                        {it.arrow === "right" && <ChevronRight className="cr-arrow" width={18} height={18} />}
                        {it.arrow === "upright" && <ArrowUpRight className="cr-arrow" width={18} height={18} />}
                      </span>
                    </>
                  );
                  const common = {
                    className: "cr-item",
                    "data-active": active || undefined,
                    tabIndex: active ? 0 : -1,
                    ref: (el: HTMLElement | null) => {
                      itemEls.current[si][i] = el;
                    },
                    onClick: (e: ReactMouseEvent) => {
                      if (moved.current) {
                        e.preventDefault();
                        return;
                      }
                      // A tilted row turns to the centre first; the centred one opens.
                      if (act[si] !== i) {
                        e.preventDefault();
                        setActive(si, i);
                      } else if (it.href) {
                        fx("open");
                        // Back from the page lands here: on this section, on this row.
                        syncHash(si, i);
                        if (it.href.startsWith("/")) {
                          try {
                            sessionStorage.setItem(CROWN_FROM, JSON.stringify({ sec: s.id, key: keyOf(it) }));
                          } catch {
                            /* the page's own list then */
                          }
                        }
                      }
                    },
                  };
                  return (
                    <li key={it.name}>
                      {it.href ? (
                        <a
                          {...common}
                          href={it.href}
                          {...(it.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        >
                          {body}
                        </a>
                      ) : (
                        <span {...common} role="button" aria-pressed={active}>
                          {body}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            {s.thumbs && s.thumbs.length > 0 && (
              <ul
                className="cr-thumbs"
                aria-label={`${s.label}: reels`}
                ref={(el) => {
                  thumbEls.current[si] = el;
                }}
              >
                {s.thumbs.map((t) => (
                  <li key={t.href}>
                    <a className="cr-thumb" href={t.href} target="_blank" rel="noopener noreferrer" onClick={() => fx("open")}>
                      <span className="cr-thumb-img">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={t.src} alt="" width={596} height={336} loading="lazy" decoding="async" />
                      </span>
                      <span className="cr-thumb-title">
                        {t.title}
                        <span className="sr-only">, reel on Instagram</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {s.id === "contact" && (
              <footer className="footer cr-foot">
                <p>
                  © 2026 Shivam Itankar ·{" "}
                  <a className="link" href="https://www.studio4by5.com" target="_blank" rel="noopener noreferrer">
                    Studio 4by5
                  </a>
                  , Pune
                </p>
                <button type="button" className="to-top cr-to-top" onClick={() => goSection(0)}>
                  Back to top <ChevronUp width={12} height={12} sw={1.5} />
                </button>
              </footer>
            )}
          </section>
        );
      })}

      <div className="cr-pad" ref={pad} aria-hidden="true" />

      {/* "Swipe up" on touch, "Scroll down" with a mouse or trackpad: 3s, floating like the
          lock screen's, the first time each section comes in this visit (not on the last one:
          nothing comes after it). Turning a row puts it away. */}
      {hint?.sec === sec && (
        <div className="cr-swipe" key={hint.key} ref={hintEl} data-gone={menu || undefined} aria-hidden="true">
          <span className="cr-swipe-life">
            <span className="cr-swipe-label">
              <span className="cr-swipe-desk">Scroll down</span>
              <span className="cr-swipe-touch">Swipe up</span>
            </span>
          </span>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {cur.label}
        {curItem ? `: ${curItem.name}${curItem.line ? `, ${curItem.line}` : ""}` : ""}
      </p>
    </div>
  );
}

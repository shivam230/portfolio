"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import Duo from "@/components/Duo";
import { ArrowRight, ArrowUp, ArrowUpRight, Globe } from "@/components/icons";
import {
  IconEmail, IconInstagram, IconInstagramColor, IconLinkedIn, IconLinkedInColor, IconX,
  MarkAppStore, MarkAppStoreColor, MarkClaude, MarkFigma, MarkFigmaColor,
  MarkFinalCut, MarkFinalCutColor, MarkGooglePlay, MarkGooglePlayColor,
} from "@/components/brand";

export type CrownMark =
  | "appstore" | "playstore" | "web" | "instagram"
  | "email" | "linkedin" | "x" | "figma" | "claude" | "finalcut";

export type CrownItem = {
  name: string;
  href?: string;
  external?: boolean;
  line?: string;
  pills?: string[];
  year?: string;
  mark?: CrownMark;
  arrow?: "right" | "upright";
};

/** A screen. Intro has no items; every other section is a list wheel. */
export type CrownSection = { id: string; label: string; items: CrownItem[] };

/*
 * Two wheels whose centres sit off to the left of the screen. Whatever is
 * active sits straight at the vertical centre; the rest tilt along the rim
 * and fade, like a watch crown turning a list. Same numbers as the v5 Figma.
 */
const NAV_R = 170;
const NAV_STEP = (16 * Math.PI) / 180;
const NAV_FADE = [1, 1, 0.5, 0.25, 0.12, 0.05, 0];
const LIST_FADE = [1, 0.5, 0.25, 0.12, 0.05, 0];

const fade = (stops: number[], d: number) => {
  const i = Math.floor(d);
  if (i >= stops.length - 1) return 0;
  return stops[i] + (stops[i + 1] - stops[i]) * (d - i);
};

type Metrics = { vh: number; cy: number; navAx: number; listAx: number; r: number; spacing: number; mobile: boolean };

function measure(): Metrics {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const mobile = vw < 720;
  // On phones the wheel is indented from the 20px margin so its tilted rows stay on screen.
  const listAx = mobile ? 56 : Math.max(280, (vw - 480) / 2);
  return {
    vh,
    cy: vh / 2,
    navAx: Math.max(110, listAx - 180),
    listAx,
    r: mobile ? 320 : 300,
    spacing: mobile ? 56 : 66,
    mobile,
  };
}

/** Sit a label on the rim: its left-middle on the circle, reading outward along the spoke. */
function put(el: HTMLElement, ax: number, cy: number, r: number, th: number, op: number) {
  const c = Math.cos(th);
  const s = Math.sin(th);
  const x = ax - r + r * c;
  const y = cy + r * s;
  el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${th.toFixed(4)}rad) translateY(-50%)`;
  el.style.opacity = op.toFixed(3);
  el.style.visibility = op < 0.01 ? "hidden" : "";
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
  const [turned, setTurned] = useState(false);

  const stage = useRef<HTMLDivElement>(null);
  const navEls = useRef<(HTMLButtonElement | null)[]>([]);
  const itemEls = useRef<(HTMLElement | null)[][]>(sections.map(() => []));
  const metrics = useRef<Metrics | null>(null);
  const secRef = useRef(0);
  const reduce = useRef(false);
  const anim = useRef({
    navPos: 0,
    navTarget: 0,
    pos: sections.map(() => 0),
    target: sections.map(() => 0),
    extra: sections.map(() => 0), // room under the active row on mobile, where its details wrap below
    drag: -1,
    raf: 0,
    last: 0,
  });

  const paint = useCallback(() => {
    const M = metrics.current;
    if (!M) return;
    const A = anim.current;
    if (!M.mobile) {
      navEls.current.forEach((el, i) => {
        if (!el) return;
        const k = i - A.navPos;
        put(el, M.navAx, M.cy, NAV_R, k * NAV_STEP, fade(NAV_FADE, Math.abs(k)));
      });
    }
    itemEls.current.forEach((els, s) => {
      const p = A.pos[s];
      els.forEach((el, i) => {
        if (!el) return;
        const k = i - p;
        const arc = k * M.spacing + (k > 0 ? Math.min(k, 1) * A.extra[s] : 0);
        put(el, M.listAx, M.cy, M.r, arc / M.r, fade(LIST_FADE, Math.abs(k)));
      });
    });
  }, []);

  const tick = useCallback(
    (t: number) => {
      const A = anim.current;
      const dt = A.last ? Math.min(0.05, (t - A.last) / 1000) : 1 / 60;
      A.last = t;
      // Exponential approach: a crown detent settles in ~250ms, the nav a touch slower.
      const kl = reduce.current ? 1 : 1 - Math.exp(-dt / 0.085);
      const kn = reduce.current ? 1 : 1 - Math.exp(-dt / 0.11);
      let moving = false;
      const dn = A.navTarget - A.navPos;
      if (Math.abs(dn) < 0.0005) A.navPos = A.navTarget;
      else {
        A.navPos += dn * kn;
        moving = true;
      }
      for (let s = 0; s < A.pos.length; s++) {
        if (A.drag === s) {
          moving = true;
          continue;
        }
        const d = A.target[s] - A.pos[s];
        if (Math.abs(d) < 0.0005) A.pos[s] = A.target[s];
        else {
          A.pos[s] += d * kl;
          moving = true;
        }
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

  const setActive = useCallback(
    (s: number, i: number) => {
      anim.current.target[s] = i;
      setAct((prev) => (prev[s] === i ? prev : prev.map((v, j) => (j === s ? i : v))));
      setTurned(true);
      kick();
    },
    [kick],
  );

  // Wheel gate: after a section change, ignore the rest of that gesture (trackpad inertia).
  // A spin that ran through the list stops at its end, like a crown's end stop:
  // leaving the section takes a fresh scroll.
  const gate = useRef({ needGap: false, changedAt: 0, last: 0, acc: 0, lockUntil: 0, turned: false });

  const goSection = useCallback(
    (i: number, land: "start" | "end" | "keep" = "start") => {
      const cur = secRef.current;
      if (i < 0 || i >= N || i === cur) return false;
      const d = i > cur ? 1 : -1;
      const n = counts[i];
      const A = anim.current;
      const idx = n === 0 ? 0 : land === "end" ? n - 1 : land === "keep" ? A.target[i] : 0;
      // The list spins the last bit into place as the section arrives.
      A.target[i] = idx;
      A.pos[i] = reduce.current || n === 0 ? idx : idx - 0.9 * d;
      A.navTarget = i;
      secRef.current = i;
      setSec(i);
      setAct((prev) => prev.map((v, j) => (j === i ? idx : v)));
      setTurned(true);
      gate.current.needGap = true;
      gate.current.changedAt = performance.now();
      kick();
      return true;
    },
    // counts is derived from props and stable for the page's life
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [N, kick],
  );

  /** Turn one notch. Returns false when it stopped at the end of a list instead of leaving the section. */
  const step = useCallback(
    (delta: 1 | -1, mayLeave = true) => {
      const s = secRef.current;
      const n = counts[s];
      const nx = anim.current.target[s] + delta;
      if (n > 0 && nx >= 0 && nx < n) {
        setActive(s, nx);
        return true;
      }
      if (!mayLeave) return false;
      goSection(s + delta, delta > 0 ? "start" : "end");
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [goSection, setActive],
  );

  // Layout, first paint, and a deep link like /crown#apps.
  useLayoutEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("crown-mode");
    const onResize = () => {
      const M = measure();
      metrics.current = M;
      stage.current?.style.setProperty("--list-ax", `${M.mobile ? 20 : M.listAx}px`);
      stage.current?.style.setProperty("--wheel-ax", `${M.listAx}px`);
      stage.current?.style.setProperty("--nav-ax", `${M.navAx}px`);
      paint();
    };
    onResize();
    const hash = window.location.hash.slice(1);
    const at = sections.findIndex((s) => s.id === hash);
    if (at > 0) {
      secRef.current = at;
      anim.current.navPos = anim.current.navTarget = at;
      setSec(at);
      paint();
    }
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

  // On phones the active row's details wrap below its name: make room under it.
  useLayoutEffect(() => {
    const M = metrics.current;
    const el = itemEls.current[sec]?.[act[sec]];
    const det = el?.querySelector<HTMLElement>(".cr-det");
    anim.current.extra[sec] = M?.mobile && det ? det.offsetHeight + 12 : 0;
    paint();
    // Keep keyboard focus on the active row as the crown turns.
    const f = document.activeElement;
    if (f instanceof HTMLElement && f.classList.contains("cr-item") && el && f !== el) el.focus({ preventScroll: true });
  }, [sec, act, paint]);

  // Scroll wheel / trackpad: one notch turns one item.
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // pinch-zoom
      e.preventDefault();
      const G = gate.current;
      const now = performance.now();
      const gap = now - G.last;
      G.last = now;
      if (G.needGap) {
        if (gap > 160 || now - G.changedAt > 1100) G.needGap = false;
        else return;
      }
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const dy = e.deltaY * unit;
      if (Math.abs(e.deltaX * unit) > Math.abs(dy)) return;
      if (gap > 160) {
        G.acc = 0;
        G.turned = false; // a new gesture
      }
      G.acc += dy;
      if (now < G.lockUntil) return;
      if (Math.abs(G.acc) >= 40) {
        const before = secRef.current;
        const went = step(G.acc > 0 ? 1 : -1, !G.turned);
        if (went && secRef.current === before) G.turned = true;
        G.acc = 0;
        G.lockUntil = now + 80;
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [step]);

  // Keys: ↓/↑ turn a notch, Page keys and Space jump sections, Enter opens the active row.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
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
  }, [N, step, goSection]);

  // Touch: drag the wheel directly, flick for momentum, snap to the nearest item.
  const moved = useRef(false);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let y0 = 0;
    let p0 = 0;
    let s0 = 0;
    let samples: { y: number; t: number }[] = [];
    const rubber = (x: number) => (x * 0.55) / (1 + x * 0.55);
    const start = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      y0 = t.clientY;
      s0 = secRef.current;
      p0 = anim.current.pos[s0];
      samples = [{ y: t.clientY, t: performance.now() }];
      moved.current = false;
      if (counts[s0] > 0) anim.current.drag = s0;
    };
    const move = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      e.preventDefault();
      const t = e.touches[0];
      const dy = t.clientY - y0;
      if (Math.abs(dy) > 8) moved.current = true;
      samples.push({ y: t.clientY, t: performance.now() });
      if (samples.length > 6) samples.shift();
      const n = counts[s0];
      if (!n || anim.current.drag !== s0) return;
      const M = metrics.current!;
      let p = p0 - dy / M.spacing;
      if (p < 0) p = -rubber(-p);
      if (p > n - 1) p = n - 1 + rubber(p - (n - 1));
      anim.current.pos[s0] = p;
      const near = Math.min(n - 1, Math.max(0, Math.round(p)));
      if (near !== anim.current.target[s0]) setActive(s0, near);
      kick();
    };
    const end = () => {
      const n = counts[s0];
      const A = anim.current;
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = Math.max(16, last.t - first.t);
      const vy = (last.y - first.y) / dt; // px per ms
      const total = last.y - y0;
      A.drag = -1;
      if (!moved.current) {
        kick();
        return;
      }
      if (!n) {
        if (total < -40 || vy < -0.4) goSection(s0 + 1);
        else if (total > 40 || vy > 0.4) goSection(s0 - 1, "end");
        return;
      }
      const p = A.pos[s0];
      if (p < -0.35) return void goSection(s0 - 1, "end");
      if (p > n - 1 + 0.35) return void goSection(s0 + 1);
      const M = metrics.current!;
      const projected = p - (vy * 180) / M.spacing; // ~180ms of glide
      setActive(s0, Math.min(n - 1, Math.max(0, Math.round(projected))));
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
  }, [goSection, setActive, kick]);

  // In-page links (the lede's "apps" and "films") jump to their section.
  const onClickCapture = (e: ReactMouseEvent) => {
    const a = (e.target as HTMLElement).closest("a");
    if (!a) return;
    const href = a.getAttribute("href") ?? "";
    if (!href.startsWith("#")) return;
    const i = sections.findIndex((s) => s.id === href.slice(1));
    if (i >= 0) {
      e.preventDefault();
      goSection(i);
    }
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

      <p className="cr-mhead" aria-hidden="true">
        {sec > 0 ? cur.label : ""}
      </p>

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
            inert={si !== sec}
          >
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
                        {it.mark && (
                          <span className="cr-mark" aria-hidden="true">
                            <Mark m={it.mark} />
                          </span>
                        )}
                        {it.arrow === "right" && <ArrowRight className="cr-arrow" width={18} height={18} />}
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
            {s.id === "contact" && (
              <footer className="footer cr-foot">
                <p>
                  © 2026 Shivam Itankar ·{" "}
                  <a className="link" href="https://www.studio4by5.com" target="_blank" rel="noopener noreferrer">
                    Studio 4by5
                  </a>
                  , Pune
                </p>
                <button type="button" className="to-top" onClick={() => goSection(0)}>
                  Back to top <ArrowUp width={12} height={12} sw={1.5} />
                </button>
              </footer>
            )}
          </section>
        );
      })}

      <p className="cr-hint" data-off={turned || undefined} aria-hidden="true">
        <span className="cr-hint-desk">Scroll to turn</span>
        <span className="cr-hint-touch">Swipe to turn</span>
      </p>

      <p className="sr-only" aria-live="polite">
        {cur.label}
        {curItem ? `: ${curItem.name}${curItem.line ? `, ${curItem.line}` : ""}` : ""}
      </p>
    </div>
  );
}

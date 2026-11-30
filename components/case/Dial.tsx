"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { fx, prefersReducedMotion } from "@/lib/fx";
import BackLink, { type BackList } from "./BackLink";

/*
 * The chapters dial: the home page's wheel, listing this page's chapters.
 * The write-up scrolls normally; as you read, the dial turns so the chapter
 * you're in sits straight at the vertical centre, with a tick as each arrives.
 * Click a chapter, or scroll over the dial, to glide straight to it.
 * "All work" (or "All builds") rides one notch above Overview but is never the active row:
 * the wheel stops at Overview. It turns away and fades like any row.
 */

const R = 170;
const STEP = (16 * Math.PI) / 180;
const FADE = [1, 1, 0.5, 0.25, 0.12, 0.05, 0];
const TOP = 96; // where a chapter lands when you jump to it

const fade = (d: number) => {
  const i = Math.floor(d);
  if (i >= FADE.length - 1) return 0;
  return FADE[i] + (FADE[i + 1] - FADE[i]) * (d - i);
};

export default function Dial({
  chapters,
  back,
}: {
  chapters: readonly { id: string; label: string }[];
  /** Where "All work" / "All builds" returns to: the list on the home page and this page's row in it. */
  back: { list: BackList; item: string };
}) {
  const root = useRef<HTMLElement>(null);
  const els = useRef<(HTMLElement | null)[]>([]);
  const N = chapters.length; // rows 1..N are chapters; row 0 is All work
  // Rendered into <body>, outside the page wrapper, so it sits above the edge blur.
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(document.body), []);

  useEffect(() => {
    const nav = root.current;
    if (!host || !nav) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const col = () => document.querySelector<HTMLElement>(".cs-col");
    const sections = chapters.map((c) => document.getElementById(c.id));

    let pos = 1; // eased row at the centre
    let active = 1; // chapter being read
    let lock: number | null = null; // chapter we're gliding to after a click or a turn
    let lockTimer = 0;
    let raf = 0;
    let last = performance.now();
    let ax = 480;

    const read = () => {
      // The last chapter whose top has passed 40% of the screen; at the very bottom, the last one.
      const line = window.innerHeight * 0.4;
      let k = 1;
      sections.forEach((s, i) => {
        if (s && s.getBoundingClientRect().top <= line) k = i + 1;
      });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) k = N;
      return k;
    };

    const setHash = (k: number) => {
      const id = chapters[k - 1].id;
      const url = k === 1 ? location.pathname + location.search : `#${id}`;
      history.replaceState(history.state, "", url);
    };

    const paint = () => {
      const cy = window.innerHeight / 2;
      const navAx = Math.max(110, ax - 180);
      for (let i = 0; i <= N; i++) {
        const el = els.current[i];
        if (!el) continue;
        const d = i - pos;
        const th = d * STEP;
        const x = navAx - R + R * Math.cos(th);
        const y = cy + R * Math.sin(th);
        const op = fade(Math.abs(d));
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${th.toFixed(4)}rad) translateY(-50%)`;
        el.style.opacity = op.toFixed(3);
        el.style.pointerEvents = op < 0.08 ? "none" : "";
        if (i > 0) el.toggleAttribute("data-active", i === (lock ?? active));
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      const target = lock ?? active;
      const k = 1 - Math.exp(-dt / (prefersReducedMotion() ? 0.04 : 0.11));
      pos += (target - pos) * k;
      if (Math.abs(target - pos) < 0.0008) pos = target;
      paint();
      raf = pos === target ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const measure = () => {
      const c = col();
      if (c) ax = c.getBoundingClientRect().left;
      nav.style.setProperty("--nav-ax", `${Math.max(110, ax - 180)}px`);
      paint();
    };

    const release = () => {
      lock = null;
      window.clearTimeout(lockTimer);
    };

    const onScroll = () => {
      const k = read();
      if (lock !== null) {
        // Gliding after a click or a turn: stay on the target until the page settles there.
        window.clearTimeout(lockTimer);
        lockTimer = window.setTimeout(() => {
          release();
          active = read();
          kick();
        }, 160);
        return;
      }
      if (k !== active) {
        active = k;
        setHash(k);
        if (wide.matches) fx("tick");
        kick();
      }
    };

    const goTo = (k: number) => {
      k = Math.max(1, Math.min(N, k));
      const s = sections[k - 1];
      if (!s) return;
      lock = k;
      active = k;
      setHash(k);
      const top = k === 1 ? 0 : s.getBoundingClientRect().top + window.scrollY - TOP;
      window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      // If the page can't move (already there), let go shortly anyway.
      window.clearTimeout(lockTimer);
      lockTimer = window.setTimeout(() => {
        release();
        active = read();
        kick();
      }, 900);
      kick();
    };

    // Clicks on chapter rows.
    const onClick = (e: MouseEvent) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-row]");
      if (!b) return;
      const k = Number(b.dataset.row);
      if (k === (lock ?? active)) return;
      fx("tick");
      goTo(k);
    };
    nav.addEventListener("click", onClick);

    // Scroll over the dial turns it chapter by chapter: a mouse notch is one
    // chapter; a trackpad swipe is one chapter per gesture, so its glide-out
    // can't run on through the whole list.
    let lastWheel = 0;
    let acc = 0;
    let armed = true;
    let bumped = false;
    const overNav = (x: number) => wide.matches && x < ax - 48;
    const turn = (d: 1 | -1) => {
      const cur = lock ?? active;
      const next = cur + d;
      if (next < 1 || next > N) {
        if (!bumped) fx("bump");
        bumped = true;
        return;
      }
      fx("tick");
      goTo(next);
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || !overNav(e.clientX)) return;
      e.preventDefault();
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      if (gap > 220) {
        acc = 0;
        armed = true;
        bumped = false;
      }
      const notch = Math.abs(dy) >= 50 && gap > 35;
      if (notch) {
        turn(dy > 0 ? 1 : -1);
        return;
      }
      acc += dy;
      if (armed && Math.abs(acc) >= 40) {
        armed = false;
        turn(acc > 0 ? 1 : -1);
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });

    // Pointer over the dial: its rows lift a little, since scrolling there turns it.
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      nav.toggleAttribute("data-zone", overNav(e.clientX));
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // Reading again (touch, keys) takes the dial back from a glide.
    const takeOver = () => {
      if (lock !== null) {
        release();
        active = read();
        kick();
      }
    };
    window.addEventListener("touchstart", takeOver, { passive: true });
    window.addEventListener("keydown", takeOver);

    const onResize = () => {
      measure();
      kick();
    };

    measure();
    active = read();
    pos = active;
    paint();
    nav.setAttribute("data-ready", "");
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(lockTimer);
      nav.removeEventListener("click", onClick);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchstart", takeOver);
      window.removeEventListener("keydown", takeOver);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [host, chapters, N]);

  if (!host) return null;
  return createPortal(
    <nav className="dial" ref={root} aria-label="Chapters">
      <BackLink
        className="dial-row dial-back"
        arrowClassName="dial-arrow"
        list={back.list}
        item={back.item}
        ref={(el) => void (els.current[0] = el)}
      />
      {chapters.map((c, i) => (
        <button
          key={c.id}
          type="button"
          className="dial-row"
          data-row={i + 1}
          ref={(el) => void (els.current[i + 1] = el)}
        >
          {c.label}
        </button>
      ))}
    </nav>,
    host,
  );
}

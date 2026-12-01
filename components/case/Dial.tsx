"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { fx, prefersReducedMotion } from "@/lib/fx";
import { NAV } from "@/lib/nav";
import BackLink, { type BackList, useBackList } from "./BackLink";

/*
 * The chapters dial: the home page's wheel, listing this page's chapters.
 * The write-up scrolls normally; as you read, the dial turns so the chapter
 * you're in sits straight at the vertical centre, with a tick as each arrives.
 * Click a chapter, or scroll over the dial, to glide straight to it.
 * "All work" (or "All builds") rides one notch above Overview but is never the active row:
 * the wheel stops at Overview. It turns away and fades like any row.
 *
 * Below 1024px there's no room for the wheel, so the page gets the home page's phone
 * header instead: the section this page belongs to (Work or Builds) at the top left, and a
 * tap on it drops the site's sections in from the top on the same curved list as the home
 * page's menu, with this one lit. Its own section goes back to this page's row in the list.
 */

const R = 170;
const STEP = (16 * Math.PI) / 180;
const FADE = [1, 1, 0.5, 0.25, 0.12, 0.05, 0];
const TOP = 96; // where a chapter lands when you jump to it

// The phone menu: same rim, spacing and timing as the home page's (Crown.tsx).
// Longer lists get a wider rim, so the first and last rows tilt no more than
// the home page's do with its six.
const MENU_R = 300;
const MENU_TILT = (2.5 * 52) / 300; // the home menu's outermost angle
const MENU_GAP = 52;
const MENU_TOP = 112;
const MENU_STAGGER = 0.1;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
function putOnRim(el: HTMLElement, ax: number, cy: number, r: number, th: number, op: number) {
  const x = ax - r + r * Math.cos(th);
  const y = cy + r * Math.sin(th);
  el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${th.toFixed(4)}rad) translateY(-50%)`;
  el.style.opacity = op.toFixed(3);
  el.style.visibility = op < 0.01 ? "hidden" : "";
}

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
  // Phones: the section on the header, and the menu of sections
  const list = useBackList(back.list, back.item);
  const cur = Math.max(0, NAV.findIndex((n) => n.id === list));
  const [menu, setMenu] = useState(false);
  const menuOpen = useRef(false);
  const head = useRef<HTMLElement>(null);
  const headBtn = useRef<HTMLButtonElement>(null);
  const menuEls = useRef<(HTMLElement | null)[]>([]);
  const menuAnim = useRef({ p: 0, from: 0, to: 0, t0: 0, dur: 0, raf: 0 });
  const menuSwipe = useRef(0);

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
      // Phones: once the page moves, the header gets a backdrop so text can pass under it
      head.current?.toggleAttribute("data-scrolled", window.scrollY > 8);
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
    head.current?.toggleAttribute("data-scrolled", window.scrollY > 8);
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

  /* ——— Phones: the curved menu of the site's sections ——— */
  const rows = NAV.length;

  /** Place the menu rows for the current progress (0 shut … 1 open). */
  const paintMenu = useCallback(() => {
    const { p, to } = menuAnim.current;
    const c = (rows - 1) / 2;
    const r = Math.max(MENU_R, (c * MENU_GAP) / MENU_TILT);
    const step = MENU_GAP / r;
    const thMax = c * step;
    const ax = 20 + r * (1 - Math.cos(thMax)); // the tucked-back ends land on the 20px margin
    const cy = MENU_TOP + r * Math.sin(thMax);
    menuEls.current.forEach((el, i) => {
      if (!el) return;
      // Opening, rows arrive top first; closing, they leave bottom first.
      const li = clamp(p * (1 + MENU_STAGGER * (rows - 1)) - MENU_STAGGER * i, 0, 1);
      const e = to === 1 ? 1 - (1 - li) ** 3 : li * li;
      putOnRim(el, ax, cy, r, (i - c - (1 - e) * 1.4) * step, e);
    });
  }, [rows]);

  const setMenuOpen = useCallback(
    (open: boolean, refocus = true, sound = true) => {
      if (menuOpen.current === open) return;
      menuOpen.current = open;
      setMenu(open);
      const M = menuAnim.current;
      cancelAnimationFrame(M.raf);
      M.from = M.p;
      M.to = open ? 1 : 0;
      M.t0 = performance.now();
      M.dur = prefersReducedMotion() ? 0 : open ? 520 : 240;
      const loop = (t: number) => {
        const k = M.dur ? clamp((t - M.t0) / M.dur, 0, 1) : 1;
        M.p = M.from + (M.to - M.from) * k;
        paintMenu();
        M.raf = k < 1 ? requestAnimationFrame(loop) : 0;
      };
      M.raf = requestAnimationFrame(loop);
      if (sound) fx("tick");
      if (open) requestAnimationFrame(() => menuEls.current[cur]?.focus({ preventScroll: true }));
      else if (refocus) headBtn.current?.focus({ preventScroll: true });
    },
    [paintMenu, cur],
  );

  // While it's open: Escape closes, arrows move between rows, the page underneath stays put.
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const els = menuEls.current;
        const at = els.indexOf(document.activeElement as HTMLElement);
        const to = clamp((at < 0 ? cur : at) + (e.key === "ArrowDown" ? 1 : -1), 0, rows - 1);
        els[to]?.focus({ preventScroll: true });
      } else return;
      e.preventDefault();
    };
    const hold = (e: Event) => e.preventDefault();
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", hold, { passive: false });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", hold);
    };
  }, [menu, cur, rows, setMenuOpen]);

  // Widening past the phone layout brings the wheel back: the menu isn't needed.
  // Coming Back to this page from the one a section opened, it's put away too.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const onChange = () => wide.matches && menuOpen.current && setMenuOpen(false, false, false);
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted || !menuOpen.current) return;
      setMenuOpen(false, false, false);
      const M = menuAnim.current;
      cancelAnimationFrame(M.raf);
      M.p = 0;
      paintMenu();
    };
    wide.addEventListener("change", onChange);
    window.addEventListener("pageshow", onShow);
    const M = menuAnim.current;
    return () => {
      wide.removeEventListener("change", onChange);
      window.removeEventListener("pageshow", onShow);
      cancelAnimationFrame(M.raf);
    };
  }, [setMenuOpen, paintMenu]);

  if (!host) return null;
  const label = NAV[cur].label;
  return createPortal(
    <>
      {/* Phones: the section this page belongs to, top left, as on the home page */}
      <header className="cs-mnav" ref={head}>
        <button
          type="button"
          className="cs-mhead"
          ref={headBtn}
          aria-expanded={menu}
          aria-controls="cs-menu"
          aria-label={`${label}, go to a section`}
          onClick={() => setMenuOpen(!menuOpen.current)}
        >
          <span>{label}</span>
          <svg className="cs-mhead-chev" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
            <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </header>
      <div
        className="cs-menu"
        id="cs-menu"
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
        <div className="cs-menu-bg" onClick={() => setMenuOpen(false)} />
        <ul className="cs-menu-list" aria-label="Sections">
          {NAV.map((n, i) => (
            <li key={n.id}>
              <a
                className="cs-menu-item"
                // Intro is the bare home page; this page's own section lands back on its row.
                href={i === 0 ? "/" : i === cur ? `/#${n.id}/${back.item}` : `/#${n.id}`}
                ref={(el) => void (menuEls.current[i] = el)}
                aria-current={i === cur ? "true" : undefined}
                onClick={() => fx("open")}
              >
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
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
    </nav>
    </>,
    host,
  );
}

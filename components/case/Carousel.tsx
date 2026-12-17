"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WIDE_SIZES, type Shot } from "@/lib/case";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { fx, prefersReducedMotion } from "@/lib/fx";
import Viewer from "./Viewer";

/*
 * A row of work you can swipe, scroll sideways on a trackpad, or step through
 * with the arrows. The segments show where you are; tap one to jump. Click any
 * image to see it full screen; the row follows along when you close it.
 */
export default function Carousel({
  shots,
  label,
  kind,
}: {
  shots: Shot[];
  label: string;
  /**
   * posts: a strip of fixed-height posts. wide: one full-width screen at a time.
   * phones: app screens with phone-like corners. panorama: frames that run
   * edge to edge, so a design drawn across them reads as one piece.
   */
  kind: "posts" | "wide" | "phones" | "panorama";
}) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const [open, setOpen] = useState(false);
  const last = shots.length - 1;
  const atRef = useRef(0);
  const quiet = useRef(true); // no tick for the first measure

  const measure = useCallback(() => {
    const t = track.current;
    if (!t) return;
    const items = Array.from(t.children) as HTMLElement[];
    const max = t.scrollWidth - t.clientWidth;
    const end = t.scrollLeft >= max - 2;
    let best = 0;
    let dist = Infinity;
    items.forEach((el, k) => {
      const d = Math.abs(el.offsetLeft - items[0].offsetLeft - t.scrollLeft);
      if (d < dist) {
        dist = d;
        best = k;
      }
    });
    // Once the strip can't scroll further, the last post counts as reached.
    if (end && max > 0) best = last;
    setAtEnd(end);
    if (best !== atRef.current) {
      atRef.current = best;
      setAt(best);
      if (!quiet.current) fx("tick");
    }
    quiet.current = false;
  }, [last]);

  useEffect(() => {
    const t = track.current;
    if (!t) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    measure();
    t.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      t.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [measure]);

  const scrollTo = (k: number, smooth = true) => {
    const t = track.current;
    if (!t) return;
    const items = Array.from(t.children) as HTMLElement[];
    const el = items[Math.max(0, Math.min(last, k))];
    if (!el) return;
    t.scrollTo({ left: el.offsetLeft - items[0].offsetLeft, behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto" });
  };

  const step = (d: 1 | -1) => {
    // From the end of a strip, "previous" steps back from the first post still in view.
    const from = d < 0 && atEnd ? visibleFirst() : at;
    scrollTo(from + d);
  };
  const visibleFirst = () => {
    const t = track.current;
    if (!t) return at;
    const items = Array.from(t.children) as HTMLElement[];
    const x0 = items[0].offsetLeft;
    const k = items.findIndex((el) => el.offsetLeft - x0 + 2 >= t.scrollLeft);
    return k < 0 ? at : k;
  };

  const onClose = useCallback(() => setOpen(false), []);
  const [viewAt, setViewAt] = useState(0);

  return (
    <div className="car" data-kind={kind}>
      <div
        className="car-track"
        ref={track}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
      >
        {shots.map((s, k) => (
          <button
            type="button"
            className="car-item tile"
            key={s.src}
            style={{ aspectRatio: `${s.w} / ${s.h}` }}
            aria-label={`${s.alt} Open full screen, ${k + 1} of ${shots.length}.`}
            onClick={() => {
              fx("open");
              setViewAt(k);
              setOpen(true);
            }}
          >
            <img
              src={s.src}
              srcSet={s.srcSet}
              sizes={s.srcSet ? (kind === "wide" ? WIDE_SIZES : undefined) : undefined}
              width={s.w}
              height={s.h}
              // The button's aria-label names it for screen readers; the alt is for image search.
              alt={s.alt}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </button>
        ))}
      </div>
      <div className="ctl-row">
        <div className="ctl-dots" role="group" aria-label={`${label}: choose a slide`}>
          {shots.map((s, k) => (
            <button
              type="button"
              key={s.src}
              className="ctl-dot"
              aria-current={k === at ? "true" : undefined}
              aria-label={`Show ${k + 1} of ${shots.length}`}
              onClick={() => scrollTo(k)}
            >
              <i />
            </button>
          ))}
        </div>
        <div className="ctl">
          <p className="ctl-count" aria-live="polite">
            <span>{String(at + 1).padStart(2, "0")}</span> / {String(shots.length).padStart(2, "0")}
          </p>
          <button type="button" className="ctl-btn" onClick={() => step(-1)} disabled={at === 0} aria-label="Previous">
            <ChevronLeft width={16} height={16} />
          </button>
          <button type="button" className="ctl-btn" onClick={() => step(1)} disabled={atEnd || at === last} aria-label="Next">
            <ChevronRight width={16} height={16} />
          </button>
        </div>
      </div>
      <Viewer
        open={open}
        shots={shots}
        index={viewAt}
        onIndex={setViewAt}
        onClose={() => {
          onClose();
          scrollTo(viewAt, false);
        }}
        mode="slide"
        title={label}
      />
    </div>
  );
}

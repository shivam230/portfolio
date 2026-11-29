"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Shot } from "@/lib/case";
import { prefersReducedMotion } from "@/lib/fx";

/*
 * Shows one image from a set and animates between them.
 *  - "book": the page turns like a bound page. Going forward, the current page
 *    lifts and turns away around its left edge to reveal the next one; going
 *    back, the previous page turns in over it. A soft shade deepens as it turns.
 *  - "slide": a short fade and nudge in the direction of travel.
 * Reduced motion: a quick crossfade either way.
 */

type Turn = { from: number; to: number; dir: 1 | -1; id: number };

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

export default function Pages({
  pages,
  index,
  mode,
  sizes,
  priority = false,
}: {
  pages: Shot[];
  index: number;
  mode: "book" | "slide";
  sizes: string;
  priority?: boolean;
}) {
  const [turn, setTurn] = useState<Turn | null>(null);
  const shown = useRef(index);
  const layer = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLImageElement>(null);
  const seq = useRef(0);

  // A new index: turn the page (book), or let the base image animate in (slide / reduced motion).
  useEffect(() => {
    const from = shown.current;
    if (from === index) return;
    shown.current = index;
    const dir = index > from ? 1 : -1;
    const reduce = prefersReducedMotion();
    if (mode === "book" && !reduce) {
      setTurn({ from, to: index, dir, id: ++seq.current });
      return;
    }
    const img = base.current;
    img?.animate(
      reduce
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: `translateX(${dir * 16}px)` },
            { opacity: 1, transform: "translateX(0)" },
          ],
      { duration: reduce ? 140 : 260, easing: EASE_OUT },
    );
  }, [index, mode]);

  useLayoutEffect(() => {
    const el = layer.current;
    if (!turn || !el) return;
    const shade = el.querySelector<HTMLElement>(".pg-shade");
    const fwd = turn.dir > 0;
    const page = el.animate(
      fwd
        ? [{ transform: "rotateY(0deg)" }, { transform: "rotateY(-92deg)" }]
        : [{ transform: "rotateY(-92deg)" }, { transform: "rotateY(0deg)" }],
      {
        duration: 560,
        // Away: starts gently and gathers pace. Back in: arrives fast and settles.
        easing: fwd ? "cubic-bezier(0.55, 0.05, 0.4, 1)" : "cubic-bezier(0.2, 0.7, 0.25, 1)",
        fill: "both",
      },
    );
    shade?.animate(fwd ? [{ opacity: 0 }, { opacity: 0.55 }] : [{ opacity: 0.55 }, { opacity: 0 }], {
      duration: 560,
      fill: "both",
    });
    const id = turn.id;
    page.onfinish = () => setTurn((t) => (t && t.id === id ? null : t));
    return () => page.cancel();
  }, [turn]);

  // During a turn the base holds the page underneath: the new one going forward, the old one going back.
  const baseIdx = turn ? (turn.dir > 0 ? turn.to : turn.from) : index;
  const b = pages[baseIdx];
  const t = turn ? pages[turn.dir > 0 ? turn.from : turn.to] : null;

  return (
    <div className="pg">
      <img
        ref={base}
        className="pg-img"
        src={b.src}
        srcSet={b.srcSet}
        sizes={sizes}
        width={b.w}
        height={b.h}
        alt={pages[index].alt}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        draggable={false}
      />
      {t && turn && (
        <div className="pg-turn" ref={layer} key={turn.id} aria-hidden="true">
          <img className="pg-img" src={t.src} srcSet={t.srcSet} sizes={sizes} width={t.w} height={t.h} alt="" draggable={false} />
          <i className="pg-shade" />
        </div>
      )}
    </div>
  );
}

/** Warm the cache for the pages either side so a turn never reveals a blank. */
export function usePreload(pages: Shot[], index: number, sizes: string) {
  useEffect(() => {
    for (const i of [index + 1, index - 1, index + 2]) {
      const p = pages[i];
      if (!p) continue;
      const img = new Image();
      img.decoding = "async";
      if (p.srcSet) {
        img.sizes = sizes;
        img.srcset = p.srcSet;
      }
      img.src = p.src;
    }
  }, [pages, index, sizes]);
}

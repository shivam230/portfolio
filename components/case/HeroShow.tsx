"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Slide } from "@/lib/hero-slides";

const HOLD = 2800; // how long each image stays once it has fully come in
const FADE = 1100; // the dissolve; keep in step with .hs-img / .hs-cover in case.css
const SIZES = "(max-width: 900px) calc(100vw - 40px), 840px";

/**
 * A project's hero: the cover as drawn, then every image from the page in turn, each
 * dissolving into the next in place. Light by design:
 *  - two <img> layers only; each image is fetched and decoded while the one before it
 *    holds, so a change never waits on the network or stutters on decode
 *  - starts after the page has loaded and gone idle
 *  - pauses the moment the hero is mostly off screen or the tab is hidden, and picks
 *    up where it left off
 *  - off for reduced motion and Save-Data: the cover stays
 */
export default function HeroShow({
  slides,
  className,
  style,
  children,
}: {
  slides: Slide[];
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const a = useRef<HTMLImageElement>(null);
  const b = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = root.current;
    const A = a.current;
    const B = b.current;
    if (!el || !A || !B || slides.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;

    const layers = [A, B];
    const total = slides.length + 1; // 0 is the cover
    let at = 0;
    let front = -1; // the layer showing an image; -1 while the cover shows
    let timer = 0;
    let idle = 0;
    let started = false;
    let inView = false;
    let alive = true;
    let next: Promise<unknown> = Promise.resolve();

    const fill = (img: HTMLImageElement, s: Slide) => {
      img.sizes = SIZES; // before srcset, so the right candidate is chosen
      img.srcset = s.srcSet ?? "";
      img.src = s.src;
      img.dataset.fit = s.fit;
    };
    // Fetch and decode slide i off screen: the same request the layer makes later.
    const warm = (i: number) => {
      if (i === 0) return Promise.resolve();
      const im = new Image();
      fill(im, slides[i - 1]);
      return im.decode().catch(() => {});
    };

    const running = () => alive && started && inView && !document.hidden;
    const schedule = () => {
      window.clearTimeout(timer);
      if (running()) timer = window.setTimeout(advance, HOLD + FADE);
    };

    const advance = async () => {
      if (!running()) return;
      const to = (at + 1) % total;
      await next;
      if (!running()) return; // scrolled away while it loaded: carry on from here later
      if (to === 0) {
        el.dataset.slide = "cover";
        if (front >= 0) layers[front].dataset.on = "false";
        front = -1;
      } else {
        const back = front === 0 ? 1 : 0;
        const img = layers[back];
        fill(img, slides[to - 1]);
        await img.decode().catch(() => {});
        if (!alive) return;
        img.dataset.on = "true";
        if (front >= 0) layers[front].dataset.on = "false";
        front = back;
        el.dataset.slide = "image";
      }
      at = to;
      next = warm((at + 1) % total);
      schedule();
    };

    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting && e.intersectionRatio >= 0.4;
        if (inView) schedule();
        else window.clearTimeout(timer);
      },
      { threshold: [0, 0.4, 1] },
    );
    io.observe(el);
    const onVis = () => (document.hidden ? window.clearTimeout(timer) : schedule());
    document.addEventListener("visibilitychange", onVis);

    const start = () => {
      started = true;
      next = warm(1);
      schedule();
    };
    const whenIdle = () => {
      const w = window as Window;
      idle = typeof w.requestIdleCallback === "function" ? w.requestIdleCallback(start, { timeout: 1500 }) : w.setTimeout(start, 300);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });

    return () => {
      alive = false;
      window.clearTimeout(timer);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
      window.removeEventListener("load", whenIdle);
      document.removeEventListener("visibilitychange", onVis);
      io.disconnect();
    };
  }, [slides]);

  return (
    <div ref={root} className={className} style={style} data-slide="cover">
      <div className="hs-cover">{children}</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={a} className="hs-img" alt="" aria-hidden="true" data-on="false" decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={b} className="hs-img" alt="" aria-hidden="true" data-on="false" decoding="async" />
    </div>
  );
}

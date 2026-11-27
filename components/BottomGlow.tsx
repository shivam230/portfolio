"use client";

import { useEffect, useRef } from "react";

/**
 * A faint rainbow light rising from the bottom edge of the screen, modelled
 * on Voice Glow (libraries.dev/voice): a blurred spectrum that drifts
 * sideways, breathes at rest and swells a little while you scroll.
 *
 * Built here with compositor-only motion (a pre-blurred image moved with
 * transform/opacity) because the library's per-frame filters cost too much
 * full-width: ~10fps vs 60fps in testing.
 */
export default function BottomGlow() {
  const lift = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = lift.current;
    if (!el) return;
    let lastY = window.scrollY;
    let energy = 0;
    let raf = 0;
    const tick = () => {
      energy *= 0.92;
      el.style.transform = `scaleY(${(1 + energy * 0.7).toFixed(3)})`;
      el.style.opacity = (0.75 + energy * 0.25).toFixed(3);
      raf = energy > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    const onScroll = () => {
      const y = window.scrollY;
      energy = Math.min(1, energy + Math.abs(y - lastY) / 260);
      lastY = y;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="bottom-glow" aria-hidden="true">
      <div className="bottom-glow-lift" ref={lift}>
        <div className="bottom-glow-band" />
        <div className="bottom-glow-edge" />
      </div>
    </div>
  );
}

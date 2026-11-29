"use client";

import { useRef } from "react";

/*
 * Horizontal swipes on a surface that still scrolls vertically (touch-action: pan-y).
 * A short, mostly-horizontal flick counts even if it's under the distance,
 * so a quick swipe is enough. A press that barely moves is a tap.
 */
export function useSwipe({ onLeft, onRight, onTap }: { onLeft: () => void; onRight: () => void; onTap?: () => void }) {
  const start = useRef<{ x: number; y: number; t: number; id: number } | null>(null);
  return {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      start.current = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
    },
    onPointerUp: (e: React.PointerEvent) => {
      const s = start.current;
      start.current = null;
      if (!s || s.id !== e.pointerId) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      const dt = Math.max(1, performance.now() - s.t);
      const horizontal = Math.abs(dx) > Math.abs(dy) * 1.2;
      if (horizontal && (Math.abs(dx) > 40 || Math.abs(dx) / dt > 0.45)) {
        if (dx < 0) onLeft();
        else onRight();
        return;
      }
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) onTap?.();
    },
    onPointerCancel: () => {
      start.current = null;
    },
  };
}

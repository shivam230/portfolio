"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * One shared highlight that glides between rows instead of each row
 * blinking its own background. Moves with transform only (compositor),
 * snaps into place without travel when it first appears, and only runs
 * on hover-capable fine pointers.
 */
export default function HoverList({ children, label }: { children: ReactNode; label?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const hl = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = wrap.current;
    const h = hl.current;
    if (!root || !h) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let on = false;

    const place = (li: HTMLElement) => {
      const y = li.offsetTop;
      const height = li.offsetHeight;
      if (!on) {
        h.style.transition = "none";
        h.style.transform = `translateY(${y}px)`;
        h.style.height = `${height}px`;
        void h.offsetWidth; // commit the jump before re-enabling transitions
        h.style.transition = "";
      } else {
        h.style.transform = `translateY(${y}px)`;
        h.style.height = `${height}px`;
      }
      h.dataset.on = "true";
      on = true;
    };
    const hide = () => {
      on = false;
      h.dataset.on = "false";
    };

    const over = (e: PointerEvent) => {
      if (!fine.matches || e.pointerType !== "mouse") return;
      const li = (e.target as HTMLElement).closest<HTMLElement>("li[data-row]");
      if (li && root.contains(li)) place(li);
    };
    const focus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      if (!el.matches(":focus-visible")) return;
      const li = el.closest<HTMLElement>("li[data-row]");
      if (li) place(li);
    };

    root.addEventListener("pointerover", over);
    root.addEventListener("pointerleave", hide);
    root.addEventListener("focusin", focus);
    root.addEventListener("focusout", hide);
    return () => {
      root.removeEventListener("pointerover", over);
      root.removeEventListener("pointerleave", hide);
      root.removeEventListener("focusin", focus);
      root.removeEventListener("focusout", hide);
    };
  }, []);

  return (
    <div className="list-wrap" ref={wrap}>
      <span className="hl" ref={hl} aria-hidden="true" data-on="false" />
      <ul className="list" aria-label={label}>
        {children}
      </ul>
    </div>
  );
}
